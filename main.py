import os
os.environ["CUDA_VISIBLE_DEVICES"] = "-1"

import cv2
import time
import numpy as np
from tensorflow.keras.models import load_model
from collections import Counter

# ===============================
# Load Trained Model
# ===============================

model = load_model("final_emotion_model.h5")

# Emotion labels (must match folder order used in training)
emotion_labels = ["angry", "disgust", "fear", "happy", "neutral", "sad", "surprise"]

# ===============================
# Face Detector (OpenCV Haar)
# ===============================

face_cascade = cv2.CascadeClassifier(
    cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
)

cap = cv2.VideoCapture(0)

print("Recording for 10 seconds...")

start_time = time.time()
emotion_list = []

while True:
    ret, frame = cap.read()
    if not ret:
        break

    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

    faces = face_cascade.detectMultiScale(
        gray,
        scaleFactor=1.3,
        minNeighbors=5
    )

    for (x, y, w, h) in faces:
        face = gray[y:y+h, x:x+w]
        face = cv2.resize(face, (48, 48))
        face = face / 255.0
        face = np.reshape(face, (1, 48, 48, 1))

        predictions = model.predict(face, verbose=0)
        emotion_index = np.argmax(predictions)
        emotion = emotion_labels[emotion_index]

        emotion_list.append(emotion)

        cv2.rectangle(frame, (x, y), (x+w, y+h), (0,255,0), 2)
        cv2.putText(frame, emotion,
                    (x, y-10),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.9,
                    (0,255,0),
                    2)

    cv2.imshow("Emotion Recording...", frame)

    if time.time() - start_time > 10:
        break

    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()

# ===============================
# Final Aggregated Report
# ===============================

if emotion_list:
    emotion_counts = Counter(emotion_list)
    total = sum(emotion_counts.values())

    print("\n========= FINAL EMOTION REPORT =========")

    for emo in emotion_labels:
        percent = (emotion_counts.get(emo, 0) / total) * 100
        print(f"{emo.capitalize():<10}: {percent:.2f}%")

    dominant_emotion = emotion_counts.most_common(1)[0][0]
    happiness_percent = (emotion_counts.get("happy", 0) / total) * 100

    print("\nDominant Emotion:", dominant_emotion.capitalize())
    print(f"Happiness Percentage: {happiness_percent:.2f}%")
    print("=========================================")

else:
    print("No face detected.")
