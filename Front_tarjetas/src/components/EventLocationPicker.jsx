import { useEffect } from "react";
import {
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { Icon } from "leaflet";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const DEFAULT_CENTER = [17.0731845, -96.7265889];
const DEFAULT_ZOOM = 13;
const SELECTED_ZOOM = 17;

const eventMarkerIcon = new Icon({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41],
});

function normalizeMapPosition(latitude, longitude) {
  if (
    typeof latitude !== "number" ||
    Number.isNaN(latitude) ||
    typeof longitude !== "number" ||
    Number.isNaN(longitude)
  ) {
    return null;
  }

  return [latitude, longitude];
}

function MapViewportController({ position }) {
  const map = useMap();

  useEffect(() => {
    if (!position) {
      return;
    }

    map.setView(position, Math.max(map.getZoom(), SELECTED_ZOOM), {
      animate: true,
    });
  }, [map, position]);

  return null;
}

function LocationSelectionLayer({ onSelect, position }) {
  useMapEvents({
    click(event) {
      onSelect({
        latitud: event.latlng.lat,
        longitud: event.latlng.lng,
      });
    },
  });

  if (!position) {
    return null;
  }

  return (
    <Marker
      draggable
      eventHandlers={{
        dragend(event) {
          const markerPosition = event.target.getLatLng();

          onSelect({
            latitud: markerPosition.lat,
            longitud: markerPosition.lng,
          });
        },
      }}
      icon={eventMarkerIcon}
      position={position}
    />
  );
}

export function EventLocationPicker({
  latitud,
  longitud,
  onSelectLocation,
}) {
  const selectedPosition = normalizeMapPosition(latitud, longitud);

  return (
    <div className="location-picker">
      <div className="location-picker__map">
        <MapContainer
          center={selectedPosition ?? DEFAULT_CENTER}
          className="location-picker__map-canvas"
          scrollWheelZoom
          zoom={selectedPosition ? SELECTED_ZOOM : DEFAULT_ZOOM}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapViewportController position={selectedPosition} />
          <LocationSelectionLayer
            onSelect={onSelectLocation}
            position={selectedPosition}
          />
        </MapContainer>
      </div>

      <div className="location-picker__aside">
        <p className="form-help">
          Haz click en el mapa para fijar el punto del evento o arrastra el
          marcador para ajustarlo con mas precision.
        </p>
        <p className="form-help">
          La direccion se resolvera automaticamente y aun asi podras editar los
          campos manualmente.
        </p>
      </div>
    </div>
  );
}
