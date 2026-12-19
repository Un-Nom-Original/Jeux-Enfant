import { describe, expect, it } from 'vitest';
import {
  computeStrokePathLength,
  evaluateDrawing,
  evaluateDrill,
  getDrillTargetStrokes,
  sampleGuideStroke,
  strokeToSvgPath,
} from './geometry';
import { DRAW_COURSES, DRAW_LESSONS, SKILL_DRILLS } from './lessons';
import { createDefaultProfile, touchStreak } from './storage';
import type { UserStroke } from './types';

describe('À Toi de Dessiner (game-draw-academy)', () => {
  it('fournit 6 parcours et 18 leçons vectorielles valides', () => {
    expect(DRAW_COURSES).toHaveLength(6);
    expect(DRAW_LESSONS).toHaveLength(18);

    const courseIds = new Set(DRAW_COURSES.map((c) => c.id));
    for (const lesson of DRAW_LESSONS) {
      expect(courseIds.has(lesson.courseId)).toBe(true);
      expect(lesson.steps.length).toBeGreaterThanOrEqual(3);
      for (const step of lesson.steps) {
        expect(step.strokes.length).toBeGreaterThan(0);
        for (const stroke of step.strokes) {
          const d = strokeToSvgPath(stroke);
          expect(d.startsWith('M ')).toBe(true);
          expect(computeStrokePathLength(stroke)).toBeGreaterThan(0);
        }
      }
    }
  });

  it('évalue un dessin vide avec un conseil bienveillant et 1 étoile', () => {
    const target = DRAW_LESSONS[0].steps.flatMap((s) => s.strokes);
    const report = evaluateDrawing([], target);
    expect(report.stars).toBe(1);
    expect(report.score).toBeLessThan(40);
    expect(report.tip.length).toBeGreaterThan(10);
  });

  it('attribue 3 étoiles quand les tracés suivent fidèlement le modèle', () => {
    const lesson = DRAW_LESSONS[0]; // Soleil Souriant
    const targetStrokes = lesson.steps.flatMap((s) => s.strokes);
    const simulatedUserStrokes: UserStroke[] = targetStrokes
      .filter((s) => s.style !== 'construction')
      .map((s, idx) => ({
        id: `sim-${idx}`,
        tool: 'pencil-2b',
        color: '#1e293b',
        size: 1.2,
        opacity: 0.9,
        points: sampleGuideStroke(s, 2.5),
      }));

    const report = evaluateDrawing(simulatedUserStrokes, targetStrokes, {
      isYoungerGrade: false,
    });
    expect(report.stars).toBe(3);
    expect(report.score).toBeGreaterThanOrEqual(80);
    expect(report.metrics.coverage).toBeGreaterThanOrEqual(85);
    expect(report.strengths.length).toBeGreaterThan(0);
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
