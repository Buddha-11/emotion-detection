import React, { useRef, useState, useEffect } from "react";
import Webcam from "react-webcam";
import { predictEmotion, saveSession } from "../api";
import { useNavigate } from "react-router-dom";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300&family=DM+Sans:wght@300;400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .analyze-root {
    min-height: 100vh;
    background: #f5f0eb;
    font-family: 'DM Sans', sans-serif;
    display: flex;
    flex-direction: column;
  }

  /* ── Nav ── */
  .nav {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1.2rem 2.5rem;
    background: #faf8f5;
    border-bottom: 1px solid #e8e2da;
  }

  .nav-brand {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .nav-icon {
    width: 34px; height: 34px;
    background: linear-gradient(135deg, #4a8070, #2d5a4e);
    border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
  }

  .nav-icon svg { width: 18px; height: 18px; stroke: #fff; }

  .nav-title {
    font-family: 'Cormorant Garamond', serif;
    font-size: 1.3rem;
    font-weight: 300;
    color: #1e2a22;
  }

  .nav-title em { font-style: italic; color: #4a8070; }

  .nav-actions { display: flex; gap: 0.75rem; align-items: center; }

  .nav-btn {
    background: none;
    border: 1.5px solid #d0cac2;
    border-radius: 8px;
    padding: 0.45rem 1rem;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.82rem;
    color: #6e7a72;
    cursor: pointer;
    transition: border-color 0.2s, color 0.2s;
  }
  .nav-btn:hover { border-color: #4a8070; color: #2d5a4e; }

  /* ── Main layout ── */
  .analyze-body {
    flex: 1;
    display: flex;
    gap: 0;
    max-width: 1100px;
    width: 100%;
    margin: 2.5rem auto;
    padding: 0 2rem;
    align-items: flex-start;
  }

  /* ── Camera card ── */
  .camera-card {
    flex: 1;
    background: #faf8f5;
    border-radius: 20px;
    overflow: hidden;
    border: 1px solid #e8e2da;
    box-shadow: 0 4px 24px rgba(30,61,50,0.06);
  }

  .camera-header {
    padding: 1.25rem 1.5rem;
    border-bottom: 1px solid #f0ece6;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .camera-label {
    font-size: 0.75rem;
    font-weight: 500;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #8fb0a8;
  }

  .status-dot {
    width: 8px; height: 8px;
    border-radius: 50%;
    background: #c8d8c4;
    transition: background 0.3s;
  }
  .status-dot.live { background: #4a8070; animation: pulse-dot 1.2s ease-in-out infinite; }

  @keyframes pulse-dot {
    0%, 100% { box-shadow: 0 0 0 0 rgba(74,128,112,0.4); }
    50% { box-shadow: 0 0 0 6px rgba(74,128,112,0); }
  }

  .webcam-wrap {
    position: relative;
    background: #1a2420;
    aspect-ratio: 4/3;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }

  .webcam-wrap video,
  .webcam-wrap canvas {
    width: 100% !important;
    height: 100% !important;
    object-fit: cover;
    display: block;
  }

  /* Recording overlay ring */
  .recording-ring {
    position: absolute;
    inset: 0;
    border: 3px solid rgba(74,128,112,0.6);
    border-radius: 0;
    pointer-events: none;
    animation: ring-pulse 1s ease-in-out infinite alternate;
  }

  @keyframes ring-pulse {
    from { border-color: rgba(74,128,112,0.3); }
    to   { border-color: rgba(74,128,112,0.8); }
  }

  /* Live emotion badge */
  .live-badge {
    position: absolute;
    bottom: 14px;
    left: 50%;
    transform: translateX(-50%);
    background: rgba(15, 25, 20, 0.72);
    backdrop-filter: blur(8px);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 30px;
    padding: 0.5rem 1.2rem;
    display: flex;
    align-items: center;
    gap: 10px;
    white-space: nowrap;
  }

  .live-badge-emotion {
    font-family: 'Cormorant Garamond', serif;
    font-size: 1.1rem;
    font-style: italic;
    color: #c8e0d8;
    text-transform: capitalize;
  }

  .live-badge-confidence {
    font-size: 0.75rem;
    color: #8fb0a8;
    font-weight: 300;
  }

  .camera-footer {
    padding: 1.25rem 1.5rem;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  /* ── Buttons ── */
  .start-btn {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0.85rem 2rem;
    background: linear-gradient(135deg, #4a8070 0%, #2d5a4e 100%);
    border: none;
    border-radius: 50px;
    color: #fff;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.9rem;
    font-weight: 500;
    cursor: pointer;
    transition: opacity 0.2s, transform 0.15s;
    letter-spacing: 0.03em;
  }
  .start-btn:hover { opacity: 0.9; transform: translateY(-1px); }
  .start-btn:active { transform: translateY(0); }
  .start-btn svg { width: 18px; height: 18px; stroke: #fff; }

  .recording-indicator {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 0.9rem;
    color: #4a8070;
    font-weight: 500;
  }

  .rec-dot {
    width: 10px; height: 10px;
    border-radius: 50%;
    background: #c0544a;
    animation: pulse-dot 0.8s ease-in-out infinite;
  }

  @keyframes pulse-rec {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.3; }
  }

  /* ── Right panel ── */
  .side-panel {
    width: 300px;
    margin-left: 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .info-card {
    background: #faf8f5;
    border-radius: 16px;
    border: 1px solid #e8e2da;
    padding: 1.25rem 1.5rem;
    box-shadow: 0 2px 12px rgba(30,61,50,0.04);
  }

  .card-eyebrow {
    font-size: 0.72rem;
    font-weight: 500;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #8fb0a8;
    margin-bottom: 0.75rem;
  }

  /* Current emotion card */
  .emotion-display {
    text-align: center;
    padding: 0.5rem 0;
  }

  .emotion-emoji {
    font-size: 3rem;
    margin-bottom: 0.5rem;
    display: block;
    filter: drop-shadow(0 2px 8px rgba(0,0,0,0.1));
    transition: all 0.3s ease;
  }

  .emotion-name {
    font-family: 'Cormorant Garamond', serif;
    font-size: 1.8rem;
    font-weight: 300;
    font-style: italic;
    color: #1e2a22;
    text-transform: capitalize;
    margin-bottom: 0.25rem;
  }

  .emotion-conf-bar-wrap {
    margin-top: 0.75rem;
  }

  .emotion-conf-label {
    display: flex;
    justify-content: space-between;
    font-size: 0.76rem;
    color: #a0a89a;
    margin-bottom: 0.4rem;
  }

  .conf-bar-bg {
    height: 6px;
    background: #ede8e0;
    border-radius: 4px;
    overflow: hidden;
  }

  .conf-bar-fill {
    height: 100%;
    background: linear-gradient(90deg, #8fb0a8, #4a8070);
    border-radius: 4px;
    transition: width 0.4s ease;
  }

  /* Timer ring */
  .timer-wrap {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
  }

  .timer-ring-svg {
    transform: rotate(-90deg);
  }

  .timer-ring-bg { fill: none; stroke: #ede8e0; }
  .timer-ring-fg {
    fill: none;
    stroke: #4a8070;
    stroke-linecap: round;
    transition: stroke-dashoffset 0.9s linear;
  }

  .timer-text {
    font-family: 'Cormorant Garamond', serif;
    font-size: 2rem;
    font-weight: 300;
    color: #2d5a4e;
    text-align: center;
    margin-top: -0.25rem;
  }

  .timer-sub {
    font-size: 0.78rem;
    color: #a0a89a;
    text-align: center;
    letter-spacing: 0.04em;
  }

  /* Session log */
  .log-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
    max-height: 160px;
    overflow-y: auto;
  }

  .log-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.4rem 0.6rem;
    background: #f0ece6;
    border-radius: 8px;
    font-size: 0.8rem;
  }

  .log-item-emotion {
    color: #2d5a4e;
    font-weight: 500;
    text-transform: capitalize;
  }

  .log-item-time { color: #a0a89a; font-size: 0.72rem; }

  .log-empty {
    font-size: 0.82rem;
    color: #c0b8b0;
    text-align: center;
    padding: 0.5rem 0;
    font-style: italic;
  }

  /* Blob background accent */
  .bg-blob {
    position: fixed;
    border-radius: 50%;
    filter: blur(80px);
    opacity: 0.18;
    pointer-events: none;
    z-index: 0;
  }
  .bg-blob-1 { width: 400px; height: 400px; background: #a8c4b8; top: -100px; right: -100px; }
  .bg-blob-2 { width: 300px; height: 300px; background: #c8d8c4; bottom: 0; left: 0; }

  //.analyze-root > * { position: relative; z-index: 1; }

  @media (max-width: 768px) {
    .analyze-body { flex-direction: column; padding: 0 1rem; }
    .side-panel { width: 100%; margin-left: 0; }
    .nav { padding: 1rem 1.25rem; }
  }
`;

const EMOTION_EMOJI = {
  happy: "😊", sad: "😢", angry: "😠", surprised: "😲",
  fearful: "😨", disgusted: "🤢", neutral: "😐", contempt: "😒",
};

const DURATION = 10;

export default function Analyze() {
  const webcamRef = useRef(null);
  const [emotion, setEmotion] = useState("");
  const [confidence, setConfidence] = useState(0);
  const [recording, setRecording] = useState(false);
  const [emotionLog, setEmotionLog] = useState([]); // { emotion, ts }
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const emotionListRef = useRef([]);
  const navigate = useNavigate();

  const stopRecording = async (list) => {
    setRecording(false);
    setTimeLeft(DURATION);
    if (!list.length) return;
    const counts = {};
    list.forEach((e) => { counts[e] = (counts[e] || 0) + 1; });
    const total = list.length;
    const distribution = {};
    Object.keys(counts).forEach((k) => { distribution[k] = (counts[k] / total) * 100; });
    const dominant = Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b);
    const happiness = distribution["happy"] || 0;
    const token = localStorage.getItem("token");
    await saveSession(
      { dominantEmotion: dominant, happinessPercentage: happiness, emotionDistribution: distribution, duration: DURATION },
      `Bearer ${token}`
    );
    navigate("/dashboard");
  };

  const startRecording = () => {
    emotionListRef.current = [];
    setEmotionLog([]);
    setEmotion("");
    setConfidence(0);
    setTimeLeft(DURATION);
    setRecording(true);
  };

  // Countdown timer
  useEffect(() => {
    if (!recording) return;
    const tick = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) { clearInterval(tick); stopRecording(emotionListRef.current); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(tick);
  }, [recording]);

  // Prediction interval
  useEffect(() => {
    if (!recording) return;
    const interval = setInterval(async () => {
      try {
        const imageSrc = webcamRef.current?.getScreenshot();
        if (!imageSrc) return;
        const res = await predictEmotion(imageSrc);
        const e = res.data.emotion;
        const c = res.data.confidence;
        setEmotion(e);
        setConfidence(c);
        emotionListRef.current.push(e);
        setEmotionLog((prev) => [{ emotion: e, ts: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) }, ...prev].slice(0, 20));
      } catch (_) {}
    }, 250);
    return () => clearInterval(interval);
  }, [recording]);

  const circumference = 2 * Math.PI * 38;
  const dashOffset = circumference - (circumference * (timeLeft / DURATION));

  return (
    <>
      <style>{styles}</style>
      <div className="analyze-root">
        {/* Background blobs */}
        <div className="bg-blob bg-blob-1" />
        <div className="bg-blob bg-blob-2" />

        {/* Nav */}
        <nav className="nav">
          <div className="nav-brand">
            <div className="nav-icon">
              <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M8 14s1.5 2 4 2 4-2 4-2" />
                <line x1="9" y1="9" x2="9.01" y2="9" strokeWidth="2.5" />
                <line x1="15" y1="9" x2="15.01" y2="9" strokeWidth="2.5" />
              </svg>
            </div>
            <span className="nav-title">Emotion <em>Detect</em></span>
          </div>
          <div className="nav-actions">
            <button className="nav-btn" onClick={() => navigate("/dashboard")}>Dashboard</button>
            <button className="nav-btn" onClick={() => { localStorage.removeItem("token"); navigate("/"); }}>Sign out</button>
          </div>
        </nav>

        {/* Body */}
        <div className="analyze-body">

          {/* Camera card */}
          <div className="camera-card">
            <div className="camera-header">
              <span className="camera-label">Live Camera Feed</span>
              <div className={`status-dot ${recording ? "live" : ""}`} />
            </div>

            <div className="webcam-wrap">
              <Webcam
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                mirrored
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
              {recording && <div className="recording-ring" />}
              {emotion && recording && (
                <div className="live-badge">
                  <span style={{ fontSize: "1.3rem" }}>{EMOTION_EMOJI[emotion] || "🙂"}</span>
                  <span className="live-badge-emotion">{emotion}</span>
                  <span className="live-badge-confidence">{(confidence * 100).toFixed(0)}%</span>
                </div>
              )}
            </div>

            <div className="camera-footer">
              {!recording ? (
                <button className="start-btn" onClick={startRecording}>
                  <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <polygon points="10 8 16 12 10 16 10 8" fill="white" stroke="none" />
                  </svg>
                  Begin 10s Analysis
                </button>
              ) : (
                <div className="recording-indicator">
                  <div className="rec-dot" />
                  Capturing emotions…
                </div>
              )}
            </div>
          </div>

          {/* Side panel */}
          <div className="side-panel">

            {/* Current emotion */}
            <div className="info-card">
              <p className="card-eyebrow">Current Emotion</p>
              <div className="emotion-display">
                <span className="emotion-emoji">{emotion ? (EMOTION_EMOJI[emotion] || "🙂") : "✨"}</span>
                <div className="emotion-name">{emotion || "Waiting…"}</div>
                <div className="emotion-conf-bar-wrap">
                  <div className="emotion-conf-label">
                    <span>Confidence</span>
                    <span>{emotion ? `${(confidence * 100).toFixed(1)}%` : "—"}</span>
                  </div>
                  <div className="conf-bar-bg">
                    <div className="conf-bar-fill" style={{ width: emotion ? `${confidence * 100}%` : "0%" }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Timer */}
            {recording && (
              <div className="info-card">
                <p className="card-eyebrow">Session Timer</p>
                <div className="timer-wrap">
                  <svg className="timer-ring-svg" width="90" height="90" viewBox="0 0 90 90">
                    <circle className="timer-ring-bg" cx="45" cy="45" r="38" strokeWidth="6" />
                    <circle
                      className="timer-ring-fg"
                      cx="45" cy="45" r="38"
                      strokeWidth="6"
                      strokeDasharray={circumference}
                      strokeDashoffset={dashOffset}
                    />
                  </svg>
                  <div className="timer-text">{timeLeft}s</div>
                  <div className="timer-sub">remaining</div>
                </div>
              </div>
            )}

            {/* Session log */}
            <div className="info-card">
              <p className="card-eyebrow">Session Log</p>
              {emotionLog.length === 0 ? (
                <p className="log-empty">No detections yet</p>
              ) : (
                <div className="log-list">
                  {emotionLog.map((item, i) => (
                    <div className="log-item" key={i}>
                      <span>{EMOTION_EMOJI[item.emotion] || "🙂"} <span className="log-item-emotion">{item.emotion}</span></span>
                      <span className="log-item-time">{item.ts}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </>
  );
}