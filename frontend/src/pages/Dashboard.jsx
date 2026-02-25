import { useEffect, useState } from "react";
import { getSessions } from "../api";
import { useNavigate } from "react-router-dom";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell
} from "recharts";

/* ─────────────────────────────────────────
   Design tokens & helpers
───────────────────────────────────────── */
const PALETTE = {
  happy:    "#6bbd90",
  sad:      "#6a9bb5",
  angry:    "#c07a6e",
  surprise: "#d4a85a",
  fear:     "#9585c4",
  disgust:  "#7dab8a",
  neutral:  "#a8a09a",
};

// canonical list — matches model output exactly
const ALL_EMOTIONS = ["angry", "disgust", "fear", "happy", "sad", "surprise", "neutral"];

const EMOJI = {
  happy: "😊", sad: "😢", angry: "😠", surprise: "😲",
  fear: "😨", disgust: "🤢", neutral: "😐",
};

const fmt = (d) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
const fmtShort = (d) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" });

/* ─────────────────────────────────────────
   Styles
───────────────────────────────────────── */
const styles = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300&family=DM+Sans:wght@300;400;500&display=swap');

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --green-deep: #2d5a4e;
  --green-mid:  #4a8070;
  --green-soft: #8fb0a8;
  --green-pale: #c8d8c4;
  --cream:      #faf8f5;
  --paper:      #f5f0eb;
  --border:     #e8e2da;
  --ink:        #1e2a22;
  --muted:      #6e7a72;
  --faint:      #a0a89a;
}

body { background: var(--paper); }

.db-root {
  background: var(--paper);
  font-family: 'DM Sans', sans-serif;
  color: var(--ink);
}

/* blobs */
.blob { position: fixed; border-radius: 50%; filter: blur(90px); opacity: 0.14; pointer-events: none; z-index: 0; }
.blob-1 { width: 500px; height: 500px; background: #a8c4b8; top: -150px; right: -150px; }
.blob-2 { width: 350px; height: 350px; background: #c8d8c4; bottom: -80px; left: -80px; }

// .db-root > * { position: relative; z-index: 1; }
/* ── Nav ── */
.nav {
  display: flex; align-items: center; justify-content: space-between;
  padding: 1.2rem 2.5rem;
  background: var(--cream);
  border-bottom: 1px solid var(--border);
}

.nav-brand { display: flex; align-items: center; gap: 10px; }

.nav-icon {
  width: 34px; height: 34px;
  background: linear-gradient(135deg, var(--green-mid), var(--green-deep));
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
}
.nav-icon svg { width: 18px; height: 18px; stroke: #fff; }

.nav-title {
  font-family: 'Cormorant Garamond', serif;
  font-size: 1.3rem; font-weight: 300; color: var(--ink);
}
.nav-title em { font-style: italic; color: var(--green-mid); }

.nav-actions { display: flex; gap: 0.75rem; align-items: center; }

.nav-btn {
  background: none; border: 1.5px solid var(--border);
  border-radius: 8px; padding: 0.45rem 1rem;
  font-family: 'DM Sans', sans-serif; font-size: 0.82rem;
  color: var(--muted); cursor: pointer;
  transition: border-color 0.2s, color 0.2s;
}
.nav-btn:hover { border-color: var(--green-mid); color: var(--green-deep); }

.nav-btn.primary {
  background: linear-gradient(135deg, var(--green-mid), var(--green-deep));
  border-color: transparent; color: #fff;
}
.nav-btn.primary:hover { opacity: 0.88; }

/* ── Page shell ── */
.db-page { max-width: 1140px; margin: 0 auto; padding: 1.25rem 2rem 4rem; }

.db-page-header { margin-bottom: 1.25rem; }

.page-eyebrow {
  font-size: 0.72rem; font-weight: 500;
  letter-spacing: 0.12em; text-transform: uppercase;
  color: var(--green-soft); margin-bottom: 0.4rem;
}

.page-heading {
  font-family: 'Cormorant Garamond', serif;
  font-size: 2.4rem; font-weight: 300; line-height: 1.1; color: var(--ink);
}
.page-heading em { font-style: italic; color: var(--green-mid); }

/* ── Stat strip ── */
.stat-strip {
  display: grid; grid-template-columns: repeat(4, 1fr);
  gap: 1rem; margin-bottom: 1.75rem;
}

.stat-card {
  background: var(--cream); border: 1px solid var(--border);
  border-radius: 16px; padding: 1.25rem 1.5rem;
  box-shadow: 0 2px 12px rgba(30,61,50,0.04);
  animation: fadeUp 0.4s ease both;
}

.stat-card:nth-child(1) { animation-delay: 0.05s; }
.stat-card:nth-child(2) { animation-delay: 0.10s; }
.stat-card:nth-child(3) { animation-delay: 0.15s; }
.stat-card:nth-child(4) { animation-delay: 0.20s; }

@keyframes fadeUp {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
}

.stat-label {
  font-size: 0.72rem; font-weight: 500;
  letter-spacing: 0.1em; text-transform: uppercase;
  color: var(--green-soft); margin-bottom: 0.5rem;
}

.stat-value {
  font-family: 'Cormorant Garamond', serif;
  font-size: 2rem; font-weight: 300; color: var(--ink);
}

.stat-value em { font-style: italic; color: var(--green-mid); }

.stat-sub { font-size: 0.78rem; color: var(--faint); margin-top: 0.2rem; }

/* ── Grid layout ── */
.db-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: auto auto;
  gap: 1.25rem;
}

.db-card {
  background: var(--cream); border: 1px solid var(--border);
  border-radius: 20px; padding: 1.5rem 1.75rem;
  box-shadow: 0 2px 16px rgba(30,61,50,0.05);
  animation: fadeUp 0.4s ease both;
}

.db-card.full { grid-column: 1 / -1; }
.db-card.tall { min-height: 320px; }

.db-card:nth-child(1) { animation-delay: 0.15s; }
.db-card:nth-child(2) { animation-delay: 0.20s; }
.db-card:nth-child(3) { animation-delay: 0.25s; }
.db-card:nth-child(4) { animation-delay: 0.30s; }

.card-header {
  display: flex; align-items: flex-start;
  justify-content: space-between; margin-bottom: 1.25rem;
}

.card-eyebrow {
  font-size: 0.72rem; font-weight: 500;
  letter-spacing: 0.1em; text-transform: uppercase;
  color: var(--green-soft); margin-bottom: 0.3rem;
}

.card-title {
  font-family: 'Cormorant Garamond', serif;
  font-size: 1.3rem; font-weight: 300; color: var(--ink);
}
.card-title em { font-style: italic; color: var(--green-mid); }

/* ── Latest session highlight ── */
.latest-hero {
  display: flex; align-items: center; gap: 1.5rem;
  padding: 1.25rem; background: #f0ece6;
  border-radius: 14px; margin-bottom: 1.25rem;
}

.hero-emoji { font-size: 3.5rem; line-height: 1; }

.hero-meta { flex: 1; }

.hero-emotion {
  font-family: 'Cormorant Garamond', serif;
  font-size: 2rem; font-weight: 300; font-style: italic;
  color: var(--ink); text-transform: capitalize; line-height: 1.1;
}

.hero-date { font-size: 0.8rem; color: var(--faint); margin-top: 0.2rem; }

.hero-happiness {
  text-align: right;
}

.hero-hap-val {
  font-family: 'Cormorant Garamond', serif;
  font-size: 2.2rem; font-weight: 300; color: var(--green-mid);
}

.hero-hap-label { font-size: 0.72rem; color: var(--faint); letter-spacing: 0.06em; text-transform: uppercase; }

/* Distribution bar list */
.dist-list { display: flex; flex-direction: column; gap: 8px; }

.dist-row { display: flex; align-items: center; gap: 10px; }

.dist-name {
  width: 72px; font-size: 0.8rem;
  color: var(--muted); text-transform: capitalize; flex-shrink: 0;
}

.dist-bar-bg {
  flex: 1; height: 8px; background: #ede8e0; border-radius: 4px; overflow: hidden;
}

.dist-bar-fill {
  height: 100%; border-radius: 4px;
  transition: width 0.8s cubic-bezier(0.4,0,0.2,1);
}

.dist-pct { width: 38px; text-align: right; font-size: 0.78rem; color: var(--faint); }

/* ── Trend chart custom tooltip ── */
.custom-tooltip {
  background: var(--cream); border: 1px solid var(--border);
  border-radius: 10px; padding: 0.6rem 1rem;
  font-size: 0.8rem; color: var(--ink);
  box-shadow: 0 4px 16px rgba(30,61,50,0.1);
}
.custom-tooltip .label { color: var(--faint); font-size: 0.72rem; margin-bottom: 3px; }
.custom-tooltip .value { font-family: 'Cormorant Garamond', serif; font-size: 1.1rem; font-style: italic; color: var(--green-mid); }

/* ── Session history list ── */
.session-list { display: flex; flex-direction: column; gap: 8px; max-height: 340px; overflow-y: auto; }
.session-list::-webkit-scrollbar { width: 4px; }
.session-list::-webkit-scrollbar-track { background: transparent; }
.session-list::-webkit-scrollbar-thumb { background: var(--green-pale); border-radius: 4px; }

.session-row {
  display: flex; align-items: center; gap: 12px;
  padding: 0.75rem 1rem; background: #f5f1ec;
  border-radius: 12px; border: 1px solid transparent;
  cursor: pointer; transition: border-color 0.2s, background 0.2s;
}
.session-row:hover { border-color: var(--green-soft); background: var(--cream); }
.session-row.selected { border-color: var(--green-mid); background: var(--cream); }

.session-emoji { font-size: 1.5rem; }

.session-info { flex: 1; }

.session-dominant {
  font-size: 0.9rem; font-weight: 500;
  color: var(--ink); text-transform: capitalize;
}

.session-date { font-size: 0.75rem; color: var(--faint); margin-top: 1px; }

.session-hap {
  font-family: 'Cormorant Garamond', serif;
  font-size: 1.1rem; font-style: italic; color: var(--green-mid);
}

/* ── Radar chart wrapper ── */
.radar-wrap { display: flex; align-items: center; justify-content: center; }

/* ── Empty state ── */
.empty-state {
  display: flex; flex-direction: column; align-items: center;
  justify-content: center; gap: 0.75rem; padding: 3rem;
  color: var(--faint);
}
.empty-state .e-icon { font-size: 2.5rem; opacity: 0.5; }
.empty-state p { font-size: 0.88rem; }

/* ── Loading shimmer ── */
.shimmer-card {
  height: 120px; background: linear-gradient(90deg, #ede8e0 25%, #f5f1ec 50%, #ede8e0 75%);
  background-size: 200% 100%; border-radius: 16px;
  animation: shimmer 1.4s ease-in-out infinite;
}
@keyframes shimmer { to { background-position: -200% 0; } }

/* ── Responsive ── */
@media (max-width: 860px) {
  .stat-strip { grid-template-columns: 1fr 1fr; }
  .db-grid { grid-template-columns: 1fr; }
  .db-card.full { grid-column: unset; }
  .nav { padding: 1rem 1.25rem; }
  .db-page { padding: 1.5rem 1rem 3rem; }
}
`;

/* ─────────────────────────────────────────
   Sub-components
───────────────────────────────────────── */
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <div className="label">{label}</div>
      <div className="value">{payload[0].value?.toFixed(1)}%</div>
    </div>
  );
};

const DistBar = ({ emotion, pct }) => (
  <div className="dist-row">
    <span className="dist-name">{EMOJI[emotion] || "·"} {emotion}</span>
    <div className="dist-bar-bg">
      <div
        className="dist-bar-fill"
        style={{ width: `${pct}%`, background: PALETTE[emotion] || "#8fb0a8" }}
      />
    </div>
    <span className="dist-pct">{pct.toFixed(0)}%</span>
  </div>
);

/* ─────────────────────────────────────────
   Dashboard
───────────────────────────────────────── */
export default function Dashboard() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [selected, setSelected] = useState(0); // index into sessions
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await getSessions(`Bearer ${token}`);
        const data = (res.data || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setSessions(data);
      } catch (_) {}
      finally { setLoading(false); }
    })();
  }, []);

  // ── Derived data ──────────────────────────────
  const latest = sessions[0];
  const picked = sessions[selected] || latest;

  // Happiness trend (last 10 sessions, oldest first for chart)
  const trendData = [...sessions].reverse().slice(-10).map((s, i) => ({
    label: fmtShort(s.createdAt),
    happiness: s.happinessPercentage,
    session: i + 1,
  }));

  // Average emotion distribution across all sessions — fixed to model's 7 classes
  const avgDist = ALL_EMOTIONS.map((e) => ({
    emotion: e,
    value: sessions.length
      ? sessions.reduce((sum, s) => sum + (s.emotionDistribution?.[e] || 0), 0) / sessions.length
      : 0,
  }));

  // Radar data for picked session — fixed to model's 7 classes
  const radarData = ALL_EMOTIONS.map((e) => ({
    emotion: e.charAt(0).toUpperCase() + e.slice(1),
    value: picked?.emotionDistribution?.[e] || 0,
  }));

  // Stats
  const avgHappiness = sessions.length
    ? sessions.reduce((s, r) => s + r.happinessPercentage, 0) / sessions.length : 0;
  const moodCounts = sessions.reduce((acc, s) => {
    acc[s.dominantEmotion] = (acc[s.dominantEmotion] || 0) + 1;
    return acc;
  }, {});
  const topMood = Object.keys(moodCounts).sort((a, b) => moodCounts[b] - moodCounts[a])[0] || "—";

  return (
    <>
      <style>{styles}</style>
      <div className="db-root">
        <div className="blob blob-1" />
        <div className="blob blob-2" />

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
            <button className="nav-btn" onClick={() => navigate("/analyze")}>+ New Analysis</button>
            <button className="nav-btn primary" onClick={() => { localStorage.removeItem("token"); navigate("/"); }}>Sign out</button>
          </div>
        </nav>

        {/* Page */}
        <div className="db-page">

          {/* Header */}
          <div className="db-page-header">
            <p className="page-eyebrow">Your Emotional Insights</p>
            <h1 className="page-heading">How have you been <em>feeling?</em></h1>
          </div>

          {/* Stat strip */}
          {loading ? (
            <div className="stat-strip">
              {[...Array(4)].map((_, i) => <div key={i} className="shimmer-card" style={{ height: 90 }} />)}
            </div>
          ) : (
            <div className="stat-strip">
              <div className="stat-card">
                <div className="stat-label">Sessions</div>
                <div className="stat-value">{sessions.length}</div>
                <div className="stat-sub">total recorded</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Avg. Happiness</div>
                <div className="stat-value"><em>{avgHappiness.toFixed(1)}%</em></div>
                <div className="stat-sub">across all sessions</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Top Mood</div>
                <div className="stat-value" style={{ textTransform: "capitalize" }}>
                  {EMOJI[topMood] || ""} {topMood}
                </div>
                <div className="stat-sub">most frequent emotion</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Latest Session</div>
                <div className="stat-value" style={{ fontSize: "1.1rem", paddingTop: "0.35rem" }}>
                  {latest ? fmtShort(latest.createdAt) : "—"}
                </div>
                <div className="stat-sub">{latest ? latest.dominantEmotion : "no data yet"}</div>
              </div>
            </div>
          )}

          {/* Main grid */}
          {!loading && sessions.length === 0 ? (
            <div className="db-card full">
              <div className="empty-state">
                <span className="e-icon">✨</span>
                <p>No sessions yet — run your first analysis to see insights here.</p>
                <button className="nav-btn primary" style={{ marginTop: "0.5rem" }} onClick={() => navigate("/analyze")}>
                  Start Analysis
                </button>
              </div>
            </div>
          ) : !loading && (
            <div className="db-grid">

              {/* Latest session highlight */}
              <div className="db-card" style={{ animationDelay: "0.1s" }}>
                <div className="card-header">
                  <div>
                    <p className="card-eyebrow">Latest Session</p>
                    <h2 className="card-title">Most <em>recent</em> reading</h2>
                  </div>
                </div>
                {latest && (
                  <>
                    <div className="latest-hero">
                      <span className="hero-emoji">{EMOJI[latest.dominantEmotion] || "🙂"}</span>
                      <div className="hero-meta">
                        <div className="hero-emotion">{latest.dominantEmotion}</div>
                        <div className="hero-date">{fmt(latest.createdAt)}</div>
                      </div>
                      <div className="hero-happiness">
                        <div className="hero-hap-val">{latest.happinessPercentage.toFixed(1)}%</div>
                        <div className="hero-hap-label">happiness</div>
                      </div>
                    </div>
                    <div className="dist-list">
                      {Object.entries(latest.emotionDistribution || {})
                        .sort((a, b) => b[1] - a[1])
                        .map(([e, v]) => <DistBar key={e} emotion={e} pct={v} />)}
                    </div>
                  </>
                )}
              </div>

              {/* Radar chart for selected session */}
              <div className="db-card" style={{ animationDelay: "0.15s" }}>
                <div className="card-header">
                  <div>
                    <p className="card-eyebrow">Emotion Profile</p>
                    <h2 className="card-title"><em>Radar</em> breakdown</h2>
                  </div>
                </div>
                <div className="radar-wrap">
                  <RadarChart cx="50%" cy="50%" outerRadius={100} width={280} height={240} data={radarData}>
                    <PolarGrid stroke="#e8e2da" />
                    <PolarAngleAxis
                      dataKey="emotion"
                      tick={{ fontFamily: "DM Sans", fontSize: 11, fill: "#6e7a72" }}
                    />
                    <Radar
                      name="emotion"
                      dataKey="value"
                      stroke="#4a8070"
                      fill="#4a8070"
                      fillOpacity={0.25}
                      strokeWidth={2}
                    />
                  </RadarChart>
                </div>
              </div>

              {/* Happiness trend line chart */}
              <div className="db-card full tall" style={{ animationDelay: "0.2s" }}>
                <div className="card-header">
                  <div>
                    <p className="card-eyebrow">Over time</p>
                    <h2 className="card-title">Happiness <em>trend</em></h2>
                  </div>
                  <span style={{ fontSize: "0.78rem", color: "var(--faint)" }}>last {trendData.length} sessions</span>
                </div>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={trendData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <XAxis dataKey="label" tick={{ fontFamily: "DM Sans", fontSize: 11, fill: "#a0a89a" }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontFamily: "DM Sans", fontSize: 11, fill: "#a0a89a" }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Line
                      type="monotone"
                      dataKey="happiness"
                      stroke="#4a8070"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: "#4a8070", strokeWidth: 0 }}
                      activeDot={{ r: 6, fill: "#2d5a4e" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Average emotion bar chart */}
              <div className="db-card" style={{ animationDelay: "0.25s" }}>
                <div className="card-header">
                  <div>
                    <p className="card-eyebrow">All sessions</p>
                    <h2 className="card-title"><em>Average</em> emotions</h2>
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={avgDist} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <XAxis dataKey="emotion" tick={{ fontFamily: "DM Sans", fontSize: 10, fill: "#a0a89a" }} axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontFamily: "DM Sans", fontSize: 10, fill: "#a0a89a" }} tickFormatter={v => `${v.toFixed(0)}%`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                      {avgDist.map((entry) => (
                        <Cell key={entry.emotion} fill={PALETTE[entry.emotion] || "#8fb0a8"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Session history */}
              <div className="db-card" style={{ animationDelay: "0.3s" }}>
                <div className="card-header">
                  <div>
                    <p className="card-eyebrow">History</p>
                    <h2 className="card-title">All <em>sessions</em></h2>
                  </div>
                </div>
                <div className="session-list">
                  {sessions.map((s, i) => (
                    <div
                      key={s._id}
                      className={`session-row ${i === selected ? "selected" : ""}`}
                      onClick={() => setSelected(i)}
                    >
                      <span className="session-emoji">{EMOJI[s.dominantEmotion] || "🙂"}</span>
                      <div className="session-info">
                        <div className="session-dominant">{s.dominantEmotion}</div>
                        <div className="session-date">{fmt(s.createdAt)}</div>
                      </div>
                      <span className="session-hap">{s.happinessPercentage.toFixed(1)}%</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}
        </div>
      </div>
    </>
  );
}