/**
 * Renders the prepared road graph as a static SVG for the home page.
 *
 *   npx tsx scripts/build-valley-roads.ts
 *
 * Reads data/road-graph.json and writes public/valley-roads.svg.
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { RoadGraph } from "../src/lib/routing/dijkstra";
import { VALLEY_HEIGHT, VALLEY_WIDTH, inValley, project } from "../src/lib/valley-map";

const root = path.join(__dirname, "..");
const graph = JSON.parse(readFileSync(path.join(root, "data/road-graph.json"), "utf8")) as RoadGraph;

// Each road once, whichever direction it was stored in.
const seen = new Set<string>();
const segments: string[] = [];
for (const [from, edges] of Object.entries(graph.adj)) {
  for (const [to] of edges) {
    const key = from < to ? `${from}-${to}` : `${to}-${from}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const a = graph.nodes[from];
    const b = graph.nodes[to];
    if (!inValley(a) && !inValley(b)) continue;
    const [x1, y1] = project(a);
    const [x2, y2] = project(b);
    segments.push(`M${x1} ${y1}L${x2} ${y2}`);
  }
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VALLEY_WIDTH} ${VALLEY_HEIGHT}" preserveAspectRatio="xMidYMid slice"><path d="${segments.join("")}" fill="none" stroke="#a9d8d3" stroke-opacity="0.32" stroke-width="1.6" stroke-linecap="round"/></svg>\n`;
writeFileSync(path.join(root, "public/valley-roads.svg"), svg);
console.log(`Wrote ${segments.length} road segments (${Math.round(svg.length / 1024)} KB).`);
