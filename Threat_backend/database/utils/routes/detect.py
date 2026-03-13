from flask import Blueprint, request, jsonify
import joblib
import json
from database.utils.preprocess import preprocess
from database.models import db, Log, Alert, TrainingData, ModelMetadata, ApsiDataset

detect_bp = Blueprint("detect", __name__)

# Load model (lazy loading)
def get_model():
    try:
        return joblib.load("model/threat_model.pkl")
    except:
        return None

@detect_bp.route("/detect", methods=["POST"])
def detect_threat():
    model = get_model()
    if model is None:
        return jsonify({"error": "Model not found"}), 500
    
    data = request.json
    features = preprocess(data)

    prediction = model.predict(features)[0]
    confidence = max(model.predict_proba(features)[0])

    result = "Malicious" if prediction == 1 else "Normal"

    # Create log entry with all required fields
    log = Log(
        packet_size=data.get("packet_size"),
        frequency=data.get("frequency"),
        cpu_usage=data.get("cpu_usage"),
        prediction=result,
        confidence=confidence,
        source=data.get("source", "threat-detector"),
        service=data.get("service", "ml-model"),
        message=f"Threat detection: {result} (confidence: {confidence:.2f})",
        level="ERROR" if result == "Malicious" else "INFO",
        details=json.dumps({
            "prediction": result,
            "confidence": float(confidence),
            "packet_size": data.get("packet_size"),
            "frequency": data.get("frequency"),
            "cpu_usage": data.get("cpu_usage")
        })
    )
    db.session.add(log)
    db.session.commit()

    # Create alert if malicious
    if prediction == 1:
        alert = Alert(
            log_id=log.id,
            severity="critical",
            status="open",
            type="threat_detection",
            source="ml-detector",
            target=data.get("source", "system"),
            message=f"Threat alert detected - Severity: High - {result} (confidence: {confidence:.2f})"
        )
        db.session.add(alert)
        db.session.commit()

    return jsonify({
        "prediction": result,
        "confidence": confidence,
        "log_id": log.id
    })

@detect_bp.route("/train", methods=["POST"])
def train_model():
    """API endpoint to add training data"""
    data = request.json
    
    training_entry = TrainingData(
        packet_size=data.get("packet_size"),
        frequency=data.get("frequency"),
        cpu_usage=data.get("cpu_usage"),
        label=data.get("label"),  # 0 = Normal, 1 = Malicious
        source=data.get("source", "manual")
    )
    db.session.add(training_entry)
    db.session.commit()
    
    return jsonify({
        "message": "Training data added",
        "id": training_entry.id
    })

@detect_bp.route("/training-data", methods=["GET"])
def get_training_data():
    """Get all training data"""
    data = TrainingData.query.all()
    return jsonify([{
        "id": d.id,
        "packet_size": d.packet_size,
        "frequency": d.frequency,
        "cpu_usage": d.cpu_usage,
        "label": d.label,
        "timestamp": d.timestamp.isoformat() if d.timestamp else None,
        "source": d.source,
        "is_trained": d.is_trained
    } for d in data])

@detect_bp.route("/model-stats", methods=["GET"])
def get_model_stats():
    """Get model metadata and statistics"""
    stats = ModelMetadata.query.order_by(ModelMetadata.id.desc()).first()
    if stats:
        return jsonify({
            "model_version": stats.model_version,
            "accuracy": stats.accuracy,
            "precision": stats.precision,
            "recall": stats.recall,
            "f1_score": stats.f1_score,
            "training_samples": stats.training_samples,
            "last_trained": stats.last_trained.isoformat() if stats.last_trained else None
        })
    return jsonify({
        "message": "No model stats available",
        "training_samples_count": TrainingData.query.count()
    })
