import { MapContainer, TileLayer, GeoJSON } from "react-leaflet";
import { useEffect, useState } from "react";
import MapView from "./components/MapView";

function App() {
  const [plots, setPlots] = useState(null);

  useEffect(() => {
    fetch("/data/csidc_allotment_plots.geojson")
      .then((res) => res.json())
      .then((data) => setPlots(data));
  }, []);

  const stylePlot = (feature) => {
    const status = feature.properties.status_expected;
    return {
      color:
        status === "LEGAL"
          ? "green"
          : status === "ENCROACHED"
          ? "red"
          : "gray",
      weight: 2,
      fillOpacity: 0.5
    };
  };

  return (
    <MapContainer
      center={[21.3025, 81.637]}
      zoom={17}
      style={{ height: "100vh", width: "100vw" }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {plots && <GeoJSON data={plots} style={stylePlot} />}
      <MapView />
    </MapContainer>
   
  );
}

export default App;
