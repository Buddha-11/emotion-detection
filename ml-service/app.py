from flask import Flask, request, jsonify
from fer.fer import FER
import base64
import numpy as np
import cv2

app = Flask(__name__)
detector = FER(mtcnn=True)

@app.route("/predict", methods=["POST"])
def predict():
    data = request.json
    image_data = data["image"]

    # Decode base64 image
    image_bytes = base64.b64decode(image_data.split(",")[1])
    np_arr = np.frombuffer(image_bytes, np.uint8)
    frame = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

    results = detector.detect_emotions(frame)

    if results:
        emotions = results[0]["emotions"]
        emotion = max(emotions, key=emotions.get)
        confidence = emotions[emotion]

        return jsonify({
            "emotion": emotion,
            "confidence": confidence,
            "allEmotions": emotions
        })

    return jsonify({"emotion": "none", "confidence": 0})

if __name__ == "__main__":
    app.run(port=5001, debug=True)