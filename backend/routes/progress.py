from flask import Blueprint, jsonify
from backend.database import get_db
from datetime import date, timedelta

progress_bp = Blueprint("progress", __name__)

DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]


@progress_bp.route("/api/progress", methods=["GET"])
def get_progress():
    conn = get_db()
    today = date.today()

    weekly = []
    for i in range(6, -1, -1):
        day_date = today - timedelta(days=i)
        day_str = str(day_date)
        row = conn.execute(
            """SELECT
                COALESCE(SUM(calories), 0) AS calories,
                COALESCE(SUM(protein), 0) AS protein,
                COALESCE(SUM(carbs), 0) AS carbs,
                COALESCE(SUM(fat), 0) AS fat
               FROM meal_logs WHERE log_date = ?""",
            (day_str,),
        ).fetchone()

        weekly.append({
            "day": DAYS[day_date.weekday()],
            "date": day_str,
            "calories": round(row["calories"], 1),
            "protein": round(row["protein"], 1),
            "carbs": round(row["carbs"], 1),
            "fat": round(row["fat"], 1),
        })

    conn.close()

    # Summary stats
    total_cal = sum(d["calories"] for d in weekly)
    avg_cal = round(total_cal / 7)
    total_prot = sum(d["protein"] for d in weekly)
    avg_prot = round(total_prot / 7, 1)

    best_day_data = max(weekly, key=lambda d: d["calories"])
    best_day = best_day_data["day"]

    # Macro split (aggregate for pie chart)
    macro_split = [
        {"name": "Protein", "value": round(total_prot), "color": "hsl(42, 80%, 55%)"},
        {"name": "Carbs", "value": round(sum(d["carbs"] for d in weekly)), "color": "hsl(152, 55%, 34%)"},
        {"name": "Fat", "value": round(sum(d["fat"] for d in weekly)), "color": "hsl(12, 80%, 60%)"},
    ]

    return jsonify({
        "weekly": weekly,
        "avg_calories": avg_cal,
        "avg_protein": avg_prot,
        "best_day": best_day,
        "macro_split": macro_split,
    })
