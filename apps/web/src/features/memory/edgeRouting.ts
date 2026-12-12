export type Point = { x: number; y: number };
export type Rect = Point & { width: number; height: number };

function intersects(a: Point, b: Point, r: Rect) {
  return a.x === b.x
    ? a.x > r.x &&
        a.x < r.x + r.width &&
        Math.max(a.y, b.y) > r.y &&
        Math.min(a.y, b.y) < r.y + r.height
    : a.y > r.y &&
        a.y < r.y + r.height &&
        Math.max(a.x, b.x) > r.x &&
        Math.min(a.x, b.x) < r.x + r.width;
}

// A small orthogonal visibility graph routes around all three tables, including
// self references. Endpoints stay on their rows; only the route is presentation.
export function routeLink(
  start: Point,
  end: Point,
  sourceSide: 'left' | 'right',
  targetSide: 'left' | 'right',
  obstacles: Rect[],
  lane = 0,
): Point[] {
  const margin = 16 + lane * 5;
  const boxes = obstacles.map((r) => ({
    x: r.x - margin,
    y: r.y - margin,
    width: r.width + margin * 2,
    height: r.height + margin * 2,
  }));
  const clearance = (p: Point, side: 'left' | 'right') => {
    const table = obstacles.find(
      (r) => p.x >= r.x && p.x <= r.x + r.width && p.y >= r.y && p.y <= r.y + r.height,
    );
    return {
      x:
        (table ? (side === 'right' ? table.x + table.width : table.x) : p.x) +
        (side === 'right' ? margin : -margin),
      y: p.y,
    };
  };
  const a = clearance(start, sourceSide);
  const b = clearance(end, targetSide);
  const xs = [...new Set([a.x, b.x, ...boxes.flatMap((r) => [r.x, r.x + r.width])])].sort(
    (x, y) => x - y,
  );
  const ys = [...new Set([a.y, b.y, ...boxes.flatMap((r) => [r.y, r.y + r.height])])].sort(
    (x, y) => x - y,
  );
  const points = xs
    .flatMap((x) => ys.map((y) => ({ x, y })))
    .filter(
      (p) =>
        !boxes.some((r) => p.x > r.x && p.x < r.x + r.width && p.y > r.y && p.y < r.y + r.height),
    );
  const from = points.findIndex((p) => p.x === a.x && p.y === a.y);
  const to = points.findIndex((p) => p.x === b.x && p.y === b.y);
  if (from < 0 || to < 0) return [start, a, { x: a.x, y: b.y }, b, end];
  const distances = points.map(() => Infinity);
  const previous = points.map(() => -1);
  const pending = new Set(points.map((_, i) => i));
  distances[from] = 0;
  while (pending.size) {
    let current = -1;
    for (const i of pending) if (current < 0 || distances[i]! < distances[current]!) current = i;
    if (current < 0 || distances[current] === Infinity || current === to) break;
    pending.delete(current);
    const p = points[current]!;
    for (const i of pending) {
      const q = points[i]!;
      if ((p.x !== q.x && p.y !== q.y) || boxes.some((r) => intersects(p, q, r))) continue;
      const distance = distances[current]! + Math.abs(p.x - q.x) + Math.abs(p.y - q.y) + 8;
      if (distance < distances[i]!) {
        distances[i] = distance;
        previous[i] = current;
      }
    }
  }
  if (distances[to] === Infinity) return [start, a, { x: a.x, y: b.y }, b, end];
  const path = [end];
  for (let i = to; i !== -1; i = previous[i]!) path.unshift(points[i]!);
  path.unshift(start);
  return path.filter((p, i) => !i || p.x !== path[i - 1]!.x || p.y !== path[i - 1]!.y);
}

export function roundedPath(points: Point[]) {
  if (!points.length) return '';
  let path = `M ${points[0]!.x} ${points[0]!.y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const a = points[i - 1]!,
      b = points[i]!,
      c = points[i + 1]!;
    const before = Math.hypot(b.x - a.x, b.y - a.y),
      after = Math.hypot(c.x - b.x, c.y - b.y);
    const radius = Math.min(28, before / 2, after / 2);
    if (!before || !after) continue;
    path += ` L ${b.x + ((a.x - b.x) * radius) / before} ${b.y + ((a.y - b.y) * radius) / before} Q ${b.x} ${b.y} ${b.x + ((c.x - b.x) * radius) / after} ${b.y + ((c.y - b.y) * radius) / after}`;
  }
  const last = points.at(-1)!;
  return `${path} L ${last.x} ${last.y}`;
}

// Match Stitch's horizontal cubic tangents in open space. Use the visibility
// route only when another table obstructs the curve. Insets are the port radius
// plus padding; they let a connector leave its own table through that port.
export function connectionPath(
  start: Point,
  end: Point,
  sourceSide: 'left' | 'right',
  targetSide: 'left' | 'right',
  obstacles: Rect[],
  lane = 0,
) {
  const distance = Math.max(36, Math.abs(end.x - start.x) * 0.45);
  let c1 = { x: start.x + (sourceSide === 'right' ? distance : -distance), y: start.y };
  let c2 = { x: end.x + (targetSide === 'right' ? distance : -distance), y: end.y };
  if (sourceSide === targetSide) {
    const outer =
      sourceSide === 'right'
        ? Math.max(start.x, end.x) + 58 + lane * 8
        : Math.min(start.x, end.x) - 58 - lane * 8;
    c1 = { x: outer, y: start.y };
    c2 = { x: outer, y: end.y };
  }
  const blocked = Array.from({ length: 63 }, (_, i) => {
    const t = (i + 1) / 64,
      u = 1 - t;
    return {
      x: u ** 3 * start.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t ** 3 * end.x,
      y: u ** 3 * start.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t ** 3 * end.y,
    };
  }).some((p) =>
    obstacles.some(
      (r) =>
        p.x > r.x + 18 && p.x < r.x + r.width - 18 && p.y > r.y + 1 && p.y < r.y + r.height - 1,
    ),
  );
  return blocked
    ? roundedPath(routeLink(start, end, sourceSide, targetSide, obstacles, lane))
    : `M ${start.x} ${start.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${end.x} ${end.y}`;
}
