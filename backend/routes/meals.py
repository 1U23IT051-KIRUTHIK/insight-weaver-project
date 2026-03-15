from flask import Blueprint, jsonify, request
from backend.database import get_db
from datetime import date

meals_bp = Blueprint("meals", __name__)


@meals_bp.route("/api/meals", methods=["GET"])
def get_meals():
    log_date = request.args.get("date", str(date.today()))
    conn = get_db()
    rows = conn.execute(
        "SELECT * FROM meal_logs WHERE log_date = ? ORDER BY created_at ASC",
        (log_date,),
    ).fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])


@meals_bp.route("/api/meals", methods=["POST"])
def add_meal():
    data = request.get_json()
    conn = get_db()
    cursor = conn.execute(
        """INSERT INTO meal_logs (meal_type, food_name, calories, protein, carbs, fat, log_date)
           VALUES (?, ?, ?, ?, ?, ?, ?)""",
        (
            data.get("meal_type", "Breakfast"),
            data.get("food_name", ""),
            float(data.get("calories", 0)),
            float(data.get("protein", 0)),
            float(data.get("carbs", 0)),
            float(data.get("fat", 0)),
            data.get("log_date", str(date.today())),
        ),
    )
    conn.commit()
    new_id = cursor.lastrowid
    row = conn.execute("SELECT * FROM meal_logs WHERE id = ?", (new_id,)).fetchone()
    conn.close()
    return jsonify(dict(row)), 201


@meals_bp.route("/api/meals/<int:meal_id>", methods=["DELETE"])
def delete_meal(meal_id):
    conn = get_db()
    conn.execute("DELETE FROM meal_logs WHERE id = ?", (meal_id,))
    conn.commit()
    conn.close()
    return jsonify({"success": True})
