import { useState, useEffect } from "react";
import { login, register } from "../api";
import { useNavigate } from "react-router-dom";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300&family=DM+Sans:wght@300;400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .login-root {
    min-height: 100vh;
    display: flex;
    font-family: 'DM Sans', sans-serif;
    background: #f5f0eb;
    overflow: hidden;
  }

  /* Left panel — decorative */
  .login-panel {
    flex: 1;
    position: relative;
    background: linear-gradient(160deg, #c8d8c8 0%, #a8c4b8 40%, #8fb0a8 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }

  .panel-blob {
    position: absolute;
    border-radius: 50%;
    filter: blur(60px);
    opacity: 0.45;
    animation: drift 8s ease-in-out infinite alternate;
  }
  .panel-blob:nth-child(1) {
    width: 380px; height: 380px;
    background: #d4e8d4;
    top: -80px; left: -80px;
  }
  .panel-blob:nth-child(2) {
    width: 280px; height: 280px;
    background: #7aa89a;
    bottom: 40px; right: -60px;
    animation-delay: -3s;
  }
  .panel-blob:nth-child(3) {
    width: 200px; height: 200px;
    background: #c0d8cc;
    bottom: 160px; left: 60px;
    animation-delay: -5s;
  }

  @keyframes drift {
    from { transform: translate(0, 0) scale(1); }
    to   { transform: translate(20px, 15px) scale(1.06); }
  }

  .panel-content {
    position: relative;
    z-index: 1;
    text-align: center;
    padding: 2rem;
  }

  .panel-icon {
    width: 72px;
    height: 72px;
    margin: 0 auto 1.5rem;
    background: rgba(255,255,255,0.3);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    backdrop-filter: blur(8px);
    border: 1px solid rgba(255,255,255,0.5);
  }

  .panel-icon svg {
    width: 36px; height: 36px;
    stroke: #2d5a4e;
  }

  .panel-title {
    font-family: 'Cormorant Garamond', serif;
    font-size: 2.8rem;
    font-weight: 300;
    color: #1e3d32;
    line-height: 1.2;
    margin-bottom: 0.75rem;
  }

  .panel-title em {
    font-style: italic;
    color: #2d5a4e;
  }

  .panel-subtitle {
    font-size: 0.9rem;
    font-weight: 300;
    color: #3a5e50;
    letter-spacing: 0.04em;
    max-width: 260px;
    margin: 0 auto;
    line-height: 1.6;
  }

  .panel-dots {
    display: flex;
    gap: 8px;
    justify-content: center;
    margin-top: 2rem;
  }

  .panel-dots span {
    width: 6px; height: 6px;
    border-radius: 50%;
    background: rgba(30,61,50,0.3);
  }
  .panel-dots span:nth-child(2) { background: rgba(30,61,50,0.6); }

  /* Right panel — form */
  .login-form-side {
    width: 460px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 3rem 3.5rem;
    background: #faf8f5;
    position: relative;
  }

  .form-header {
    margin-bottom: 2.5rem;
  }

  .form-eyebrow {
    font-size: 0.75rem;
    font-weight: 500;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #8fb0a8;
    margin-bottom: 0.5rem;
  }

  .form-heading {
    font-family: 'Cormorant Garamond', serif;
    font-size: 2.4rem;
    font-weight: 300;
    color: #1e2a22;
    line-height: 1.1;
  }

  .form-heading em {
    font-style: italic;
    color: #4a8070;
  }

  /* Tab switcher */
  .tab-row {
    display: flex;
    gap: 0;
    border-bottom: 1px solid #e0dbd4;
    margin-bottom: 2rem;
  }

  .tab-btn {
    background: none;
    border: none;
    padding: 0.6rem 0;
    margin-right: 1.5rem;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.88rem;
    font-weight: 400;
    color: #a8a09a;
    cursor: pointer;
    position: relative;
    transition: color 0.2s;
    outline: none;
  }

  .tab-btn.active {
    color: #2d5a4e;
  }

  .tab-btn.active::after {
    content: '';
    position: absolute;
    bottom: -1px;
    left: 0; right: 0;
    height: 2px;
    background: #4a8070;
    border-radius: 2px 2px 0 0;
  }

  /* Fields */
  .field-group {
    margin-bottom: 1.25rem;
  }

  .field-label {
    display: block;
    font-size: 0.78rem;
    font-weight: 500;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: #6e7a72;
    margin-bottom: 0.5rem;
  }

  .field-wrap {
    position: relative;
  }

  .field-icon {
    position: absolute;
    left: 14px;
    top: 50%;
    transform: translateY(-50%);
    width: 16px; height: 16px;
    stroke: #8fb0a8;
    pointer-events: none;
  }

  .field-input {
    width: 100%;
    padding: 0.85rem 1rem 0.85rem 2.6rem;
    background: #f0ece6;
    border: 1.5px solid transparent;
    border-radius: 10px;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.9rem;
    font-weight: 300;
    color: #1e2a22;
    transition: border-color 0.2s, background 0.2s;
    outline: none;
  }

  .field-input::placeholder { color: #b0a89e; }

  .field-input:focus {
    border-color: #8fb0a8;
    background: #fff;
  }

  /* Submit */
  .submit-btn {
    width: 100%;
    padding: 0.95rem;
    margin-top: 0.5rem;
    background: linear-gradient(135deg, #4a8070 0%, #2d5a4e 100%);
    border: none;
    border-radius: 10px;
    color: #fff;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.92rem;
    font-weight: 500;
    letter-spacing: 0.05em;
    cursor: pointer;
    position: relative;
    overflow: hidden;
    transition: opacity 0.2s, transform 0.15s;
  }

  .submit-btn:hover { opacity: 0.92; transform: translateY(-1px); }
  .submit-btn:active { transform: translateY(0); }

  .submit-btn::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, rgba(255,255,255,0.12), transparent);
  }

  /* Loading spinner */
  .submit-btn.loading {
    pointer-events: none;
    opacity: 0.75;
  }

  /* Error */
  .error-msg {
    background: #fdecea;
    border: 1px solid #f5c4c0;
    border-radius: 8px;
    padding: 0.7rem 1rem;
    font-size: 0.83rem;
    color: #b04040;
    margin-bottom: 1rem;
    animation: fadeIn 0.2s ease;
  }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(-4px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  /* Footer note */
  .form-footer {
    margin-top: 1.75rem;
    text-align: center;
    font-size: 0.8rem;
    color: #a8a09a;
  }

  .form-footer a {
    color: #4a8070;
    text-decoration: none;
    font-weight: 500;
  }

  /* Form slide animation */
  .form-body {
    animation: slideUp 0.3s ease;
  }

  @keyframes slideUp {
    from { opacity: 0; transform: translateY(8px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  /* Responsive */
  @media (max-width: 768px) {
    .login-root { flex-direction: column; }
    .login-panel { min-height: 220px; flex: none; }
    .panel-title { font-size: 2rem; }
    .login-form-side { width: 100%; padding: 2rem 1.5rem; }
  }
`;

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (!email || !password) { setError("Please fill in all fields."); return; }
    setLoading(true);
    setError("");
    try {
      if (isLogin) {
        const res = await login({ email, password });
        localStorage.setItem("token", res.data.token);
      } else {
        await register({ email, password });
        const res = await login({ email, password });
        localStorage.setItem("token", res.data.token);
      }
      navigate("/analyze");
    } catch (err) {
      setError(err.response?.data?.msg || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => { if (e.key === "Enter") handleSubmit(); };

  const switchMode = () => { setIsLogin(!isLogin); setError(""); };

  return (
    <>
      <style>{styles}</style>
      <div className="login-root">

        {/* Decorative left panel */}
        <div className="login-panel">
          <div className="panel-blob" />
          <div className="panel-blob" />
          <div className="panel-blob" />
          <div className="panel-content">
            <div className="panel-icon">
              <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M8 14s1.5 2 4 2 4-2 4-2" />
                <line x1="9" y1="9" x2="9.01" y2="9" strokeWidth="2.5" />
                <line x1="15" y1="9" x2="15.01" y2="9" strokeWidth="2.5" />
              </svg>
            </div>
            <h1 className="panel-title">Understand <em>how</em><br />you feel</h1>
            <p className="panel-subtitle">
              Gently detect and reflect on your emotions with the help of thoughtful AI analysis.
            </p>
            <div className="panel-dots">
              <span /><span /><span />
            </div>
          </div>
        </div>

        {/* Form panel */}
        <div className="login-form-side">
          <div className="form-header">
            <p className="form-eyebrow">Emotion Detection</p>
            <h2 className="form-heading">
              {isLogin ? <>Welcome<br /><em>back</em></> : <>Create an<br /><em>account</em></>}
            </h2>
          </div>

          {/* Tab row */}
          <div className="tab-row">
            <button className={`tab-btn ${isLogin ? "active" : ""}`} onClick={() => { setIsLogin(true); setError(""); }}>
              Sign In
            </button>
            <button className={`tab-btn ${!isLogin ? "active" : ""}`} onClick={() => { setIsLogin(false); setError(""); }}>
              Sign Up
            </button>
          </div>

          <div className="form-body" key={isLogin ? "login" : "signup"}>
            {error && <div className="error-msg">{error}</div>}

            <div className="field-group">
              <label className="field-label">Email</label>
              <div className="field-wrap">
                <svg className="field-icon" viewBox="0 0 24 24" fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="M2 7l10 7 10-7" />
                </svg>
                <input
                  className="field-input"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={handleKeyDown}
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="field-group">
              <label className="field-label">Password</label>
              <div className="field-wrap">
                <svg className="field-icon" viewBox="0 0 24 24" fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <input
                  className="field-input"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={handleKeyDown}
                  autoComplete={isLogin ? "current-password" : "new-password"}
                />
              </div>
            </div>

            <button
              className={`submit-btn${loading ? " loading" : ""}`}
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? "Please wait…" : isLogin ? "Sign In →" : "Create Account →"}
            </button>

            <div className="form-footer">
              {isLogin ? "New here?" : "Already have an account?"}{" "}
              <a href="#" onClick={(e) => { e.preventDefault(); switchMode(); }}>
                {isLogin ? "Sign up" : "Sign in"}
              </a>
            </div>
          </div>
        </div>

      </div>
    </>
  );
}