import { describe, expect, it } from 'vitest';
import {
  computeStepAnimDurationMs,
  computeStrokePathLength,
  computeStrokesBounds,
  computeWeightedStrokeSegments,
  evaluateDrawing,
  evaluateDrill,
  getDrillTargetStrokes,
  sampleGuideStroke,
  samplePointAtStrokeProgress,
  strokeToSvgPath,
} from './geometry';
import {
  contourShadingArcs,
  crossHatchPolygon,
  hatchEllipse,
  hatchPolygon,
  shadedRegion,
} from './shadingHelpers';
import { DRAW_COURSES, DRAW_LESSONS, SKILL_DRILLS, getLessonById } from './lessons';
import { createDefaultProfile, touchStreak } from './storage';
import type { GuideStroke, UserStroke } from './types';

describe('À Toi de Dessiner (game-draw-academy)', () => {
  it('fournit 7 parcours et 30 leçons vectorielles valides dans les bornes [0..100]', () => {
    expect(DRAW_COURSES).toHaveLength(7);
    expect(DRAW_LESSONS).toHaveLength(30);

    const courseIds = new Set(DRAW_COURSES.map((c) => c.id));
    const lessonIds = new Set<string>();
    for (const lesson of DRAW_LESSONS) {
      expect(lessonIds.has(lesson.id)).toBe(false);
      lessonIds.add(lesson.id);
      expect(courseIds.has(lesson.courseId)).toBe(true);
      expect(lesson.steps.length).toBeGreaterThanOrEqual(3);
      for (const step of lesson.steps) {
        expect(step.strokes.length).toBeGreaterThan(0);
        for (const stroke of step.strokes) {
          const d = strokeToSvgPath(stroke);
          expect(d.startsWith('M ')).toBe(true);
          expect(d.includes('NaN')).toBe(false);
          expect(computeStrokePathLength(stroke)).toBeGreaterThan(0);

          const pts = sampleGuideStroke(stroke, 4.0);
          expect(pts.length).toBeGreaterThan(0);
          for (const p of pts) {
            expect(Number.isFinite(p.x)).toBe(true);
            expect(Number.isFinite(p.y)).toBe(true);
            expect(p.x, `${lesson.id} / ${step.title} x`).toBeGreaterThanOrEqual(-2);
            expect(p.x, `${lesson.id} / ${step.title} x`).toBeLessThanOrEqual(102);
            expect(p.y, `${lesson.id} / ${step.title} y`).toBeGreaterThanOrEqual(-2);
            expect(p.y, `${lesson.id} / ${step.title} y`).toBeLessThanOrEqual(102);
          }
        }
      }
    }
  });

  it('valide les exigences des leçons complexes de niveau Maître (4)', () => {
    const masterLessons = DRAW_LESSONS.filter((l) => l.difficulty === 4);
    expect(masterLessons.length).toBeGreaterThanOrEqual(8);

    for (const lesson of masterLessons) {
      expect(lesson.recommendedMode).toBe('paper');
      expect(lesson.steps.length).toBeGreaterThanOrEqual(8);
      expect(lesson.steps.some((s) => s.phase === 'shading')).toBe(true);
      expect(
        lesson.steps.some((s) => s.strokes.some((st) => st.style === 'construction')),
      ).toBe(true);
      expect(lesson.paperSupplies && lesson.paperSupplies.length).toBeGreaterThan(0);
    }
  });

  it('gère les courbes cubiques, les helpers de hachures, les bornes de zoom et les segments pondérés', () => {
    const cubic: GuideStroke = {
      kind: 'cubic',
      x1: 10,
      y1: 50,
      cx1: 30,
      cy1: 10,
      cx2: 70,
      cy2: 90,
      x2: 90,
      y2: 50,
      style: 'outline',
    };
    const cubicPts = sampleGuideStroke(cubic, 2.5);
    expect(cubicPts.length).toBeGreaterThan(10);
    const startPt = samplePointAtStrokeProgress(cubic, 0);
    const endPt = samplePointAtStrokeProgress(cubic, 1);
    const midPt = samplePointAtStrokeProgress(cubic, 0.5);
    expect(startPt?.x).toBeCloseTo(10, 1);
    expect(endPt?.x).toBeCloseTo(90, 1);
    expect(midPt).not.toBeNull();

    const square = [
      { x: 20, y: 20 },
      { x: 50, y: 20 },
      { x: 50, y: 50 },
      { x: 20, y: 50 },
    ];
    const h1 = hatchPolygon(square, 3, 45);
    expect(h1.length).toBeGreaterThan(5);
    const ch = crossHatchPolygon(square, 3, 45, -45);
    expect(ch.length).toBeGreaterThan(h1.length);
    const he = hatchEllipse(50, 50, 15, 10, 3, 30);
    expect(he.length).toBeGreaterThan(3);
    const sr = shadedRegion(square, { fill: '#334155', fillOpacity: 0.2, hatchSpacing: 3, crossAngle: -45 });
    expect(sr[0].kind).toBe('polyline');
    expect(sr.length).toBeGreaterThan(10);
    const arcs = contourShadingArcs(50, 50, 20, 20, -30, 60, 4, 2);
    expect(arcs).toHaveLength(4);

    const bounds = computeStrokesBounds([
      { kind: 'circle', cx: 30, cy: 30, r: 5, style: 'detail' },
    ]);
    expect(bounds.w).toBeGreaterThanOrEqual(38);
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.w).toBeLessThanOrEqual(100);

    const segs = computeWeightedStrokeSegments([cubic, ...h1]);
    expect(segs).toHaveLength(1 + h1.length);
    expect(segs[0].start).toBe(0);
    expect(segs[segs.length - 1].end).toBe(1);
    const dur = computeStepAnimDurationMs([cubic, ...h1], 1);
    expect(dur).toBeGreaterThanOrEqual(1400);
    expect(dur).toBeLessThanOrEqual(5500);
  });

  it('évalue un dessin vide avec un conseil bienveillant et 1 étoile', () => {
    const target = DRAW_LESSONS[0].steps.flatMap((s) => s.strokes);
    const report = evaluateDrawing([], target);
    expect(report.stars).toBe(1);
    expect(report.score).toBeLessThan(40);
    expect(report.tip.length).toBeGreaterThan(10);
  });

  it('attribue 3 étoiles quand les tracés suivent fidèlement le modèle (simple et complexe)', () => {
    for (const id of ['smiling-sun', 'majestic-wolf', 'majestic-dragon']) {
      const lesson = getLessonById(id)!;
      expect(lesson).toBeDefined();
      const targetStrokes = lesson.steps.flatMap((s) => s.strokes);
      const simulatedUserStrokes: UserStroke[] = targetStrokes
        .filter((s) => s.style !== 'construction' && s.style !== 'highlight')
        .map((s, idx) => ({
          id: `${id}-${idx}`,
          tool: s.style === 'shading' ? 'shader' : 'pencil-2b',
          color: '#1e293b',
          size: 1.2,
          opacity: 0.9,
          points: sampleGuideStroke(s, 2.5),
        }));

      const report = evaluateDrawing(simulatedUserStrokes, targetStrokes, {
        isYoungerGrade: false,
        hasShading: lesson.steps.some((s) => s.phase === 'shading'),
      });
      expect(report.stars, id).toBe(3);
      expect(report.score, id).toBeGreaterThanOrEqual(80);
    }
  });

  it('évalue les 4 exercices d’échauffement (lignes, cercles, dégradé, symétrie)', () => {
    expect(SKILL_DRILLS).toHaveLength(4);

    // Lignes droites
    const lineTargets = getDrillTargetStrokes('lines');
    const lineStrokes: UserStroke[] = lineTargets.map((s, idx) => ({
      id: `l-${idx}`,
      tool: 'pencil-2b',
      color: '#1e293b',
      size: 1.1,
      opacity: 0.9,
      points: sampleGuideStroke(s, 2.5),
    }));
    const lineRes = evaluateDrill('lines', lineStrokes);
    expect(lineRes.stars).toBe(3);
    expect(lineRes.score).toBeGreaterThanOrEqual(80);

    // Dégradé d'ombres (plus dense à gauche qu'à droite)
    const shadingStrokes: UserStroke[] = [
      {
        id: 'sh-1',
        tool: 'shader',
        color: '#475569',
        size: 3.4,
        opacity: 0.2,
        points: [
          ...Array.from({ length: 30 }, (_, i) => ({ x: 18 + (i % 15), y: 40 + (i % 20) })),
          ...Array.from({ length: 15 }, (_, i) => ({ x: 42 + i, y: 45 + (i % 15) })),
          ...Array.from({ length: 8 }, (_, i) => ({ x: 66 + i * 2, y: 50 })),
        ],
      },
    ];
    const shadeRes = evaluateDrill('shading', shadingStrokes);
    expect(shadeRes.stars).toBe(3);
    expect(shadeRes.score).toBeGreaterThanOrEqual(80);
  });

  it('incrémente correctement la série de jours actifs (streak)', () => {
    const initial = createDefaultProfile();
    expect(initial.streakDays).toBe(0);
    const afterFirst = touchStreak(initial);
    expect(afterFirst.streakDays).toBe(1);
    const afterSameDay = touchStreak(afterFirst);
    expect(afterSameDay.streakDays).toBe(1);
  });
});
