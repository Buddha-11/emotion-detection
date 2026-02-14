# 🎭 Real-Time Facial Emotion Recognition and Happiness Analysis

## 📌 Project Overview

This project implements a **Real-Time Facial Emotion Recognition System** using a webcam video stream.  
It records a 10-second video, analyzes facial expressions frame-by-frame using a pretrained Convolutional Neural Network (CNN), and generates a final emotional profile for the entire recording.

The system aggregates emotions over time and provides:

- Dominant emotion
- Percentage distribution of all detected emotions
- Overall happiness score

---

## 🧠 Motivation

In the field of **Science of Happiness**, understanding emotional patterns over time is more meaningful than analyzing a single moment.  

This project performs **temporal aggregation** of facial emotions to provide a stable and scientifically meaningful estimate of emotional state.

---

## 🎯 Features

- 🎥 Records 10 seconds of live webcam video
- 👤 Detects face using MTCNN
- 🧠 Uses pretrained CNN model (FER-2013 dataset)
- 📊 Computes full emotion distribution
- 😊 Calculates happiness percentage
- 🏆 Determines dominant emotion

---

## 📂 Emotions Detected

The model detects the following 7 emotions:

- Angry
- Disgust
- Fear
- Happy
- Sad
- Surprise
- Neutral

---

## ⚙️ Tech Stack

- Python 3.10+ (Recommended)
- OpenCV
- FER (Facial Emotion Recognition library)
- TensorFlow / Keras
- MTCNN (for face detection)
- Collections (for aggregation)

---

## 🚀 Installation

### 1️⃣ Create Virtual Environment

```bash
python3 -m venv emotion-env
source emotion-env/bin/activate
```

### 2️⃣ Install Dependencies

```bash
pip install opencv-python fer tensorflow matplotlib setuptools==68.2.2
```

---

## ▶️ How to Run

```bash
python3 main.py
```

The system will:

1. Record video for 10 seconds
2. Analyze emotions in each frame
3. Display final emotional report in terminal

---

## 📊 Sample Output

```
========= FINAL EMOTION REPORT =========
Angry     : 5.20%
Disgust   : 0.00%
Fear      : 2.30%
Happy     : 65.10%
Sad       : 3.40%
Surprise  : 10.20%
Neutral   : 13.80%

Dominant Emotion: Happy
Happiness Percentage: 65.10%
=========================================
```

---

## 🧪 Methodology

1. Capture webcam frames for 10 seconds.
2. Detect faces using MTCNN.
3. Predict emotion probabilities using pretrained CNN (FER-2013).
4. Apply majority voting across frames.
5. Normalize counts into percentage distribution.
6. Compute happiness score based on proportion of "Happy" predictions.

This reduces noise from individual frames and improves reliability.

---

## 🎓 Academic Significance

Instead of relying on single-frame predictions, this system performs **temporal emotion aggregation**, which:

- Reduces prediction noise
- Improves stability
- Provides a better representation of emotional state
- Aligns with psychological analysis methods used in affective computing

---

## ⚠️ Limitations

- Works best under good lighting
- Accuracy depends on face visibility
- Cannot detect subtle or masked emotions
- Cultural variations in expression are not accounted for

