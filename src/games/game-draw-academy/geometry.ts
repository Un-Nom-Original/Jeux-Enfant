import type {
  FeedbackReport,
  GuideStroke,
  Point,
  SkillDrillId,
  StrokeStyle,
  UserStroke,
} from './types';

const DEG_TO_RAD = Math.PI / 180;

export function getStrokeVisualDefaults(style: StrokeStyle): {
  color: string;
  width: number;
  opacity: number;
  dash?: string;
} {
  switch (style) {
    case 'construction':
      return { color: '#38bdf8', width: 0.7, opacity: 0.72, dash: '2.2 1.8' };
    case 'outline':
      return { color: '#1e293b', width: 1.35, opacity: 0.95 };
    case 'detail':
      return { color: '#0f172a', width: 1.0, opacity: 0.95 };
    case 'shading':
      return { color: '#64748b', width: 1.8, opacity: 0.35 };
    case 'color':
      return { color: '#f97316', width: 1.4, opacity: 0.85 };
  }
}

export function sampleGuideStroke(stroke: GuideStroke, stepDist = 2.2): Point[] {
  const pts: Point[] = [];
  if (stroke.kind === 'line') {
    const dx = stroke.x2 - stroke.x1;
    const dy = stroke.y2 - stroke.y1;
    const len = Math.hypot(dx, dy);
    const steps = Math.max(2, Math.ceil(len / stepDist));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      pts.push({ x: stroke.x1 + dx * t, y: stroke.y1 + dy * t });
    }
    return pts;
  }

  if (stroke.kind === 'polyline') {
    const src = stroke.points;
    if (src.length === 0) return pts;
    const count = stroke.closed ? src.length : src.length - 1;
    for (let seg = 0; seg < count; seg++) {
      const a = src[seg];
      const b = src[(seg + 1) % src.length];
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      const steps = Math.max(1, Math.ceil(len / stepDist));
      for (let i = 0; i <= steps; i++) {
        if (seg > 0 && i === 0) continue;
        const t = i / steps;
        pts.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
      }
    }
    return pts;
  }

  if (stroke.kind === 'circle') {
    const circumference = 2 * Math.PI * stroke.r;
    const steps = Math.max(18, Math.ceil(circumference / stepDist));
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2 - Math.PI / 2;
      pts.push({
        x: stroke.cx + Math.cos(a) * stroke.r,
        y: stroke.cy + Math.sin(a) * stroke.r,
      });
    }
    return pts;
  }

  if (stroke.kind === 'ellipse') {
    const rot = (stroke.rotation ?? 0) * DEG_TO_RAD;
    const cosR = Math.cos(rot);
    const sinR = Math.sin(rot);
    const approxPerim = Math.PI * (3 * (stroke.rx + stroke.ry) - Math.sqrt((3 * stroke.rx + stroke.ry) * (stroke.rx + 3 * stroke.ry)));
    const steps = Math.max(20, Math.ceil(approxPerim / stepDist));
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2 - Math.PI / 2;
      const lx = Math.cos(a) * stroke.rx;
      const ly = Math.sin(a) * stroke.ry;
      pts.push({
        x: stroke.cx + lx * cosR - ly * sinR,
        y: stroke.cy + lx * sinR + ly * cosR,
      });
    }
    return pts;
  }

  if (stroke.kind === 'arc') {
    const ry = stroke.ry ?? stroke.rx;
    const spanDeg = stroke.endDeg - stroke.startDeg;
    const avgR = (stroke.rx + ry) * 0.5;
    const arcLen = Math.abs(spanDeg * DEG_TO_RAD) * avgR;
    const steps = Math.max(8, Math.ceil(arcLen / stepDist));
    for (let i = 0; i <= steps; i++) {
      const deg = stroke.startDeg + (spanDeg * i) / steps;
      const rad = deg * DEG_TO_RAD;
      pts.push({
        x: stroke.cx + Math.cos(rad) * stroke.rx,
        y: stroke.cy + Math.sin(rad) * ry,
      });
    }
    return pts;
  }

  // quadratic
  const approxLen =
    Math.hypot(stroke.cx - stroke.x1, stroke.cy - stroke.y1) +
    Math.hypot(stroke.x2 - stroke.cx, stroke.y2 - stroke.cy);
  const steps = Math.max(10, Math.ceil(approxLen / stepDist));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const inv = 1 - t;
    pts.push({
      x: inv * inv * stroke.x1 + 2 * inv * t * stroke.cx + t * t * stroke.x2,
      y: inv * inv * stroke.y1 + 2 * inv * t * stroke.cy + t * t * stroke.y2,
    });
  }
  return pts;
}

export function strokeToSvgPath(stroke: GuideStroke): string {
  const pts = sampleGuideStroke(stroke, stroke.kind === 'line' ? 50 : 2.6);
  if (pts.length === 0) return '';
  const fmt = (n: number) => Number(n.toFixed(2));
  const parts = [`M ${fmt(pts[0].x)} ${fmt(pts[0].y)}`];
  for (let i = 1; i < pts.length; i++) {
    parts.push(`L ${fmt(pts[i].x)} ${fmt(pts[i].y)}`);
  }
  if (stroke.kind === 'circle' || stroke.kind === 'ellipse' || (stroke.kind === 'polyline' && stroke.closed)) {
    parts.push('Z');
  }
  return parts.join(' ');
}

export function computeStrokePathLength(stroke: GuideStroke): number {
  const pts = sampleGuideStroke(stroke, 2.5);
  let len = 0;
  for (let i = 1; i < pts.length; i++) {
    len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  }
  return Math.max(1, len);
}

function sampleUserStrokes(strokes: UserStroke[]): Point[] {
  const pts: Point[] = [];
  for (const s of strokes) {
    if (s.tool === 'eraser') continue;
    const addList = (list: Point[]) => {
      for (let i = 0; i < list.length; i++) {
        pts.push(list[i]);
        if (i > 0) {
          const prev = list[i - 1];
          const curr = list[i];
          const dist = Math.hypot(curr.x - prev.x, curr.y - prev.y);
          if (dist > 2.5) {
            const extra = Math.min(12, Math.floor(dist / 2.2));
            for (let k = 1; k < extra; k++) {
              const t = k / extra;
              pts.push({
                x: prev.x + (curr.x - prev.x) * t,
                y: prev.y + (curr.y - prev.y) * t,
              });
            }
          }
        }
      }
    };
    addList(s.points);
    if (s.mirrored) {
      addList(s.points.map((p) => ({ x: 100 - p.x, y: p.y })));
    }
  }
  return pts;
}

function boundingBox(pts: Point[]): { minX: number; maxX: number; minY: number; maxY: number; cx: number; cy: number; w: number; h: number } {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of pts) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  const w = Math.max(1, maxX - minX);
  const h = Math.max(1, maxY - minY);
  return { minX, maxX, minY, maxY, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2, w, h };
}

function minDistanceToSet(p: Point, set: Point[]): number {
  let bestSq = Infinity;
  for (let i = 0; i < set.length; i++) {
    const dx = p.x - set[i].x;
    const dy = p.y - set[i].y;
    const dSq = dx * dx + dy * dy;
    if (dSq < bestSq) bestSq = dSq;
  }
  return Math.sqrt(bestSq);
}

/**
 * Analyseur hors-ligne bienveillant façon "AI Feedback" de Simply Draw.
 * Évalue la complétude, la précision et les proportions du dessin de l'enfant.
 */
export function evaluateDrawing(
  userStrokes: UserStroke[],
  targetStrokes: GuideStroke[],
  options?: { isYoungerGrade?: boolean; hasShading?: boolean },
): FeedbackReport {
  const userPts = sampleUserStrokes(userStrokes);
  const nonConstructionTargets = targetStrokes.filter((s) => s.style !== 'construction');
  const effectiveTargets = nonConstructionTargets.length > 0 ? nonConstructionTargets : targetStrokes;
  const targetPts = effectiveTargets.flatMap((s) => sampleGuideStroke(s, 3.0));

  if (userPts.length < 8 || targetPts.length === 0) {
    return {
      stars: 1,
      score: 25,
      headline: 'Un bon début ! Continue encore un peu ✏️',
      strengths: ['Tu as osé lancer ton premier trait !'],
      tip: 'Essaie de suivre toutes les étapes du modèle pour compléter ton dessin.',
      metrics: { coverage: 15, precision: 35, proportions: 30 },
    };
  }

  // Tolérance plus douce pour les enfants de 1re année
  const tolerance = options?.isYoungerGrade ? 9.5 : 7.5;

  // Sous-échantillonnage léger pour rester ultra-rapide (<10 ms)
  const strideUser = Math.max(1, Math.floor(userPts.length / 450));
  const sampledUser = userPts.filter((_, idx) => idx % strideUser === 0);
  const strideTarget = Math.max(1, Math.floor(targetPts.length / 350));
  const sampledTarget = targetPts.filter((_, idx) => idx % strideTarget === 0);

  let coveredCount = 0;
  for (const tp of sampledTarget) {
    if (minDistanceToSet(tp, sampledUser) <= tolerance) {
      coveredCount++;
    }
  }
  const rawCoverage = (coveredCount / sampledTarget.length) * 100;

  let preciseCount = 0;
  for (const up of sampledUser) {
    if (minDistanceToSet(up, sampledTarget) <= tolerance * 1.45) {
      preciseCount++;
    }
  }
  const rawPrecision = (preciseCount / sampledUser.length) * 100;

  const uBox = boundingBox(sampledUser);
  const tBox = boundingBox(sampledTarget);
  const uRatio = uBox.w / uBox.h;
  const tRatio = tBox.w / tBox.h;
  const ratioDiff = Math.abs(Math.log(uRatio / tRatio));
  const centerDist = Math.hypot(uBox.cx - tBox.cx, uBox.cy - tBox.cy);
  const sizeRatio = Math.min(uBox.w / tBox.w, tBox.w / uBox.w);
  const rawProportions = Math.max(
    10,
    Math.min(100, 100 - ratioDiff * 42 - centerDist * 0.9 - (1 - sizeRatio) * 35),
  );

  const coverage = Math.round(Math.min(100, rawCoverage * 1.12));
  const precision = Math.round(Math.min(100, rawPrecision * 1.08));
  const proportions = Math.round(Math.min(100, rawProportions));

  const usedShaderOrColor = userStrokes.some(
    (s) => s.tool === 'shader' || s.tool === 'brush' || (s.color !== '#1e293b' && s.color !== '#0f172a'),
  );
  const bonus = options?.hasShading && usedShaderOrColor ? 5 : 0;

  const score = Math.min(
    100,
    Math.round(coverage * 0.48 + precision * 0.3 + proportions * 0.22 + bonus),
  );

  const stars: 1 | 2 | 3 = score >= 76 ? 3 : score >= 52 ? 2 : 1;

  const strengths: string[] = [];
  if (coverage >= 72) strengths.push('Dessin très complet : toutes les parties principales sont là !');
  if (precision >= 70) strengths.push('Trait assuré et fidèle aux courbes du modèle.');
  if (proportions >= 72) strengths.push('Superbes proportions et très bon centrage sur la feuille.');
  if (usedShaderOrColor) strengths.push('Belle touche personnelle avec les ombres ou les couleurs !');
  if (strengths.length === 0) {
    strengths.push('Bravo pour ta créativité et ton effort sur ce dessin !');
  }

  let tip = 'Tu maîtrises super bien ce dessin ! Essaie maintenant de le refaire avec le guide plus transparent.';
  if (coverage < 65) {
    tip = 'Astuce : vérifie qu’il ne manque pas de petits détails (yeux, contours ou ombres) en regardant le modèle.';
  } else if (proportions < 65) {
    tip = 'Astuce : commence toujours par les grandes formes guides (cercles/ovales) pour équilibrer la taille et le centrage.';
  } else if (precision < 65) {
    tip = 'Astuce : prends ton temps sur les courbes en traçant des traits légers et fluides.';
  } else if (options?.hasShading && !usedShaderOrColor) {
    tip = 'Astuce : essaie l’outil Estompe/Ombrage pour ajouter du relief et donner encore plus de vie à ton dessin !';
  }

  const headline =
    stars === 3
      ? 'Magnifique chef-d’œuvre ! 🌟'
      : stars === 2
        ? 'Très beau dessin, tu progresses vite ! 🎨'
        : 'Super essai ! Continue à t’entraîner ✏️';

  return {
    stars,
    score,
    headline,
    strengths: strengths.slice(0, 3),
    tip,
    metrics: { coverage, precision, proportions },
  };
}

export function getDrillTargetStrokes(drillId: SkillDrillId): GuideStroke[] {
  switch (drillId) {
    case 'lines':
      return [
        { kind: 'line', x1: 15, y1: 22, x2: 85, y2: 22, style: 'construction' },
        { kind: 'line', x1: 15, y1: 42, x2: 85, y2: 42, style: 'construction' },
        { kind: 'line', x1: 15, y1: 62, x2: 85, y2: 62, style: 'construction' },
        { kind: 'line', x1: 20, y1: 82, x2: 80, y2: 74, style: 'construction' },
      ];
    case 'circles':
      return [
        { kind: 'circle', cx: 30, cy: 32, r: 16, style: 'construction' },
        { kind: 'circle', cx: 70, cy: 32, r: 16, style: 'construction' },
        { kind: 'circle', cx: 50, cy: 68, r: 20, style: 'construction' },
      ];
    case 'shading':
      return [
        { kind: 'polyline', points: [{ x: 14, y: 34 }, { x: 86, y: 34 }, { x: 86, y: 66 }, { x: 14, y: 66 }], closed: true, style: 'outline' },
        { kind: 'line', x1: 38, y1: 34, x2: 38, y2: 66, style: 'construction' },
        { kind: 'line', x1: 62, y1: 34, x2: 62, y2: 66, style: 'construction' },
      ];
    case 'symmetry':
      return [
        // Axe central
        { kind: 'line', x1: 50, y1: 12, x2: 50, y2: 88, style: 'construction' },
        // Moitié gauche (modèle fixe)
        { kind: 'quadratic', x1: 50, y1: 32, cx: 20, cy: 14, x2: 18, y2: 44, style: 'outline' },
        { kind: 'quadratic', x1: 18, y1: 44, cx: 18, cy: 64, x2: 50, y2: 58, style: 'outline' },
        { kind: 'quadratic', x1: 50, y1: 58, cx: 24, cy: 66, x2: 26, y2: 80, style: 'outline' },
        { kind: 'quadratic', x1: 26, y1: 80, cx: 34, cy: 88, x2: 50, y2: 74, style: 'outline' },
        // Moitié droite (guide léger à reproduire)
        { kind: 'quadratic', x1: 50, y1: 32, cx: 80, cy: 14, x2: 82, y2: 44, style: 'construction' },
        { kind: 'quadratic', x1: 82, y1: 44, cx: 82, cy: 64, x2: 50, y2: 58, style: 'construction' },
        { kind: 'quadratic', x1: 50, y1: 58, cx: 76, cy: 66, x2: 74, y2: 80, style: 'construction' },
        { kind: 'quadratic', x1: 74, y1: 80, cx: 66, cy: 88, x2: 50, y2: 74, style: 'construction' },
      ];
  }
}

export function evaluateDrill(
  drillId: SkillDrillId,
  userStrokes: UserStroke[],
): { score: number; stars: 1 | 2 | 3; message: string } {
  const userPts = sampleUserStrokes(userStrokes);
  if (userPts.length < 10) {
    return { score: 20, stars: 1, message: 'Trace encore un peu pour qu’on puisse évaluer ton exercice !' };
  }

  if (drillId === 'shading') {
    // Vérifie la densité progressive dans les 3 zones (x: 14..38, 38..62, 62..86)
    const inBand = userPts.filter((p) => p.y >= 30 && p.y <= 70 && p.x >= 12 && p.x <= 88);
    if (inBand.length < 15) {
      return { score: 30, stars: 1, message: 'Remplis bien le rectangle de gauche à droite !' };
    }
    const z1 = inBand.filter((p) => p.x < 38).length;
    const z2 = inBand.filter((p) => p.x >= 38 && p.x < 62).length;
    const z3 = inBand.filter((p) => p.x >= 62).length;
    const filledZones = [z1 > 6, z2 > 6, z3 > 6].filter(Boolean).length;
    const hasGradient = (z1 > z3 * 1.15) || (z3 > z1 * 1.15);
    const score = Math.min(100, 35 + filledZones * 16 + (hasGradient ? 17 : 0));
    const stars: 1 | 2 | 3 = score >= 80 ? 3 : score >= 58 ? 2 : 1;
    return {
      score,
      stars,
      message: hasGradient
        ? 'Super dégradé ! On sent bien la transition du clair au foncé ✨'
        : 'Bon remplissage ! Essaie d’appuyer plus d’un côté et tout doucement de l’autre.',
    };
  }

  const targets =
    drillId === 'symmetry'
      ? getDrillTargetStrokes('symmetry').filter((s) => s.style === 'construction' && s.kind === 'quadratic')
      : getDrillTargetStrokes(drillId);

  const report = evaluateDrawing(userStrokes, targets, { isYoungerGrade: true });
  return {
    score: report.score,
    stars: report.stars,
    message:
      report.stars === 3
        ? 'Main super précise ! Tu es prêt(e) pour un vrai dessin 🎯'
        : report.tip,
  };
}
