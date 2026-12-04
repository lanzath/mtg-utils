/**
 * Builds real 3D dice out of DOM elements.
 *
 * Each face of a convex polyhedron becomes a flat element placed in space with
 * a `matrix3d`. Because the solids are convex and every face is opaque with
 * `backface-visibility: hidden`, the browser only ever paints the faces turned
 * towards the camera — which is exactly what a depth buffer would do, without
 * needing WebGL.
 */

export type Vec3 = readonly [number, number, number];

export type SolidId = 'd4' | 'd6' | 'd8' | 'd10' | 'd12' | 'd20';

export interface CompiledFace {
  /** Size in pixels of the box that holds the face polygon. */
  width: number;
  height: number;
  /** Polygon outline in that box's pixel coordinates. */
  points: string;
  /** Where the number sits, in percent of the box. */
  labelX: number;
  labelY: number;
  transform: string;
  /** Outward unit normal, in CSS axes (y points down, z towards the viewer). */
  normal: Vec3;
}

export interface CompiledSolid {
  faces: CompiledFace[];
  /** Number printed on each face, opposite faces summing to `faces.length + 1`. */
  labels: number[];
}

const PHI = (1 + Math.sqrt(5)) / 2;

function sub(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function times(a: Vec3, k: number): Vec3 {
  return [a[0] * k, a[1] * k, a[2] * k];
}

function unit(a: Vec3): Vec3 {
  return times(a, 1 / Math.hypot(a[0], a[1], a[2]));
}

/** Every sign combination of the non-zero components. */
function signed(point: Vec3): Vec3[] {
  let out: Vec3[] = [[0, 0, 0]];
  for (let axis = 0; axis < 3; axis += 1) {
    const value = point[axis];
    const options = value === 0 ? [0] : [value, -value];
    out = out.flatMap((base) =>
      options.map((option): Vec3 => {
        const next: [number, number, number] = [base[0], base[1], base[2]];
        next[axis] = option;
        return next;
      }),
    );
  }
  return out;
}

/** The three cyclic rotations of a coordinate triple. */
function cyclic(point: Vec3): Vec3[] {
  return [
    point,
    [point[2], point[0], point[1]],
    [point[1], point[2], point[0]],
  ];
}

function spread(point: Vec3): Vec3[] {
  return cyclic(point).flatMap(signed);
}

const TETRA: Vec3[] = [
  [1, 1, 1],
  [1, -1, -1],
  [-1, 1, -1],
  [-1, -1, 1],
];
const CUBE: Vec3[] = signed([1, 1, 1]);
const OCTA: Vec3[] = spread([1, 0, 0]);
const ICOSA: Vec3[] = spread([0, 1, PHI]);
const DODECA: Vec3[] = [...CUBE, ...spread([0, 1 / PHI, PHI])];

/** Pentagonal trapezohedron: the ten-kite shape of a real d10. */
function trapezohedron(): Vec3[] {
  // Face planarity forces this apex height for rings sitting at z = ±ring.
  const ring = 0.1056;
  const apex = (ring * (1 + Math.cos(Math.PI / 5))) / (1 - Math.cos(Math.PI / 5));

  const vertices: Vec3[] = [
    [0, 0, apex],
    [0, 0, -apex],
  ];
  for (let i = 0; i < 5; i += 1) {
    const a = (i * 2 * Math.PI) / 5;
    vertices.push([Math.cos(a), Math.sin(a), ring]);
  }
  for (let i = 0; i < 5; i += 1) {
    const a = (i * 2 * Math.PI) / 5 + Math.PI / 5;
    vertices.push([Math.cos(a), Math.sin(a), -ring]);
  }

  return vertices;
}

const SHAPES: Record<SolidId, () => Vec3[]> = {
  d4: () => TETRA,
  d6: () => CUBE,
  d8: () => OCTA,
  d10: trapezohedron,
  d12: () => DODECA,
  d20: () => ICOSA,
};

const PLANE_EPSILON = 1e-6;

/**
 * Faces of the convex hull, found by testing every plane through three
 * vertices and keeping those with all remaining vertices on one side. The
 * vertex count is tiny, so the brute force costs nothing and it beats
 * hand-written face tables, which are easy to get subtly wrong.
 */
function hullFaces(vertices: Vec3[]): number[][] {
  const faces: number[][] = [];
  const seen = new Set<string>();
  const total = vertices.length;

  for (let i = 0; i < total; i += 1) {
    for (let j = i + 1; j < total; j += 1) {
      for (let k = j + 1; k < total; k += 1) {
        const raw = cross(
          sub(vertices[j], vertices[i]),
          sub(vertices[k], vertices[i]),
        );
        if (Math.hypot(raw[0], raw[1], raw[2]) < PLANE_EPSILON) continue;

        let normal = unit(raw);
        let offset = dot(vertices[i], normal);
        if (offset < 0) {
          normal = times(normal, -1);
          offset = -offset;
        }
        if (offset < PLANE_EPSILON) continue;

        const onPlane: number[] = [];
        let outside = false;
        for (let m = 0; m < total && !outside; m += 1) {
          const gap = dot(vertices[m], normal) - offset;
          if (gap > PLANE_EPSILON) outside = true;
          else if (gap > -PLANE_EPSILON) onPlane.push(m);
        }
        if (outside) continue;

        const key = onPlane.join(',');
        if (seen.has(key)) continue;
        seen.add(key);
        faces.push(onPlane);
      }
    }
  }

  return faces;
}

function compileFace(corners: Vec3[], radius: number): CompiledFace {
  const centre = times(
    corners.reduce<Vec3>(
      (sum, corner) => [sum[0] + corner[0], sum[1] + corner[1], sum[2] + corner[2]],
      [0, 0, 0],
    ),
    1 / corners.length,
  );

  let normal = unit(cross(sub(corners[1], corners[0]), sub(corners[2], corners[0])));
  if (dot(normal, centre) < 0) normal = times(normal, -1);

  // Foot of the perpendicular from the solid's centre onto the face plane.
  const origin = times(normal, dot(corners[0], normal));
  const axisX = unit(sub(corners[0], origin));
  const axisY = cross(normal, axisX); // keeps [axisX, axisY, normal] a rotation

  const flat = corners.map((corner) => {
    const offset = sub(corner, origin);
    return [dot(offset, axisX), dot(offset, axisY)] as const;
  });

  const middle = flat.reduce(
    (sum, point) => [sum[0] + point[0] / flat.length, sum[1] + point[1] / flat.length],
    [0, 0],
  );
  const ordered = [...flat].sort(
    (a, b) =>
      Math.atan2(a[1] - middle[1], a[0] - middle[0]) -
      Math.atan2(b[1] - middle[1], b[0] - middle[0]),
  );

  const xs = ordered.map((point) => point[0]);
  const ys = ordered.map((point) => point[1]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  const width = (maxX - minX) * radius;
  const height = (maxY - minY) * radius;
  const boxX = (minX + maxX) / 2;
  const boxY = (minY + maxY) / 2;

  const offset: Vec3 = [
    origin[0] + axisX[0] * boxX + axisY[0] * boxY,
    origin[1] + axisX[1] * boxX + axisY[1] * boxY,
    origin[2] + axisX[2] * boxX + axisY[2] * boxY,
  ];

  const matrix = [
    ...axisX,
    0,
    ...axisY,
    0,
    ...normal,
    0,
    offset[0] * radius,
    offset[1] * radius,
    offset[2] * radius,
    1,
  ];

  return {
    width,
    height,
    points: ordered
      .map(
        (point) =>
          `${((point[0] - minX) * radius).toFixed(2)},${((point[1] - minY) * radius).toFixed(2)}`,
      )
      .join(' '),
    labelX: ((middle[0] - minX) / (maxX - minX)) * 100,
    labelY: ((middle[1] - minY) / (maxY - minY)) * 100,
    transform: `matrix3d(${matrix.map((value) => value.toFixed(5)).join(',')})`,
    normal,
  };
}

/** Opposite faces sum to one more than the face count, like a real die. */
function numberFaces(faces: CompiledFace[]): number[] {
  const total = faces.length;
  const labels = new Array<number>(total).fill(0);
  let low = 1;

  faces.forEach((face, index) => {
    if (labels[index] !== 0) return;
    labels[index] = low;

    const opposite = faces.findIndex(
      (other, otherIndex) =>
        otherIndex !== index && dot(other.normal, face.normal) < -0.999,
    );
    // A tetrahedron has no opposite faces, so it just counts upwards.
    if (opposite !== -1) labels[opposite] = total + 1 - low;

    low += 1;
  });

  return labels;
}

const cache = new Map<string, CompiledSolid>();

export function compileSolid(id: SolidId, radius: number): CompiledSolid {
  const key = `${id}:${radius}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const raw = SHAPES[id]();
  // Scaled as a whole (not per vertex) so non-spherical shapes like the d10
  // keep their proportions, and mirrored once in y because CSS measures y
  // downwards — every later calculation then stays in screen axes.
  const longest = Math.max(...raw.map((v) => Math.hypot(v[0], v[1], v[2])));
  const vertices = raw.map(
    (v): Vec3 => [v[0] / longest, -v[1] / longest, v[2] / longest],
  );

  const faces = hullFaces(vertices).map((face) =>
    compileFace(
      face.map((index) => vertices[index]),
      radius,
    ),
  );

  const solid: CompiledSolid = { faces, labels: numberFaces(faces) };
  cache.set(key, solid);
  return solid;
}

/**
 * Angles that turn a face towards the camera, for a transform written as
 * `rotateX(rx) rotateY(ry)`.
 */
export function faceOrientation(normal: Vec3): { rx: number; ry: number } {
  const [x, y, z] = normal;
  const ry = Math.atan2(-x, z);
  const rx = Math.atan2(y, Math.hypot(x, z));
  return { rx: (rx * 180) / Math.PI, ry: (ry * 180) / Math.PI };
}

/** Smallest angle that matches `target` modulo a turn and advances by `atLeast`. */
export function spinTo(from: number, target: number, atLeast: number): number {
  return target + Math.ceil((from + atLeast - target) / 360) * 360;
}
