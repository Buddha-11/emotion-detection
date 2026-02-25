import React, { useRef, useState, useEffect } from "react";
import Webcam from "react-webcam";
import { predictEmotion, saveSession } from "../api";
import { useNavigate } from "react-router-dom";

function Analyze() {
  const webcamRef = useRef(null);
  const [emotion, setEmotion] = useState("");
  const [confidence, setConfidence] = useState(0);
  const [recording, setRecording] = useState(false);
  const [emotionList, setEmotionList] = useState([]);
  const navigate = useNavigate();

  const startRecording = () => {
    setRecording(true);
    setEmotionList([]);
    setTimeout(stopRecording, 10000);
  };

  const stopRecording = async () => {
    setRecording(false);

    const counts = {};
    emotionList.forEach((e) => {
      counts[e] = (counts[e] || 0) + 1;
    });

    const total = emotionList.length;
    const distribution = {};

    Object.keys(counts).forEach((key) => {
      distribution[key] = (counts[key] / total) * 100;
    });

    const dominant = Object.keys(counts).reduce((a, b) =>
      counts[a] > counts[b] ? a : b
    );

    const happiness = distribution["happy"] || 0;

    const token = localStorage.getItem("token");

    await saveSession(
    {
        dominantEmotion: dominant,
        happinessPercentage: happiness,
        emotionDistribution: distribution,
        duration: 10
      },
      `Bearer ${token}`
    );

    navigate("/dashboard");
  };

  useEffect(() => {
    let interval;

    if (recording) {
      interval = setInterval(async () => {
        const imageSrc = webcamRef.current.getScreenshot();
        const res = await predictEmotion(imageSrc);

        setEmotion(res.data.emotion);
        setConfidence(res.data.confidence);

        setEmotionList((prev) => [...prev, res.data.emotion]);
      }, 250);
    }

    return () => clearInterval(interval);
  }, [recording]);

  return (
    <div style={{ textAlign: "center" }}>
      <h2>Live Emotion Detection</h2>

      <Webcam
        ref={webcamRef}
        screenshotFormat="image/jpeg"
        width={400}
      />

      <h3>
        {emotion} ({confidence.toFixed(2)})
      </h3>

      {!recording ? (
        <button onClick={startRecording}>Start 10s Recording</button>
      ) : (
        <h3>Recording...</h3>
      )}
    </div>
  );
}

export default Analyze;