from flask import Blueprint, jsonify, request, current_app
from services import rag_service

api_bp = Blueprint('api', __name__, url_prefix="/ai")

@api_bp.route("/index", methods=['POST'])
def embedding():
    if not request.is_json:
        return jsonify({"error": "Request must be JSON"}), 400

    data = request.get_json()

    user_id = data.get("user_id")
    url = data.get("url")

    if not user_id or not url:
        return jsonify({"error": "user_id and url are required"}), 400

    try:
        rag_service.index(user_id, url)
        return jsonify({"message": "Indexing started successfully"}), 201
    except Exception as ex:
        # log the real error
        current_app.logger.error(f"Indexing failed: {str(ex)}")
        return jsonify({"error": "Internal server error"}), 500

@api_bp.route("/question", methods=['POST'])
def get_answer():
    if not request.is_json:
        return jsonify({"error": "Request must be JSON"}), 400

    data = request.get_json()

    user_id = data.get("user_id")
    question = data.get("question")

    if not user_id or not question:
        return jsonify({"error": "user_id and question are required"}), 400

    try:
        answer = rag_service.generate_answer(user_id, question)
        return jsonify({"answer": answer}), 200
    except Exception as ex:
        # log the real error
        current_app.logger.error(f"Indexing failed: {str(ex)}")
        return jsonify({"error": "Internal server error"}), 500