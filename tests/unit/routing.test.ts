import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MinHeap, dijkstra, nearestNode, type RoadGraph } from "@/lib/routing/dijkstra";
import { haversineMetres, withinRoutingArea } from "@/lib/routing/geo";
import { buildGraph } from "../../scripts/build-road-graph";

/*
 * Test graph (metres):
 *   A --4-- B --1-- D
 *   |       |       |
 *   2       5       8
 *   |       |       |
 *   C --8-- E --3-- F      plus one-way edge C -> D (10), and isolated node Z.
 */
const graph: RoadGraph = {
  nodes: { A: [0, 0], B: [0, 1], C: [1, 0], D: [0, 2], E: [1, 1], F: [1, 2], Z: [5, 5] },
  adj: {
    A: [["B", 4], ["C", 2]],
    B: [["A", 4], ["D", 1], ["E", 5]],
    C: [["A", 2], ["E", 8], ["D", 10]],
    D: [["B", 1], ["F", 8]],
    E: [["B", 5], ["C", 8], ["F", 3]],
    F: [["D", 8], ["E", 3]],
    Z: [],
  },
};

describe("MinHeap", () => {
  it("pops values in priority order", () => {
    const heap = new MinHeap<string>();
    [5, 1, 4, 2, 3].forEach((p) => heap.push(p, `v${p}`));
    const out: string[] = [];
    while (heap.size) out.push(heap.pop()![1]);
    expect(out).toEqual(["v1", "v2", "v3", "v4", "v5"]);
  });
});

describe("dijkstra", () => {
  it("finds the shortest path and its distance", () => {
    expect(dijkstra(graph, "A", "F")).toEqual({ path: ["A", "B", "E", "F"], distanceMetres: 12 });
    expect(dijkstra(graph, "C", "D")).toEqual({ path: ["C", "A", "B", "D"], distanceMetres: 7 });
  });

  it("returns a zero-length path from a node to itself", () => {
    expect(dijkstra(graph, "A", "A")).toEqual({ path: ["A"], distanceMetres: 0 });
  });

  it("respects one-way roads", () => {
    // C -> D exists (10) but D -> C does not, so D to C must go round via B and A.
    expect(dijkstra(graph, "D", "C")).toEqual({ path: ["D", "B", "A", "C"], distanceMetres: 7 });
  });

  it("returns null when the target is unreachable or unknown", () => {
    expect(dijkstra(graph, "A", "Z")).toBeNull();
    expect(dijkstra(graph, "A", "missing")).toBeNull();
  });
});

describe("geography", () => {
  it("measures Kandy to Katugastota at about 4-5 km in a straight line", () => {
    const km = haversineMetres([7.2906, 80.6337], [7.3305, 80.6235]) / 1000;
    expect(km).toBeGreaterThan(4);
    expect(km).toBeLessThan(5);
  });

  it("knows the supported routing area", () => {
    expect(withinRoutingArea([7.2906, 80.6337])).toBe(true);
    expect(withinRoutingArea([6.9271, 79.8612])).toBe(false); // Colombo
  });

  it("snaps a point to the nearest graph node", () => {
    expect(nearestNode(graph, [0.1, 1.9])?.id).toBe("D");
  });
});

describe("road graph builder", () => {
  it("joins way segments at junctions and honours oneway tags", () => {
    const g = buildGraph([
      { type: "node", id: 1, lat: 7.3, lon: 80.6 },
      { type: "node", id: 2, lat: 7.3, lon: 80.601 },
      { type: "node", id: 3, lat: 7.3, lon: 80.602 },
      { type: "node", id: 4, lat: 7.301, lon: 80.601 },
      { type: "way", id: 10, nodes: [1, 2, 3], tags: { highway: "residential" } },
      { type: "way", id: 11, nodes: [2, 4], tags: { highway: "residential", oneway: "yes" } },
    ]);
    expect(Object.keys(g.nodes).sort()).toEqual(["1", "2", "3", "4"]);
    expect(g.adj["2"].map(([to]) => to).sort()).toEqual(["1", "3", "4"]);
    expect(g.adj["4"]).toEqual([]); // one-way: no edge back from 4 to 2
  });

  it("produced a connected graph covering the demo clinics", () => {
    const real = JSON.parse(readFileSync("data/road-graph.json", "utf8")) as RoadGraph;
    const kandy = nearestNode(real, [7.2906, 80.6337])!;
    const katugastota = nearestNode(real, [7.3305, 80.6235])!;
    expect(kandy.metres).toBeLessThan(500);
    expect(katugastota.metres).toBeLessThan(500);
    const route = dijkstra(real, kandy.id, katugastota.id);
    expect(route).not.toBeNull();
    // A road route can never be shorter than the straight line.
    expect(route!.distanceMetres).toBeGreaterThan(haversineMetres([7.2906, 80.6337], [7.3305, 80.6235]) - 1000);
  });
});
