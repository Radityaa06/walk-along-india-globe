import * as THREE from "three";
import earcut from "earcut";
import type { IndiaGeoFeature } from "@/types/india";

export const EARTH_RADIUS = 2.0;

// Geographic center of India for hero camera targeting
export const INDIA_CENTER = {
  lat: 21.7,
  lon: 79.0,
};

/**
 * Converts geographic (lat, lon) in degrees to a 3D point on a sphere
 * matching Three.js SphereGeometry UV orientation exactly.
 */
export function latLonToVector3(
  lat: number,
  lon: number,
  radius: number = EARTH_RADIUS,
  target: THREE.Vector3 = new THREE.Vector3()
): THREE.Vector3 {
  const latRad = THREE.MathUtils.degToRad(lat);
  const lonRad = THREE.MathUtils.degToRad(lon);
  const cosLat = Math.cos(latRad);

  target.set(
    radius * cosLat * Math.cos(lonRad),
    radius * Math.sin(latRad),
    -radius * cosLat * Math.sin(lonRad)
  );
  return target;
}

/**
 * Inverse of latLonToVector3: maps a 3D point back to [lat, lon] in degrees.
 */
export function vector3ToLatLon(vec: THREE.Vector3): { lat: number; lon: number } {
  const normalized = vec.clone().normalize();
  const lat = THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(normalized.y, -1, 1)));
  const lon = THREE.MathUtils.radToDeg(Math.atan2(-normalized.z, normalized.x));
  return { lat, lon };
}

type LonLat = [number, number];

function subdivideTrianglesOnSphere(
  coords2D: number[],
  indices: number[],
  maxEdgeDeg: number,
  maxDepth: number
): LonLat[] {
  const outVerts: LonLat[] = [];

  const emitSubdivided = (a: LonLat, b: LonLat, c: LonLat, depth: number) => {
    const dab = Math.hypot(a[0] - b[0], a[1] - b[1]);
    const dbc = Math.hypot(b[0] - c[0], b[1] - c[1]);
    const dca = Math.hypot(c[0] - a[0], c[1] - a[1]);
    const maxEdge = Math.max(dab, dbc, dca);

    if (depth >= maxDepth || maxEdge <= maxEdgeDeg) {
      outVerts.push(a, b, c);
      return;
    }

    const ab: LonLat = [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5];
    const bc: LonLat = [(b[0] + c[0]) * 0.5, (b[1] + c[1]) * 0.5];
    const ca: LonLat = [(c[0] + a[0]) * 0.5, (c[1] + a[1]) * 0.5];

    emitSubdivided(a, ab, ca, depth + 1);
    emitSubdivided(ab, b, bc, depth + 1);
    emitSubdivided(ca, bc, c, depth + 1);
    emitSubdivided(ab, bc, ca, depth + 1);
  };

  for (let i = 0; i < indices.length; i += 3) {
    const i0 = indices[i] * 2;
    const i1 = indices[i + 1] * 2;
    const i2 = indices[i + 2] * 2;
    const a: LonLat = [coords2D[i0], coords2D[i0 + 1]];
    const b: LonLat = [coords2D[i1], coords2D[i1 + 1]];
    const c: LonLat = [coords2D[i2], coords2D[i2 + 1]];
    emitSubdivided(a, b, c, 0);
  }

  return outVerts;
}

export interface BuiltRegionGeometry {
  fillGeometry: THREE.BufferGeometry;
  borderGeometry: THREE.BufferGeometry;
  borderHaloGeometry: THREE.BufferGeometry;
  angularSpanDeg: number;
  largestPolyArea: number;
  largestPolyWidthDeg: number;
  largestPolyHeightDeg: number;
}

function appendSphericalRibbonRing(
  ring: number[][],
  radius: number,
  halfWidth: number,
  positionsOut: number[]
) {
  if (ring.length < 2) return;

  // Subdivide ring segments so curves follow Earth's sphere cleanly
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < ring.length - 1; i++) {
    const [lon1, lat1] = ring[i];
    const [lon2, lat2] = ring[i + 1];
    const segLen = Math.hypot(lon2 - lon1, lat2 - lat1);
    const steps = Math.max(1, Math.ceil(segLen / 0.75));
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      pts.push(
        latLonToVector3(lat1 + (lat2 - lat1) * t, lon1 + (lon2 - lon1) * t, radius)
      );
    }
  }

  const nPts = pts.length;
  if (nPts < 2) return;

  const isClosed =
    ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1];

  const leftVerts: THREE.Vector3[] = new Array(nPts);
  const rightVerts: THREE.Vector3[] = new Array(nPts);

  const dirPrev = new THREE.Vector3();
  const dirNext = new THREE.Vector3();
  const avgDir = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const side = new THREE.Vector3();

  for (let i = 0; i < nPts; i++) {
    const curr = pts[i];
    const prev = i > 0 ? pts[i - 1] : isClosed ? pts[nPts - 1] : curr;
    const next = i < nPts - 1 ? pts[i + 1] : isClosed ? pts[0] : curr;

    dirPrev.subVectors(curr, prev);
    if (dirPrev.lengthSq() > 1e-12) dirPrev.normalize();
    dirNext.subVectors(next, curr);
    if (dirNext.lengthSq() > 1e-12) dirNext.normalize();

    avgDir.addVectors(dirPrev, dirNext);
    if (avgDir.lengthSq() < 1e-12) {
      avgDir.copy(dirNext.lengthSq() > 0 ? dirNext : dirPrev);
    }
    avgDir.normalize();

    normal.copy(curr).normalize();
    side.crossVectors(avgDir, normal).normalize();

    // Gentle miter scaling at corners, clamped to avoid spikes
    let miterScale = 1.0;
    if (dirPrev.lengthSq() > 0 && dirNext.lengthSq() > 0) {
      const dot = THREE.MathUtils.clamp(dirPrev.dot(dirNext), -0.9, 1.0);
      miterScale = Math.min(1.6, 1.0 / Math.max(0.55, Math.sqrt((1 + dot) * 0.5)));
    }

    const offset = halfWidth * miterScale;
    leftVerts[i] = curr.clone().addScaledVector(side, offset);
    rightVerts[i] = curr.clone().addScaledVector(side, -offset);
  }

  const segCount = isClosed ? nPts : nPts - 1;
  for (let i = 0; i < segCount; i++) {
    const j = (i + 1) % nPts;
    const l0 = leftVerts[i];
    const r0 = rightVerts[i];
    const l1 = leftVerts[j];
    const r1 = rightVerts[j];

    positionsOut.push(
      l0.x, l0.y, l0.z,
      r0.x, r0.y, r0.z,
      l1.x, l1.y, l1.z,
      r0.x, r0.y, r0.z,
      r1.x, r1.y, r1.z,
      l1.x, l1.y, l1.z
    );
  }
}

/**
 * Builds curved 3D spherical fill + two-pass ribbon outline geometries for an Indian state/UT.
 * Subdivides large triangles & border segments so meshes hug Earth's curvature without chord clipping.
 */
export function buildSphericalRegionGeometry(
  feature: IndiaGeoFeature,
  fillRadius: number,
  borderRadius: number
): BuiltRegionGeometry {
  const polygons =
    feature.geometry.type === "Polygon"
      ? [feature.geometry.coordinates]
      : feature.geometry.coordinates;

  const fillPositions: number[] = [];
  const fillNormals: number[] = [];
  const borderPositions: number[] = [];
  const borderHaloPositions: number[] = [];

  let minLon = Infinity;
  let maxLon = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;
  let largestPolyArea = 0;
  let largestPolyWidthDeg = 1;
  let largestPolyHeightDeg = 1;

  const norm = new THREE.Vector3();

  for (const rings of polygons) {
    if (!rings.length || rings[0].length < 3) continue;

    // Track largest individual polygon bbox area (handles multi-island/exclave UTs cleanly)
    let pMinLon = Infinity;
    let pMaxLon = -Infinity;
    let pMinLat = Infinity;
    let pMaxLat = -Infinity;

    // 1. Track bounds & build crisp curved 3D ribbon outlines + dark contrast halo
    for (const ring of rings) {
      for (let i = 0; i < ring.length; i++) {
        const [lon1, lat1] = ring[i];
        if (lon1 < minLon) minLon = lon1;
        if (lon1 > maxLon) maxLon = lon1;
        if (lat1 < minLat) minLat = lat1;
        if (lat1 > maxLat) maxLat = lat1;
        if (lon1 < pMinLon) pMinLon = lon1;
        if (lon1 > pMaxLon) pMaxLon = lon1;
        if (lat1 < pMinLat) pMinLat = lat1;
        if (lat1 > pMaxLat) pMaxLat = lat1;
      }
      appendSphericalRibbonRing(ring, borderRadius - 0.0008, 0.005, borderHaloPositions);
      appendSphericalRibbonRing(ring, borderRadius, 0.0027, borderPositions);
    }

    const polyW = Math.max(0, pMaxLon - pMinLon);
    const polyH = Math.max(0, pMaxLat - pMinLat);
    const polyArea = polyW * polyH;
    if (polyArea > largestPolyArea) {
      largestPolyArea = polyArea;
      largestPolyWidthDeg = polyW;
      largestPolyHeightDeg = polyH;
    }

    // 2. Earcut polygon triangulation + spherical subdivision
    const flatCoords: number[] = [];
    const holeIndices: number[] = [];

    rings.forEach((ring, ringIdx) => {
      if (ringIdx > 0) {
        holeIndices.push(flatCoords.length / 2);
      }
      // Exclude duplicate closing vertex if present
      const len =
        ring.length > 1 &&
        ring[0][0] === ring[ring.length - 1][0] &&
        ring[0][1] === ring[ring.length - 1][1]
          ? ring.length - 1
          : ring.length;

      for (let i = 0; i < len; i++) {
        flatCoords.push(ring[i][0], ring[i][1]);
      }
    });

    const triIndices = earcut(flatCoords, holeIndices.length ? holeIndices : undefined, 2);
    const subdivided = subdivideTrianglesOnSphere(flatCoords, triIndices, 1.4, 3);

    for (let i = 0; i < subdivided.length; i += 3) {
      // Ensure outward winding relative to sphere normal
      const p0 = latLonToVector3(subdivided[i][1], subdivided[i][0], fillRadius, new THREE.Vector3());
      const p1 = latLonToVector3(
        subdivided[i + 1][1],
        subdivided[i + 1][0],
        fillRadius,
        new THREE.Vector3()
      );
      const p2 = latLonToVector3(
        subdivided[i + 2][1],
        subdivided[i + 2][0],
        fillRadius,
        new THREE.Vector3()
      );

      const e1 = p1.clone().sub(p0);
      const e2 = p2.clone().sub(p0);
      const faceNormal = e1.cross(e2);
      const outward = p0.clone().normalize();

      const ordered = faceNormal.dot(outward) >= 0 ? [p0, p1, p2] : [p0, p2, p1];

      for (const v of ordered) {
        fillPositions.push(v.x, v.y, v.z);
        norm.copy(v).normalize();
        fillNormals.push(norm.x, norm.y, norm.z);
      }
    }
  }

  const fillGeometry = new THREE.BufferGeometry();
  fillGeometry.setAttribute("position", new THREE.Float32BufferAttribute(fillPositions, 3));
  fillGeometry.setAttribute("normal", new THREE.Float32BufferAttribute(fillNormals, 3));
  fillGeometry.computeBoundingSphere();

  const borderGeometry = new THREE.BufferGeometry();
  borderGeometry.setAttribute("position", new THREE.Float32BufferAttribute(borderPositions, 3));
  borderGeometry.computeBoundingSphere();

  const borderHaloGeometry = new THREE.BufferGeometry();
  borderHaloGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(borderHaloPositions, 3)
  );
  borderHaloGeometry.computeBoundingSphere();

  const angularSpanDeg = Math.max(maxLon - minLon, maxLat - minLat);

  return {
    fillGeometry,
    borderGeometry,
    borderHaloGeometry,
    angularSpanDeg,
    largestPolyArea,
    largestPolyWidthDeg,
    largestPolyHeightDeg,
  };
}
