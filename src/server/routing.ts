import "server-only";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { dijkstra, nearestNode, type RoadGraph } from "@/lib/routing/dijkstra";
import { withinRoutingArea, type LatLon } from "@/lib/routing/geo";

let graph: RoadGraph | null | undefined;

/** Loads the prepared road graph once per server process. */
function loadGraph(): RoadGraph | null {
  if (graph !== undefined) return graph;
  const file = path.join(process.cwd(), "data", "road-graph.json");
  graph = existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as RoadGraph) : null;
  return graph;
}

/** How far (metres) a point may be from the nearest road before routing is refused. */
const MAX_SNAP_METRES = 1500;

export type RouteResult =
  | { ok: true; coordinates: LatLon[]; distanceKm: number }
  | { ok: false; message: string };

export function calculateRoute(from: LatLon, to: LatLon): RouteResult {
  const g = loadGraph();
  if (!g) return { ok: false, message: "Route calculation is not available: the road network has not been prepared." };
  if (!withinRoutingArea(from) || !withinRoutingArea(to)) {
    return { ok: false, message: "Routes are only available within the Kandy and Katugastota area." };
  }

  const start = nearestNode(g, from);
  const end = nearestNode(g, to);
  if (!start || !end || start.metres > MAX_SNAP_METRES || end.metres > MAX_SNAP_METRES) {
    return { ok: false, message: "No road was found near the chosen location." };
  }

  const result = dijkstra(g, start.id, end.id);
  if (!result) return { ok: false, message: "No road route was found between these points." };

  return {
    ok: true,
    coordinates: [from, ...result.path.map((id) => g.nodes[id]), to],
    distanceKm: Math.round(result.distanceMetres / 100) / 10,
  };
}
