from flask import Blueprint, jsonify, request
from backend.database import get_db

profile_bp = Blueprint("profile", __name__)


@profile_bp.route("/api/profile", methods=["GET"])
def get_profile():
    conn = get_db()
    row = conn.execute("SELECT * FROM profiles ORDER BY id LIMIT 1").fetchone()
    conn.close()
    if row:
        return jsonify(dict(row))
    return jsonify({}), 404


@profile_bp.route("/api/profile", methods=["POST"])
def save_profile():
    data = request.get_json()
    conn = get_db()

    # Calculate nutritional goals from BMR
    weight = float(data.get("weight", 65))
    height = float(data.get("height", 170))
    age = float(data.get("age", 25))
    bmr = 10 * weight + 6.25 * height - 5 * age + 5
    calories = round(bmr * 1.4)
    protein = round(weight * 1.2)
    carbs = round((calories * 0.45) / 4)
    fat = round((calories * 0.25) / 9)

    # Check if profile exists
    existing = conn.execute("SELECT id FROM profiles LIMIT 1").fetchone()
    if existing:
        conn.execute(
            """UPDATE profiles SET name=?, age=?, weight=?, height=?, body_fat=?,
               vegan=?, allergy=?, calories=?, protein=?, carbs=?, fat=?,
               updated_at=CURRENT_TIMESTAMP WHERE id=?""",
            (
                data.get("name", "User"),
                age,
                weight,
                height,
                float(data.get("bodyFat", 20)),
                data.get("vegan", "no"),
                data.get("allergy", "None"),
                calories,
                protein,
                carbs,
                fat,
                existing["id"],
            ),
        )
    else:
        conn.execute(
            """INSERT INTO profiles (name, age, weight, height, body_fat, vegan,
               allergy, calories, protein, carbs, fat) VALUES (?,?,?,?,?,?,?,?,?,?,?)""",
            (
                data.get("name", "User"),
                age,
                weight,
                height,
                float(data.get("bodyFat", 20)),
                data.get("vegan", "no"),
                data.get("allergy", "None"),
                calories,
                protein,
                carbs,
                fat,
            ),
        )
    conn.commit()
    conn.close()
    return jsonify({"success": True, "calories": calories, "protein": protein, "carbs": carbs, "fat": fat})
