import cv2
import time
from fer.fer import FER
from collections import Counter

# Initialize detector
detector = FER(mtcnn=True)

cap = cv2.VideoCapture(0)

print("Recording for 10 seconds...")

start_time = time.time()
emotion_list = []

while True:
    ret, frame = cap.read()
    if not ret:
        break

    results = detector.detect_emotions(frame)

    for result in results:
        emotions = result["emotions"]
        emotion, score = max(emotions.items(), key=lambda item: item[1])
        emotion_list.append(emotion)

    cv2.imshow("Recording...", frame)

    if time.time() - start_time > 10:
        break

    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()

# ===============================
# Final Analysis
# ===============================

if emotion_list:
    emotion_counts = Counter(emotion_list)
    total = sum(emotion_counts.values())

    print("\n========= FINAL EMOTION REPORT =========")

    emotions_all = ["angry", "disgust", "fear", "happy", "sad", "surprise", "neutral"]

    for emo in emotions_all:
        count = emotion_counts.get(emo, 0)
        percent = (count / total) * 100
        print(f"{emo.capitalize():<10}: {percent:.2f}%")

    final_emotion = emotion_counts.most_common(1)[0][0]
    print("\nDominant Emotion:", final_emotion.capitalize())

    happiness_percent = (emotion_counts.get("happy", 0) / total) * 100
    print(f"Happiness Percentage: {happiness_percent:.2f}%")

    print("=========================================")

else:
    print("No face detected during recording.")
