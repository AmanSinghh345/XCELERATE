import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Dashboard.css";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetch("/data/csidc_allotment_plots.geojson")
      .then((res) => res.json())
      .then((data) => {
        const features = data.features;

        setStats({
          total: features.length,
          legal: features.filter(
            (f) => f.properties.status_expected === "LEGAL"
          ).length,
          encroached: features.filter(
            (f) => f.properties.status_expected === "ENCROACHED"
          ).length,
          unused: features.filter(
            (f) => f.properties.status_expected === "UNUSED"
          ).length
        });
      });
  }, []);

  if (!stats) return null;

  return (
    <div className="dashboard">
      {/* 🔝 HEADER */}
      <div className="dashboard-header">
        <div>
          <h1>CSIDC Land Monitoring Dashboard</h1>
          <p className="subtitle">
            Automated identification of encroachment and land misuse
          </p>
        </div>

        <div className="user-box">
          <span className="role">{user.role}</span>
          <button className="logout-btn" onClick={logout}>
            Logout
          </button>
        </div>
      </div>

      {/* 📊 KPI CARDS */}
      <div className="cards">
        <div className="card">
          <h3>Total Plots</h3>
          <p>{stats.total}</p>
        </div>

        <div className="card encroached">
          <h3>Encroached</h3>
          <p>{stats.encroached}</p>
        </div>

        <div className="card unused">
          <h3>Unused</h3>
          <p>{stats.unused}</p>
        </div>

        <div className="card legal">
          <h3>Compliant</h3>
          <p>{stats.legal}</p>
        </div>
      </div>

      {/* 🗺 NAVIGATION */}
      <button className="view-map-btn" onClick={() => navigate("/map")}>
        View Interactive Map →
      </button>
    </div>
  );
}
