import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "nutritrack.db")


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db()
    cursor = conn.cursor()

    # Profiles table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS profiles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT DEFAULT 'User',
            age REAL DEFAULT 25,
            weight REAL DEFAULT 65,
            height REAL DEFAULT 170,
            body_fat REAL DEFAULT 20,
            vegan TEXT DEFAULT 'no',
            allergy TEXT DEFAULT 'None',
            calories INTEGER DEFAULT 2000,
            protein INTEGER DEFAULT 75,
            carbs INTEGER DEFAULT 250,
            fat INTEGER DEFAULT 65,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # Meal logs table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS meal_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            meal_type TEXT NOT NULL,
            food_name TEXT NOT NULL,
            calories REAL DEFAULT 0,
            protein REAL DEFAULT 0,
            carbs REAL DEFAULT 0,
            fat REAL DEFAULT 0,
            log_date TEXT DEFAULT (date('now')),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # Predictions table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS predictions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            foods_json TEXT,
            total_calories REAL DEFAULT 0,
            predicted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # Seed a default profile if none exists
    cursor.execute("SELECT COUNT(*) FROM profiles")
    if cursor.fetchone()[0] == 0:
        cursor.execute(
            "INSERT INTO profiles (name, age, weight, height) VALUES (?, ?, ?, ?)",
            ("User", 25, 65, 170),
        )

    conn.commit()
    conn.close()
