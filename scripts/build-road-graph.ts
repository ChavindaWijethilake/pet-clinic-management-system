/**
 * Builds the road graph used for clinic route calculation.
 *
 *   npx tsx scripts/build-road-graph.ts            # download from Overpass, then build
 *   npx tsx scripts/build-road-graph.ts --offline  # rebuild from the saved download
 *
 * Road data © OpenStreetMap contributors, available under the Open Database
 * Licence (ODbL). The raw download is kept in data/osm/ with its date.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { ROUTING_BOUNDS, haversineMetres, type LatLon } from "../src/lib/routing/geo";
import type { RoadGraph } from "../src/lib/routing/dijkstra";

const RAW_FILE = "data/osm/kandy-roads.json";
const GRAPH_FILE = "data/road-graph.json";
const OVERPASS_URL = "https://overpass-api.de/api/interpreter";

const HIGHWAYS =
  "motorway|motorway_link|trunk|trunk_link|primary|primary_link|secondary|secondary_link|tertiary|tertiary_link|unclassified|residential|living_street|service";

interface OsmNode {
  type: "node";
  id: number;
  lat: number;
  lon: number;
}
interface OsmWay {
  type: "way";
  id: number;
  nodes: number[];
  tags?: Record<string, string>;
}
type OsmElement = OsmNode | OsmWay;

async function download(): Promise<void> {
  const b = ROUTING_BOUNDS;
  const query = `[out:json][timeout:120];
way["highway"~"^(${HIGHWAYS})$"](${b.south},${b.west},${b.north},${b.east});
(._;>;);
out body;`;
  console.log("Downloading roads from Overpass…");
  const response = await fetch(OVERPASS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": "pet-clinic-route-graph-builder" },
    body: new URLSearchParams({ data: query }),
  });
  if (!response.ok) throw new Error(`Overpass returned ${response.status}`);
  const json = (await response.json()) as { elements: OsmElement[] };
  mkdirSync("data/osm", { recursive: true });
  writeFileSync(
    RAW_FILE,
    JSON.stringify({ downloadedAt: new Date().toISOString(), bounds: b, licence: "ODbL, © OpenStreetMap contributors", elements: json.elements }),
  );
  console.log(`Saved ${json.elements.length} elements to ${RAW_FILE}`);
}

/** Direction of travel allowed on a way: both ways, forward only, or reverse only. */
function direction(tags: Record<string, string> = {}): "both" | "forward" | "reverse" {
  const oneway = tags.oneway;
  if (oneway === "-1") return "reverse";
  if (oneway === "yes" || oneway === "true" || oneway === "1") return "forward";
  if (tags.junction === "roundabout" || tags.highway === "motorway") return oneway === "no" ? "both" : "forward";
  return "both";
}

export function buildGraph(elements: OsmElement[]): RoadGraph {
  const coords = new Map<number, LatLon>();
  const ways: OsmWay[] = [];
  for (const el of elements) {
    if (el.type === "node") coords.set(el.id, [el.lat, el.lon]);
    else if (el.type === "way" && el.nodes.length > 1) ways.push(el);
  }

  // Junctions: nodes used by more than one way, plus the ends of every way.
  const useCount = new Map<number, number>();
  for (const way of ways) for (const id of way.nodes) useCount.set(id, (useCount.get(id) ?? 0) + 1);
  const isJunction = (way: OsmWay, index: number) =>
    index === 0 || index === way.nodes.length - 1 || (useCount.get(way.nodes[index]) ?? 0) > 1;

  const adj = new Map<string, Map<string, number>>();
  const addEdge = (from: number, to: number, metres: number) => {
    const a = String(from);
    const edges = adj.get(a) ?? new Map<string, number>();
    const existing = edges.get(String(to));
    if (existing === undefined || metres < existing) edges.set(String(to), metres);
    adj.set(a, edges);
    if (!adj.has(String(to))) adj.set(String(to), new Map());
  };

  for (const way of ways) {
    const dir = direction(way.tags);
    let start = way.nodes[0];
    let metres = 0;
    for (let i = 1; i < way.nodes.length; i++) {
      const a = coords.get(way.nodes[i - 1]);
      const b = coords.get(way.nodes[i]);
      if (!a || !b) {
        start = way.nodes[i];
        metres = 0;
        continue;
      }
      metres += haversineMetres(a, b);
      if (isJunction(way, i)) {
        const end = way.nodes[i];
        if (dir !== "reverse") addEdge(start, end, metres);
        if (dir !== "forward") addEdge(end, start, metres);
        start = end;
        metres = 0;
      }
    }
  }

  // Keep the largest connected component (treating edges as undirected).
  const undirected = new Map<string, Set<string>>();
  for (const [from, edges] of adj) {
    for (const to of edges.keys()) {
      if (!undirected.has(from)) undirected.set(from, new Set());
      if (!undirected.has(to)) undirected.set(to, new Set());
      undirected.get(from)!.add(to);
      undirected.get(to)!.add(from);
    }
  }
  const seen = new Set<string>();
  let largest: string[] = [];
  for (const startId of undirected.keys()) {
    if (seen.has(startId)) continue;
    const component: string[] = [];
    const stack = [startId];
    seen.add(startId);
    while (stack.length) {
      const id = stack.pop()!;
      component.push(id);
      for (const n of undirected.get(id) ?? []) {
        if (!seen.has(n)) {
          seen.add(n);
          stack.push(n);
        }
      }
    }
    if (component.length > largest.length) largest = component;
  }
  const keep = new Set(largest);

  const graph: RoadGraph = { nodes: {}, adj: {} };
  for (const id of keep) {
    const c = coords.get(Number(id))!;
    graph.nodes[id] = [Number(c[0].toFixed(6)), Number(c[1].toFixed(6))];
    graph.adj[id] = [...(adj.get(id) ?? new Map())]
      .filter(([to]) => keep.has(to))
      .map(([to, m]) => [to, Math.round(m * 10) / 10] as [string, number]);
  }
  return graph;
}

async function main() {
  if (!process.argv.includes("--offline") || !existsSync(RAW_FILE)) await download();
  const raw = JSON.parse(readFileSync(RAW_FILE, "utf8")) as { downloadedAt: string; elements: OsmElement[] };
  const graph = buildGraph(raw.elements);
  const edgeCount = Object.values(graph.adj).reduce((n, e) => n + e.length, 0);
  writeFileSync(GRAPH_FILE, JSON.stringify({ source: `OpenStreetMap (ODbL), downloaded ${raw.downloadedAt}`, ...graph }));
  console.log(`Graph: ${Object.keys(graph.nodes).length} nodes, ${edgeCount} directed edges -> ${GRAPH_FILE}`);
}

if (process.argv[1]?.endsWith("build-road-graph.ts")) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
