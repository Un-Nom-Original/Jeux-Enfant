import type { GuideStroke, Point } from './types';

const DEG_TO_RAD = Math.PI / 180;

function round2(n: number): number {
  return Number(n.toFixed(2));
}

function rotatePoint(p: Point, rad: number): Point {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return { x: p.x * c - p.y * s, y: p.x * s + p.y * c };
}

/**
 * Échantillonne une courbe quadratique en points (pratique pour fermer des zones ombrées courbes).
 */
export function sampleQuadPoints(
  x1: number,
  y1: number,
  cx: number,
  cy: number,
  x2: number,
  y2: number,
  steps = 10,
): Point[] {
  const out: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const inv = 1 - t;
    out.push({
      x: round2(inv * inv * x1 + 2 * inv * t * cx + t * t * x2),
      y: round2(inv * inv * y1 + 2 * inv * t * cy + t * t * y2),
    });
  }
  return out;
}

/**
 * Échantillonne une courbe cubique en points (pour bâtir des polygones d'ombre organiques).
 */
export function sampleCubicPoints(
  x1: number,
  y1: number,
  cx1: number,
  cy1: number,
  cx2: number,
  cy2: number,
  x2: number,
  y2: number,
  steps = 12,
): Point[] {
  const out: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const inv = 1 - t;
    const inv2 = inv * inv;
    const t2 = t * t;
    out.push({
      x: round2(
        inv2 * inv * x1 + 3 * inv2 * t * cx1 + 3 * inv * t2 * cx2 + t2 * t * x2,
      ),
      y: round2(
        inv2 * inv * y1 + 3 * inv2 * t * cy1 + 3 * inv * t2 * cy2 + t2 * t * y2,
      ),
    });
  }
  return out;
}

/**
 * Génère des hachures parallèles strictement confinées à l'intérieur d'un polygone.
 */
export function hatchPolygon(
  points: Point[],
  spacing: number,
  angleDeg: number,
  opts?: { color?: string; width?: number; opacity?: number },
): GuideStroke[] {
  if (points.length < 3) return [];
  const step = Math.max(0.8, spacing);
  const rad = angleDeg * DEG_TO_RAD;
  const rotated = points.map((p) => rotatePoint(p, -rad));

  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of rotated) {
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }

  const lines: GuideStroke[] = [];
  const startY = minY + step * 0.5;
  for (let y = startY; y <= maxY - step * 0.15; y += step) {
    const xs: number[] = [];
    for (let i = 0; i < rotated.length; i++) {
      const a = rotated[i];
      const b = rotated[(i + 1) % rotated.length];
      if ((a.y <= y && b.y > y) || (b.y <= y && a.y > y)) {
        const t = (y - a.y) / (b.y - a.y);
        xs.push(a.x + t * (b.x - a.x));
      }
    }
    xs.sort((u, v) => u - v);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const x1 = xs[k];
      const x2 = xs[k + 1];
      if (x2 - x1 < 1.2) continue;
      const p1 = rotatePoint({ x: x1, y }, rad);
      const p2 = rotatePoint({ x: x2, y }, rad);
      lines.push({
        kind: 'line',
        x1: round2(p1.x),
        y1: round2(p1.y),
        x2: round2(p2.x),
        y2: round2(p2.y),
        style: 'shading',
        color: opts?.color ?? '#334155',
        width: opts?.width ?? 0.52,
        opacity: opts?.opacity ?? 0.58,
      });
    }
  }
  return lines;
}

/**
 * Génère des hachures croisées (2 passes) à l'intérieur d'un polygone pour les ombres profondes.
 */
export function crossHatchPolygon(
  points: Point[],
  spacing: number,
  angle1Deg: number,
  angle2Deg: number,
  opts?: { color?: string; width?: number; opacity?: number },
): GuideStroke[] {
  return [
    ...hatchPolygon(points, spacing, angle1Deg, opts),
    ...hatchPolygon(points, spacing * 1.1, angle2Deg, {
      ...opts,
      opacity: (opts?.opacity ?? 0.55) * 0.85,
    }),
  ];
}

/**
 * Génère des hachures parallèles à l'intérieur d'une ellipse.
 */
export function hatchEllipse(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  spacing: number,
  angleDeg: number,
  opts?: { rotation?: number; color?: string; width?: number; opacity?: number },
): GuideStroke[] {
  const rot = (opts?.rotation ?? 0) * DEG_TO_RAD;
  const cosR = Math.cos(rot);
  const sinR = Math.sin(rot);
  const verts: Point[] = [];
  const count = 32;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const lx = Math.cos(a) * rx;
    const ly = Math.sin(a) * ry;
    verts.push({
      x: cx + lx * cosR - ly * sinR,
      y: cy + lx * sinR + ly * cosR,
    });
  }
  return hatchPolygon(verts, spacing, angleDeg, {
    color: opts?.color,
    width: opts?.width,
    opacity: opts?.opacity,
  });
}

/**
 * Zone d'ombre remplie (sans contour apparent en rendu final) accompagnée en option de hachures ou hachures croisées.
 */
export function shadedRegion(
  points: Point[],
  opts?: {
    fill?: string;
    fillOpacity?: number;
    hatchSpacing?: number;
    hatchAngle?: number;
    crossAngle?: number;
    hatchColor?: string;
    hatchWidth?: number;
    hatchOpacity?: number;
  },
): GuideStroke[] {
  if (points.length < 3) return [];
  const fillStroke: GuideStroke = {
    kind: 'polyline',
    points,
    closed: true,
    style: 'shading',
    fill: opts?.fill ?? '#334155',
    fillOpacity: opts?.fillOpacity ?? 0.2,
    strokeNone: true,
    opacity: 1,
  };
  const out: GuideStroke[] = [fillStroke];
  if (opts?.hatchSpacing !== undefined) {
    const angle = opts.hatchAngle ?? 42;
    const hatchOpts = {
      color: opts.hatchColor ?? '#334155',
      width: opts.hatchWidth ?? 0.5,
      opacity: opts.hatchOpacity ?? 0.55,
    };
    if (opts.crossAngle !== undefined) {
      out.push(...crossHatchPolygon(points, opts.hatchSpacing, angle, opts.crossAngle, hatchOpts));
    } else {
      out.push(...hatchPolygon(points, opts.hatchSpacing, angle, hatchOpts));
    }
  }
  return out;
}

/**
 * Série d'arcs courbes concentriques pour ombrer des volumes ronds ou cylindriques (casques, tours, boules).
 */
export function contourShadingArcs(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  startDeg: number,
  endDeg: number,
  count: number,
  shrinkStep: number,
  opts?: { color?: string; width?: number; opacity?: number; fadeOuter?: boolean },
): GuideStroke[] {
  const out: GuideStroke[] = [];
  const baseOpacity = opts?.opacity ?? 0.48;
  for (let i = 0; i < count; i++) {
    const nextRx = rx - i * shrinkStep;
    const nextRy = ry - i * shrinkStep * (ry / Math.max(1, rx));
    if (nextRx <= 1.2 || nextRy <= 1.2) break;
    const factor = opts?.fadeOuter ? 1 - (i / Math.max(1, count)) * 0.45 : 1;
    out.push({
      kind: 'arc',
      cx,
      cy,
      rx: round2(nextRx),
      ry: round2(nextRy),
      startDeg,
      endDeg,
      style: 'shading',
      color: opts?.color ?? '#334155',
      width: opts?.width ?? 0.72,
      opacity: round2(baseOpacity * factor),
    });
  }
  return out;
}
