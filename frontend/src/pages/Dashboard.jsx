import { useEffect, useState } from "react";
import { getSessions } from "../api";
import EmotionChart from "../components/EmotionChart";

function Dashboard() {
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem("token");
      const res = await getSessions(token);
      setSessions(res.data);
    };
    fetchData();
  }, []);

  return (
    <div style={{ textAlign: "center" }}>
      <h2>Dashboard</h2>

      {sessions.length > 0 && (
        <>
          <h3>Latest Session</h3>
          <EmotionChart
            data={sessions[0].emotionDistribution}
          />

          <h3>
            Happiness: {sessions[0].happinessPercentage.toFixed(2)}%
          </h3>
        </>
      )}

      <h3>All Sessions</h3>
      <ul>
        {sessions.map((s) => (
          <li key={s._id}>
            {new Date(s.createdAt).toLocaleString()} -{" "}
            {s.dominantEmotion}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Dashboard;