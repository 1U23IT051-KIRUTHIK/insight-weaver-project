import json
import base64
import os
from flask import Blueprint, jsonify, request
from backend.database import get_db

try:
    from google import genai
    from google.genai import types
    has_genai = True
except ImportError:
    has_genai = False

predict_bp = Blueprint("predict", __name__)

@predict_bp.route("/api/predict", methods=["POST"])
def predict_food():
    """
    Accepts a base64 image. Uses Google Gemini Vision API to accurately
    identify food items and estimate exact calories and macros.
    """
    data = request.get_json()
    image_b64 = data.get("imageBase64", "")

    if not image_b64:
        return jsonify({"error": "No image provided"}), 400

    def _fallback_prediction(reason: str):
        foods = [
            {
                "name": "Unknown food",
                "quantity": 1.0,
                "calories": 0,
                "protein": 0,
                "carbs": 0,
                "fat": 0,
                "serving": "1 unit",
            }
        ]

        total_calories = 0
        conn = get_db()
        conn.execute(
            "INSERT INTO predictions (foods_json, total_calories) VALUES (?, ?)",
            (json.dumps(foods), total_calories),
        )
        conn.commit()
        conn.close()

        return (
            jsonify({
                "warning": "Using fallback prediction data.",
                "reason": reason,
                "foods": foods,
                "total_calories": total_calories,
            }),
            200,
        )

    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key or not has_genai:
        details = []
        if not api_key:
            details.append("GEMINI_API_KEY is not set.")
        if not has_genai:
            details.append("google-genai package is not installed.")

        return _fallback_prediction("; ".join(details))

    try:
        # Strip the data:image/jpeg;base64, prefix if present
        if "," in image_b64:
            image_b64 = image_b64.split(",")[1]

        image_bytes = base64.b64decode(image_b64)

        client = genai.Client(api_key=api_key)

        prompt = (
            "You are an expert nutritionist. Analyze this food image. Identify the Indian or global food items visible. "
            "Return a JSON array of objects, where each object represents a detected food item. "
            "Each object MUST have EXACTLY these keys (and no others): "
            "'name' (string, name of the food), "
            "'quantity' (number, estimated amount, e.g., 1.0 or 2.5), "
            "'calories' (number, total calories for that quantity), "
            "'protein' (number, in grams), "
            "'carbs' (number, in grams), "
            "'fat' (number, in grams), "
            "'serving' (string, e.g., '1 piece', '1 cup', or '100g'). "
            "Return ONLY the raw JSON array string. No markdown formatting, no backticks, no explanations."
        )

        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=[
                types.Part.from_bytes(data=image_bytes, mime_type='image/jpeg'),
                prompt
            ],
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
            )
        )

        # Parse the JSON response
        result_text = response.text.strip()
        if result_text.startswith("```json"):
            result_text = result_text[7:-3].strip()

        foods = json.loads(result_text)

        # Ensure it's a list
        if not isinstance(foods, list):
            foods = [foods]

        total_calories = sum(f.get("calories", 0) for f in foods)

        # Save prediction to DB
        conn = get_db()
        conn.execute(
            "INSERT INTO predictions (foods_json, total_calories) VALUES (?, ?)",
            (json.dumps(foods), round(total_calories, 1)),
        )
        conn.commit()
        conn.close()

        return jsonify({"foods": foods, "total_calories": round(total_calories, 1)})

    except Exception as e:
        print(f"Gemini API Error: {e}")
        error_text = str(e)
        if "API key not valid" in error_text or "API_KEY_INVALID" in error_text:
            return _fallback_prediction("Invalid or missing Gemini API key.")
        return jsonify({"error": f"Failed to analyze image: {error_text}"}), 500

