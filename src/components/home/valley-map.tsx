import { calculateRoute } from "@/server/routing";
import { VALLEY_HEIGHT, VALLEY_WIDTH, inValley, pathData, project } from "@/lib/valley-map";

interface MapClinic {
  name: string;
  city: string;
  latitude: number | null;
  longitude: number | null;
}

/** An example starting point in Kandy town, north of the lake. */
const HOME: [number, number] = [7.305, 80.64];

const pct = (value: number, total: number) => `${((value / total) * 100).toFixed(2)}%`;

/**
 * The home page illustration: the real road network of the valley, with the
 * shortest road route from a home to a participating clinic, calculated by the
 * same routing code the clinic map uses.
 */
export function ValleyMap({ clinics, destinationCity = "Katugastota" }: { clinics: MapClinic[]; destinationCity?: string }) {
  const placed = clinics
    .filter((c): c is MapClinic & { latitude: number; longitude: number } => c.latitude !== null && c.longitude !== null)
    .filter((c) => inValley([c.latitude, c.longitude]));
  const destination = placed.find((c) => c.city === destinationCity) ?? placed[0];
  const route = destination ? calculateRoute(HOME, [destination.latitude, destination.longitude]) : null;
  const routePath = route?.ok ? pathData(route.coordinates) : null;
  const [homeX, homeY] = project(HOME);

  return (
    <div
      className="relative mx-auto aspect-[944/1000] w-full max-w-[34rem] overflow-hidden rounded-[2rem] bg-[#0b3634] ring-1 ring-white/10"
      role="img"
      aria-label={
        route?.ok && destination
          ? `Map of the Kandy area showing the ${route.distanceKm} km shortest road route from a home to ${destination.name}.`
          : "Map of the Kandy area with participating clinics."
      }
    >
      <svg viewBox={`0 0 ${VALLEY_WIDTH} ${VALLEY_HEIGHT}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
        <image href="/valley-roads.svg" width={VALLEY_WIDTH} height={VALLEY_HEIGHT} className="valley-roads" />

        {routePath && (
          <>
            <path d={routePath} pathLength={1} fill="none" stroke="#7cb69a" strokeOpacity="0.28" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" className="valley-route" />
            <path d={routePath} pathLength={1} fill="none" stroke="#bfe3d0" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" className="valley-route" />
            <circle r="11" fill="#fff" stroke="#176b65" strokeWidth="4" className="valley-traveller">
              <animateMotion dur="1.8s" begin="0.8s" fill="freeze" path={routePath} keySplines="0.6 0.05 0.3 1" keyTimes="0;1" calcMode="spline" />
            </circle>
          </>
        )}

        <g className="valley-pin" style={{ animationDelay: "0.4s" }}>
          <circle cx={homeX} cy={homeY} r="13" fill="#fff" />
          <circle cx={homeX} cy={homeY} r="6" fill="#0e4340" />
          <text x={homeX + 22} y={homeY + 8} fill="#fff" fontSize="26" fontWeight="600">
            Home
          </text>
        </g>

        {placed.map((c, i) => {
          const [x, y] = project([c.latitude, c.longitude]);
          const isDestination = c === destination;
          return (
            <g key={c.name}>
              {isDestination && <circle cx={x} cy={y - 26} r="22" fill="none" stroke="#bfe3d0" strokeWidth="3" className="valley-ring" />}
              <g
                className={`valley-pin ${isDestination ? "valley-pin-destination" : ""}`}
                style={isDestination ? undefined : { animationDelay: `${0.5 + i * 0.15}s` }}
              >
                <path
                  d={`M${x} ${y}c-4-9-17-17-17-29a17 17 0 0 1 34 0c0 12-13 20-17 29Z`}
                  fill={isDestination ? "#fff" : "#7cb69a"}
                />
                <circle cx={x} cy={y - 29} r="6.5" fill={isDestination ? "#176b65" : "#0e4340"} />
                <text x={x + 24} y={y - 20} fill="#fff" fillOpacity={isDestination ? 1 : 0.8} fontSize="26" fontWeight="600">
                  {c.city}
                </text>
              </g>
            </g>
          );
        })}
      </svg>

      {route?.ok && destination && (
        <>
          <div
            className="valley-card absolute bottom-[9%] right-[5%] max-w-[46%] rounded-2xl bg-white/95 px-4 py-3 text-ink shadow-lg"
            style={{ animationDelay: "2.6s" }}
          >
            <p className="font-display text-2xl font-semibold leading-none text-brand-800">{route.distanceKm} km</p>
            <p className="mt-1 text-xs text-muted">Shortest road distance to {destination.name}</p>
          </div>

          <div
            className="valley-card absolute w-[48%] rounded-2xl bg-white p-4 text-ink shadow-xl"
            style={{
              animationDelay: "3.1s",
              left: "5%",
              top: pct(Math.min(project([destination.latitude, destination.longitude])[1] + 120, VALLEY_HEIGHT * 0.55), VALLEY_HEIGHT),
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="font-display text-base font-semibold">Max&apos;s health record</p>
              <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-medium text-brand-700">Shared</span>
            </div>
            <p className="mt-1 text-xs text-muted">The owner let {destination.city} see visits from other clinics.</p>
            <ul className="mt-3 space-y-1.5 text-xs">
              <li className="flex justify-between gap-2">
                <span>Annual check-up</span>
                <span className="text-muted">Kandy</span>
              </li>
              <li className="flex justify-between gap-2">
                <span>Rabies booster due</span>
                <span className="font-medium text-warning">4 Jan</span>
              </li>
            </ul>
          </div>
        </>
      )}

      <p className="absolute bottom-3 right-4 text-[10px] text-white/55">Example with demo data. Roads © OpenStreetMap</p>
    </div>
  );
}
