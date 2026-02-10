import { MapContainer, TileLayer, GeoJSON, useMap } from "react-leaflet";
import { useEffect, useState } from "react";
import "leaflet/dist/leaflet.css";
import "./MapView.css";

const getColor = (status) => {
  if (status === "LEGAL") return "#2ecc71";
  if (status === "ENCROACHED") return "#e74c3c";
  return "#95a5a6";
};

// ✅ Auto-fit bounds helper
function FitBounds({ geojson }) {
  const map = useMap();

  useEffect(() => {
    if (!geojson) return;

    const coords = geojson.features
      .map(f => f.geometry.coordinates[0].map(([lng, lat]) => [lat, lng]))
      .flat();

    map.fitBounds(coords, { padding: [40, 40] });
  }, [geojson, map]);

  return null;
}

export default function MapView() {
  const [geojson, setGeojson] = useState(null);

  useEffect(() => {
    fetch("/data/csidc_allotment_plots.geojson")
      .then(res => res.json())
      .then(data => setGeojson(data));
  }, []);

  const downloadCSV = () => {
    if (!geojson) return;
    
    const plots = geojson.features;
    const violations = plots.filter(
      p => p.properties.status_expected !== "LEGAL"
    );

    const headers = [
      "Plot ID",
      "Industrial Area",
      "Allotted Area (sqm)",
      "Industrial Use",
      "Allotment Year",
      "Violation Status",
      "Remarks"
    ];

    const rows = violations.map(p => [
      p.properties.plot_id,
      p.properties.industrial_area,
      p.properties.allotted_area_sqm,
      p.properties.industrial_use,
      p.properties.allotment_year,
      p.properties.status_expected,
      p.properties.status_expected === "ENCROACHED"
        ? "Boundary exceeds allotted area"
        : "Plot unused beyond permissible period"
    ]);

    let csvContent =
      headers.join(",") + "\n" +
      rows.map(r => r.join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "csidc_violation_report.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (!geojson) return null;

  const plots = geojson.features;

  const stats = {
    total: plots.length,
    legal: plots.filter(p => p.properties.status_expected === "LEGAL").length,
    encroached: plots.filter(p => p.properties.status_expected === "ENCROACHED").length,
    unused: plots.filter(p => p.properties.status_expected === "UNUSED").length
  };

  const onEachFeature = (feature, layer) => {
    const p = feature.properties;
    layer.bindPopup(`
      <b>Plot ID:</b> ${p.plot_id}<br/>
      <b>Area:</b> ${p.allotted_area_sqm} sqm<br/>
      <b>Use:</b> ${p.industrial_use}<br/>
      <b>Status:</b> ${p.status_expected}
    `);
  };

  return (
    <>
      {/* 📊 STATS */}
      <div className="stats-panel">
        <h3>CSIDC Land Monitor</h3>
        <p>Total Plots: <b>{stats.total}</b></p>
        <p style={{color:"#e74c3c"}}>Encroached: <b>{stats.encroached}</b></p>
        <p style={{color:"#95a5a6"}}>Unused: <b>{stats.unused}</b></p>
        <p style={{color:"#2ecc71"}}>Legal: <b>{stats.legal}</b></p>
        
        {/* Download CSV Button */}
        <button
          onClick={downloadCSV}
          style={{
            marginTop: "10px",
            padding: "6px 10px",
            background: "#34495e",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            width: "100%"
          }}
        >
          ⬇ Download Violation Report (CSV)
        </button>
      </div>

      <MapContainer
        center={[21.3025, 81.637]}
        zoom={17}
        style={{ height: "100vh", width: "100vw" }}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

        <FitBounds geojson={geojson} />

        <GeoJSON
          data={geojson}
          style={(f) => ({
            color: getColor(f.properties.status_expected),
            weight: 2,
            fillOpacity: 0.6
          })}
          onEachFeature={onEachFeature}
        />
      </MapContainer>

      {/* 🧭 LEGEND */}
      <div className="legend">
        <h4>Legend</h4>
        <div><span className="box legal"></span> Legal</div>
        <div><span className="box encroached"></span> Encroached</div>
        <div><span className="box unused"></span> Unused</div>
      </div>
    </>
  );
}