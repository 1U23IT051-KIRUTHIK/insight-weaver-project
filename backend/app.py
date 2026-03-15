import os
import sys

# Add project root to path so 'backend.*' imports work from anywhere
ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT_DIR not in sys.path:
    sys.path.append(ROOT_DIR)

from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv

from backend.database import init_db
from backend.routes.profile import profile_bp
from backend.routes.meals import meals_bp
from backend.routes.predict import predict_bp
from backend.routes.recommendations import recommendations_bp
from backend.routes.progress import progress_bp


def create_app():
    load_dotenv()  # Load environment variables from .env file
    
    app = Flask(__name__)
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    # Initialize database
    with app.app_context():
        init_db()

    # Register blueprints
    app.register_blueprint(profile_bp)
    app.register_blueprint(meals_bp)
    app.register_blueprint(predict_bp)
    app.register_blueprint(recommendations_bp)
    app.register_blueprint(progress_bp)

    @app.route("/api/health")
    def health():
        return {"status": "ok", "message": "NutriTrack API is running"}

    return app


app = create_app()

if __name__ == "__main__":
    print("=" * 50)
    print("  NutriTrack Backend API")
    print("  Running at http://localhost:5000")
    print("=" * 50)
    app.run(debug=True, port=5000)
    print("  NutriTrack Backend API")
    print("  Running at http://localhost:5000")
    print("=" * 50)
    app.run(debug=True, port=5000)
