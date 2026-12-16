import { haversineMetres, type LatLon } from "./geo";

/**
 * Road graph and Dijkstra's shortest-path algorithm.
 *
 * Nodes are road junctions, edges are road segments weighted by their length
 * in metres. All weights are non-negative, so Dijkstra's algorithm returns the
 * route with the shortest road distance. It does not consider traffic or speed.
 */

export interface RoadGraph {
  nodes: Record<string, LatLon>;
  /** Outgoing edges: node id -> list of [neighbour id, metres]. */
  adj: Record<string, [string, number][]>;
}

export interface ShortestPath {
  path: string[];
  distanceMetres: number;
}

/** Binary min-heap of [priority, value] pairs, used as Dijkstra's priority queue. */
export class MinHeap<T> {
  private items: [number, T][] = [];

  get size(): number {
    return this.items.length;
  }

  push(priority: number, value: T): void {
    const items = this.items;
    items.push([priority, value]);
    let i = items.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (items[parent][0] <= items[i][0]) break;
      [items[parent], items[i]] = [items[i], items[parent]];
      i = parent;
    }
  }

  pop(): [number, T] | undefined {
    const items = this.items;
    if (items.length === 0) return undefined;
    const top = items[0];
    const last = items.pop()!;
    if (items.length > 0) {
      items[0] = last;
      let i = 0;
      for (;;) {
        const left = 2 * i + 1;
        const right = left + 1;
        let smallest = i;
        if (left < items.length && items[left][0] < items[smallest][0]) smallest = left;
        if (right < items.length && items[right][0] < items[smallest][0]) smallest = right;
        if (smallest === i) break;
        [items[smallest], items[i]] = [items[i], items[smallest]];
        i = smallest;
      }
    }
    return top;
  }
}

/**
 * Dijkstra's algorithm from `source` to `target`.
 * Uses "lazy deletion": a node can be queued more than once, and stale queue
 * entries are skipped when popped. Stops as soon as the target is settled.
 * Returns null when the target cannot be reached.
 */
export function dijkstra(graph: RoadGraph, source: string, target: string): ShortestPath | null {
  if (!(source in graph.nodes) || !(target in graph.nodes)) return null;

  const dist = new Map<string, number>([[source, 0]]);
  const prev = new Map<string, string>();
  const settled = new Set<string>();
  const queue = new MinHeap<string>();
  queue.push(0, source);

  while (queue.size > 0) {
    const [d, node] = queue.pop()!;
    if (settled.has(node)) continue; // stale entry
    settled.add(node);
    if (node === target) break;

    for (const [next, metres] of graph.adj[node] ?? []) {
      if (settled.has(next)) continue;
      const candidate = d + metres;
      if (candidate < (dist.get(next) ?? Infinity)) {
        dist.set(next, candidate);
        prev.set(next, node);
        queue.push(candidate, next);
      }
    }
  }

  if (!settled.has(target)) return null;

  const path: string[] = [];
  for (let at: string | undefined = target; at !== undefined; at = prev.get(at)) path.push(at);
  path.reverse();
  return { path, distanceMetres: dist.get(target)! };
}

/** Nearest graph node to a point (linear scan; fast enough for this graph size). */
export function nearestNode(graph: RoadGraph, point: LatLon): { id: string; metres: number } | null {
  let best: { id: string; metres: number } | null = null;
  for (const [id, coords] of Object.entries(graph.nodes)) {
    const metres = haversineMetres(point, coords);
    if (!best || metres < best.metres) best = { id, metres };
  }
  return best;
}
