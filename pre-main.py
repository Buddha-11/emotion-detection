import cv2
import time
from fer.fer import FER
from collections import Counter

# ===============================
# Initialize detector
# ===============================

detector = FER(mtcnn=True)
cap = cv2.VideoCapture(0)

print("Recording for 10 seconds...")

start_time = time.time()
emotion_list = []

while True:
    ret, frame = cap.read()
    frame = cv2.flip(frame,1)
    if not ret:
        break

    results = detector.detect_emotions(frame)

    for result in results:
        (x, y, w, h) = result["box"]
        emotions = result["emotions"]

        # Get highest emotion
        emotion, score = max(emotions.items(), key=lambda item: item[1])
        emotion_list.append(emotion)

        # Draw rectangle around face
        cv2.rectangle(frame, (x, y), (x+w, y+h), (0, 255, 0), 2)

        # Show emotion + confidence
        text = f"{emotion} ({score:.2f})"
        cv2.putText(frame,
                    text,
                    (x, y - 10),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.9,
                    (0, 255, 0),
                    2)

    # Show countdown timer
    remaining_time = 10 - int(time.time() - start_time)
    cv2.putText(frame,
                f"Time Left: {remaining_time}s",
                (20, 40),
                cv2.FONT_HERSHEY_SIMPLEX,
                1,
                (255, 0, 0),
                2)

    cv2.imshow("Emotion Recording...", frame)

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
    happiness_percent = (emotion_counts.get("happy", 0) / total) * 100

    print("\nDominant Emotion:", final_emotion.capitalize())
    print(f"Happiness Percentage: {happiness_percent:.2f}%")
    print("=========================================")

else:
    print("No face detected during recording.")