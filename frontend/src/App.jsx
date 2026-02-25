import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Analyze from "./pages/Analyze";
import Dashboard from "./pages/Dashboard";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/analyze" element={<Analyze />} />
      <Route path="/dashboard" element={<Dashboard />} />
    </Routes>
  );
}

export default App;