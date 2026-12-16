"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect } from "react";
import { CircleMarker, MapContainer, Marker, Polyline, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";

// Leaflet's default marker images do not resolve under bundlers, so they are served from public/leaflet.
const markerIcon = L.icon({
  iconUrl: "/leaflet/marker-icon.png",
  iconRetinaUrl: "/leaflet/marker-icon-2x.png",
  shadowUrl: "/leaflet/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

export interface MapClinic {
  id: string;
  name: string;
  slug: string;
  addressLine: string;
  latitude: number;
  longitude: number;
}

const KANDY_CENTRE: [number, number] = [7.2906, 80.6337];

function ClickToSetStart({ onPick }: { onPick?: (point: [number, number]) => void }) {
  useMapEvents({
    click(e) {
      onPick?.([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
}

function FitRoute({ route }: { route: [number, number][] | null }) {
  const map = useMap();
  useEffect(() => {
    if (route && route.length > 1) map.fitBounds(L.latLngBounds(route), { padding: [30, 30] });
  }, [map, route]);
  return null;
}

export default function ClinicMap({
  clinics,
  start,
  route,
  selectedClinicId,
  onPickStart,
  onSelectClinic,
  height = 480,
}: {
  clinics: MapClinic[];
  start?: [number, number] | null;
  route?: [number, number][] | null;
  selectedClinicId?: string | null;
  onPickStart?: (point: [number, number]) => void;
  onSelectClinic?: (clinicId: string) => void;
  height?: number;
}) {
  const centre: [number, number] =
    clinics.length === 1 ? [clinics[0].latitude, clinics[0].longitude] : KANDY_CENTRE;

  return (
    <MapContainer center={centre} zoom={13} scrollWheelZoom style={{ height, width: "100%" }} className="rounded-xl">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ClickToSetStart onPick={onPickStart} />
      <FitRoute route={route ?? null} />

      {clinics.map((c) => (
        <Marker
          key={c.id}
          position={[c.latitude, c.longitude]}
          icon={markerIcon}
          opacity={selectedClinicId && selectedClinicId !== c.id ? 0.6 : 1}
          eventHandlers={{ click: () => onSelectClinic?.(c.id) }}
        >
          <Popup>
            <strong>{c.name}</strong>
            <br />
            {c.addressLine}
            <br />
            <a href={`/clinics/${c.slug}`}>View clinic</a>
          </Popup>
        </Marker>
      ))}

      {start && (
        <CircleMarker center={start} radius={8} pathOptions={{ color: "#176B65", fillColor: "#7CB69A", fillOpacity: 0.9 }}>
          <Popup>Starting point</Popup>
        </CircleMarker>
      )}
      {route && route.length > 1 && <Polyline positions={route} pathOptions={{ color: "#176B65", weight: 5, opacity: 0.85 }} />}
    </MapContainer>
  );
}
