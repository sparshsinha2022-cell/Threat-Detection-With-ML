from flask import Flask
from flask_cors import CORS
from config import Config
from database.models import db

from database.utils.routes.detect import detect_bp
from database.utils.routes.logs import logs_bp
from database.utils.routes.alerts import alerts_bp
from database.utils.routes.apsi import apsi_bp
from database.utils.routes.train import train_bp

app = Flask(__name__)
app.config.from_object(Config)

# Enable CORS for all routes and origins
CORS(app, resources={
    r"/api/*": {
        "origins": "*",
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"]
    }
})
db.init_app(app)

app.register_blueprint(detect_bp, url_prefix="/api")
app.register_blueprint(logs_bp, url_prefix="/api")
app.register_blueprint(alerts_bp, url_prefix="/api")
app.register_blueprint(apsi_bp, url_prefix="/api")
app.register_blueprint(train_bp, url_prefix="/api")

with app.app_context():
    db.create_all()

if __name__ == "__main__":
    app.run(debug=True, port=5001, host="0.0.0.0")

