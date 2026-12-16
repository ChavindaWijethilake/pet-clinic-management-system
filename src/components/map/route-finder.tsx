"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { LocateFixed, Route } from "lucide-react";
import { Alert, Button, Select } from "@/components/ui";
import type { MapClinic } from "./clinic-map";

// Leaflet needs the browser `window`, so the map is only rendered on the client.
const ClinicMap = dynamic(() => import("./clinic-map"), {
  ssr: false,
  loading: () => (
    <div role="status" className="grid h-[480px] place-items-center rounded-xl border border-line bg-surface text-sm text-muted">
      Loading map…
    </div>
  ),
});

export function RouteFinder({ clinics, initialClinicId }: { clinics: MapClinic[]; initialClinicId?: string }) {
  const [start, setStart] = useState<[number, number] | null>(null);
  const [clinicId, setClinicId] = useState(initialClinicId ?? clinics[0]?.id ?? "");
  const [route, setRoute] = useState<[number, number][] | null>(null);
  const [distanceKm, setDistanceKm] = useState<number | null>(null);
  const [message, setMessage] = useState<{ tone: "info" | "danger"; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  function resetRoute() {
    setRoute(null);
    setDistanceKm(null);
  }

  function useMyLocation() {
    if (!navigator.geolocation) {
      setMessage({ tone: "danger", text: "Your browser cannot share its location. Click on the map instead." });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setStart([pos.coords.latitude, pos.coords.longitude]);
        resetRoute();
        setMessage(null);
      },
      () => setMessage({ tone: "danger", text: "Location permission was not given. Click on the map to choose a starting point." }),
      { timeout: 10_000 },
    );
  }

  async function findRoute() {
    if (!start || !clinicId) return;
    setLoading(true);
    setMessage(null);
    try {
      const response = await fetch("/api/routes/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ from: { lat: start[0], lon: start[1] }, clinicId }),
      });
      const body = await response.json();
      if (!response.ok || !body.success) {
        resetRoute();
        setMessage({ tone: "danger", text: body.message ?? "The route could not be calculated." });
      } else {
        setRoute(body.data.coordinates);
        setDistanceKm(body.data.distanceKm);
      }
    } catch {
      setMessage({ tone: "danger", text: "The route could not be calculated. Please try again." });
    } finally {
      setLoading(false);
    }
  }

  if (clinics.length === 0) {
    return <Alert>No clinics have a map location yet.</Alert>;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-64">
          <label htmlFor="route-clinic" className="mb-1 block text-sm font-medium">
            Clinic
          </label>
          <Select
            id="route-clinic"
            value={clinicId}
            onChange={(e) => {
              setClinicId(e.target.value);
              resetRoute();
            }}
          >
            {clinics.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>
        <Button type="button" variant="outline" onClick={useMyLocation}>
          <LocateFixed aria-hidden="true" />
          Use my location
        </Button>
        <Button type="button" onClick={findRoute} disabled={!start || !clinicId || loading}>
          <Route aria-hidden="true" />
          {loading ? "Calculating…" : "Show shortest road route"}
        </Button>
      </div>

      <p className="text-sm text-muted">
        {start ? "Starting point set. Click elsewhere on the map to move it." : "Click on the map to choose your starting point, or use your location."}
      </p>

      {message && <Alert tone={message.tone}>{message.text}</Alert>}
      {distanceKm !== null && (
        <Alert tone="success">
          Shortest road distance: <strong>{distanceKm.toFixed(1)} km</strong>. This is based on OpenStreetMap road data
          and does not consider traffic or travel time.
        </Alert>
      )}

      <ClinicMap
        clinics={clinics}
        start={start}
        route={route}
        selectedClinicId={clinicId}
        onPickStart={(p) => {
          setStart(p);
          resetRoute();
          setMessage(null);
        }}
        onSelectClinic={(id) => {
          setClinicId(id);
          resetRoute();
        }}
      />
      <p className="text-xs text-muted">
        Map data © OpenStreetMap contributors (ODbL). Routes cover the Kandy and Katugastota area only.
      </p>
    </div>
  );
}
