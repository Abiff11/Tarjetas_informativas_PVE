import { useEffect } from "react";
import { LatLngBounds } from "leaflet";
import {
  Circle,
  CircleMarker,
  MapContainer,
  TileLayer,
  Tooltip,
  useMap,
} from "react-leaflet";

const DEFAULT_CENTER = [17.0731845, -96.7265889];
const DEFAULT_ZOOM = 12;

function resolveIncidentColor(variant) {
  switch (variant) {
    case "fatal":
      return "#b91c1c";
    case "injury":
      return "#ea580c";
    case "multi":
      return "#2563eb";
    default:
      return "#0f766e";
  }
}

function resolveHotspotColor(weight) {
  if (weight >= 18) {
    return "#991b1b";
  }

  if (weight >= 10) {
    return "#dc2626";
  }

  if (weight >= 6) {
    return "#f97316";
  }

  return "#f59e0b";
}

function MapViewportController({ incidents, hotspots }) {
  const map = useMap();

  useEffect(() => {
    const points = [
      ...hotspots.map((hotspot) => [hotspot.latitud, hotspot.longitud]),
      ...incidents.map((incident) => [incident.latitud, incident.longitud]),
    ];

    if (points.length === 0) {
      map.setView(DEFAULT_CENTER, DEFAULT_ZOOM);
      return;
    }

    if (points.length === 1) {
      map.setView(points[0], 14, { animate: true });
      return;
    }

    map.fitBounds(new LatLngBounds(points), {
      animate: true,
      padding: [24, 24],
    });
  }, [hotspots, incidents, map]);

  return null;
}

export function IncidentHeatMap({
  incidents,
  hotspots,
  onSelectIncident,
  selectedIncidentId,
}) {
  if (incidents.length === 0) {
    return (
      <div className="executive-map executive-map--empty">
        <p>No hay incidentes con coordenadas para mostrar en el mapa.</p>
        <span>
          El calor visual aparecera conforme las tarjetas registren latitud y
          longitud.
        </span>
      </div>
    );
  }

  return (
    <div className="executive-map">
      <MapContainer
        center={DEFAULT_CENTER}
        className="executive-map__canvas"
        scrollWheelZoom
        zoom={DEFAULT_ZOOM}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapViewportController hotspots={hotspots} incidents={incidents} />

        {hotspots.map((hotspot) => (
          <Circle
            center={[hotspot.latitud, hotspot.longitud]}
            color={resolveHotspotColor(hotspot.weight)}
            fillColor={resolveHotspotColor(hotspot.weight)}
            fillOpacity={0.2}
            key={hotspot.id}
            opacity={0.28}
            radius={hotspot.radius}
            stroke
            weight={1}
          >
            <Tooltip direction="top" sticky>
              <strong>{hotspot.incidentCount} incidentes</strong>
              <br />
              {hotspot.dominantType}
            </Tooltip>
          </Circle>
        ))}

        {incidents.map((incident) => (
          <CircleMarker
            center={[incident.latitud, incident.longitud]}
            color="#ffffff"
            eventHandlers={{
              click: () => onSelectIncident?.(incident.id),
            }}
            fillColor={resolveIncidentColor(incident.variant)}
            fillOpacity={0.95}
            key={incident.id}
            radius={selectedIncidentId === incident.id ? 9 : 6}
            stroke
            weight={selectedIncidentId === incident.id ? 3 : 2}
          >
            <Tooltip direction="top" offset={[0, -6]}>
              <strong>{incident.nomenclatura}</strong>
              <br />
              {incident.tipoAccidenteLabel}
              <br />
              {incident.sectorLabel}
            </Tooltip>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
