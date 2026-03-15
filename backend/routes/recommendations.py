import random
from flask import Blueprint, jsonify, request

recommendations_bp = Blueprint("recommendations", __name__)

BREAKFAST_OPTIONS = [
    # name, calories, protein(g), carbs(g), fat(g)
    # --- Core South Indian Breakfast ---
    ("Idli (3 pcs) with Sambar & Coconut Chutney", 290, 10, 52, 4),
    ("Masala Dosa with Sambar", 340, 9, 52, 10),
    ("Rava Upma with Coconut Chutney", 230, 6, 36, 7),
    ("Set Dosa with Veg Sagu", 310, 8, 48, 8),
    ("Pongal with Sambar", 350, 10, 56, 9),
    ("Pesarattu (Green Moong Dosa) with Ginger Chutney", 270, 12, 40, 6),
    ("Rava Idli with Chutney", 260, 8, 42, 6),
    ("Appam with Vegetable Stew", 320, 7, 50, 8),
    ("Puttu with Kadala Curry", 380, 14, 58, 8),
    # --- Dataset items: South Indian breakfast ---
    ("Kuzhi Paniyaram with Coconut Chutney", 280, 8, 44, 8),   # kuzhi_paniyaram (dataset)
    ("Egg Dosa with Coconut Chutney", 370, 18, 44, 12),
    ("Sheera (Rava Kesari) with Nuts", 310, 5, 50, 10),         # sheera (dataset)
    ("Poha with Mustard & Curry Leaves", 240, 6, 38, 6),        # poha (dataset - South Indian style)
]

LUNCH_OPTIONS = [
    # name, calories, protein(g), carbs(g), fat(g)
    # --- Core South Indian Lunch ---
    ("Sambar Rice with Papad", 460, 14, 74, 9),
    ("Curd Rice with Pickle", 380, 10, 62, 8),
    ("Rasam Rice with Stir Fry", 400, 12, 66, 8),
    ("Kerala Fish Curry with Rice", 480, 30, 60, 12),
    ("Chicken Chettinad Curry with Rice", 560, 30, 66, 16),
    ("Kootu (Mixed Veg & Lentil) with Rice", 420, 14, 68, 9),
    ("Avial with Rice", 410, 10, 66, 12),
    ("Egg Curry Kerala Style with Rice", 450, 24, 58, 14),
    ("Bisi Bele Bath", 430, 13, 68, 11),
    ("Tamarind Rice (Puliyodarai) with Raita", 400, 8, 68, 10),
    # --- Dataset items: South Indian / Hyderabadi lunch ---
    ("Hyderabadi Biryani with Raita", 560, 28, 70, 16),         # biryani (dataset)
]

SNACK_OPTIONS = [
    # name, calories, protein(g), carbs(g), fat(g)
    # --- Core South Indian Snacks ---
    ("Medu Vada (2 pcs)", 200, 7, 24, 9),
    ("Murukku (handful)", 160, 3, 22, 7),
    ("Banana Chips (small pack)", 150, 1, 18, 8),
    ("Sundal (Boiled Chana/Chickpea)", 130, 7, 20, 3),
    ("Banana (Nendran)", 110, 1, 28, 0.3),
    ("Coconut Water", 45, 0, 9, 0.5),
    ("Rava Kesari (small bowl)", 180, 3, 30, 6),
    ("Buttermilk (Neer Moru)", 40, 2, 4, 1),
    # --- Dataset items: South Indian sweets & snacks ---
    ("Adhirasam (1 pc)", 190, 2, 34, 6),                        # adhirasam (dataset) — Tamil sweet
    ("Ariselu (1 pc)", 185, 2, 32, 6),                          # ariselu (dataset) — Telugu rice sweet
    ("Unni Appam (3 pcs)", 210, 3, 36, 7),                      # unni_appam (dataset) — Kerala snack
    ("Mysore Pak (1 piece)", 200, 3, 30, 8),                     # mysore_pak (dataset) — Karnataka sweet
    ("Kajjikaya (1 pc)", 180, 3, 28, 7),                        # kajjikaya (dataset) — Telugu fried sweet
    ("Bandar Laddu (1 pc)", 220, 4, 34, 8),                     # bandar_laddu (dataset) — Andhra besan laddu
    ("Gavvalu (6 pcs)", 170, 2, 28, 6),                         # gavvalu (dataset) — Andhra wheat shells
    ("Kakinada Khaja (1 pc)", 195, 2, 32, 7),                   # kakinada_khaja (dataset) — Andhra layered sweet
    ("Poornalu / Bobbatlu (1 pc)", 210, 5, 36, 6),              # poornalu (dataset) — Andhra dal-stuffed sweet
    ("Pootharekulu (2 pcs)", 160, 3, 28, 5),                    # pootharekulu (dataset) — Andhra rice paper sweet
]

DINNER_OPTIONS = [
    # name, calories, protein(g), carbs(g), fat(g)
    # --- Core South Indian Dinner ---
    ("Chapati with Chicken Kurma", 420, 24, 44, 14),
    ("Idiyappam with Egg Curry", 380, 18, 52, 10),
    ("Appam with Coconut Milk Stew", 360, 8, 58, 10),
    ("Kerala Prawn Curry with Rice", 450, 28, 56, 12),
    ("Veg Kuzhambu with Rice", 390, 10, 64, 9),
    ("Malabar Parotta with Chicken Curry", 540, 26, 58, 20),
    ("Dosa with Onion Tomato Chutney", 300, 8, 46, 8),
    ("Kozhukattai (Steamed Rice Dumplings) with Chutney", 280, 7, 48, 5),
    ("Fish Molee with Appam", 400, 26, 48, 12),
    ("Vegetable Upma with Raita", 250, 7, 38, 7),
]


def pick(options):
    item = random.choice(options)
    return {
        "name": item[0],
        "calories": item[1] + random.randint(-20, 20),
        "protein": item[2],
        "carbs": item[3],
        "fat": item[4],
    }


@recommendations_bp.route("/api/recommendations", methods=["POST"])
def get_recommendations():
    data = request.get_json() or {}
    profile = data.get("profile", {})

    vegan = str(profile.get("vegan", "no")).lower() == "yes"

    breakfast_pool = [o for o in BREAKFAST_OPTIONS if not vegan or "Egg" not in o[0] and "Chicken" not in o[0]]
    lunch_pool = [o for o in LUNCH_OPTIONS if not vegan or "Chicken" not in o[0] and "Fish" not in o[0] and "Egg" not in o[0]]
    snack_pool = SNACK_OPTIONS
    dinner_pool = [o for o in DINNER_OPTIONS if not vegan or "Fish" not in o[0] and "Chicken" not in o[0] and "Egg" not in o[0]]

    recommendations = [
        {"meal": "Breakfast", **pick(breakfast_pool or BREAKFAST_OPTIONS)},
        {"meal": "Lunch", **pick(lunch_pool or LUNCH_OPTIONS)},
        {"meal": "Snack", **pick(snack_pool)},
        {"meal": "Dinner", **pick(dinner_pool or DINNER_OPTIONS)},
    ]

    return jsonify({"recommendations": recommendations})
