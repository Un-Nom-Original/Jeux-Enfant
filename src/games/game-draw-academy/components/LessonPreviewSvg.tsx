import { useEffect, useMemo, useState } from 'react';
import {
  computeStrokePathLength,
  getStrokeVisualDefaults,
  strokeToSvgPath,
} from '../geometry';
import type { DrawLesson, GuideStroke } from '../types';

interface LessonPreviewSvgProps {
  lesson: DrawLesson;
  upToStep?: number; // inclusive; defaults to all steps
  animateStepIndex?: number; // if set, animates strokes of this step
  animKey?: number;
  playing?: boolean;
  speed?: number;
  hideConstruction?: boolean;
  className?: string;
}

export function LessonPreviewSvg({
  lesson,
  upToStep,
  animateStepIndex,
  animKey = 0,
  playing = true,
  speed = 1,
  hideConstruction = false,
  className = 'h-full w-full',
}: LessonPreviewSvgProps) {
  const maxIdx = upToStep ?? lesson.steps.length - 1;
  const activeStepStrokes: GuideStroke[] = useMemo(() => {
    if (animateStepIndex === undefined) return [];
    return lesson.steps[animateStepIndex]?.strokes ?? [];
  }, [lesson, animateStepIndex]);

  const [progress, setProgress] = useState(animateStepIndex === undefined ? 1 : 0);

  useEffect(() => {
    if (animateStepIndex === undefined) {
      setProgress(1);
      return;
    }
    setProgress(0);
  }, [animateStepIndex, animKey, lesson.id]);

  useEffect(() => {
    if (animateStepIndex === undefined || !playing || activeStepStrokes.length === 0) return;
    if (progress >= 1) return;

    let frameId = 0;
    let lastTs = performance.now();
    const totalMs = Math.max(1200, activeStepStrokes.length * 700) / speed;

    const tick = (now: number) => {
      const dt = now - lastTs;
      lastTs = now;
      setProgress((prev) => Math.min(1, prev + dt / totalMs));
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [animateStepIndex, playing, speed, activeStepStrokes.length, progress >= 1]);

  const staticStrokes = useMemo(() => {
    const out: GuideStroke[] = [];
    for (let i = 0; i <= maxIdx && i < lesson.steps.length; i++) {
      if (i === animateStepIndex) continue;
      for (const s of lesson.steps[i].strokes) {
        if (hideConstruction && s.style === 'construction') continue;
        out.push(s);
      }
    }
    return out.map((stroke) => ({ stroke, d: strokeToSvgPath(stroke) }));
  }, [lesson, maxIdx, animateStepIndex, hideConstruction]);

  const animatedStrokes = useMemo(() => {
    return activeStepStrokes.map((stroke) => ({
      stroke,
      d: strokeToSvgPath(stroke),
      len: computeStrokePathLength(stroke),
    }));
  }, [activeStepStrokes]);

  return (
    <svg viewBox="0 0 100 100" className={className} preserveAspectRatio="xMidYMid meet">
      {staticStrokes.map(({ stroke, d }, idx) => {
        const defs = getStrokeVisualDefaults(stroke.style);
        return (
          <path
            key={`s-${idx}`}
            d={d}
            fill="none"
            stroke={stroke.color ?? defs.color}
            strokeWidth={stroke.width ?? defs.width}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={defs.dash}
            opacity={stroke.style === 'construction' ? 0.45 : (stroke.opacity ?? defs.opacity)}
          />
        );
      })}

      {animatedStrokes.map(({ stroke, d, len }, idx) => {
        const defs = getStrokeVisualDefaults(stroke.style);
        const count = animatedStrokes.length;
        const segStart = idx / count;
        const segEnd = (idx + 1) / count;
        const localT = Math.max(0, Math.min(1, (progress - segStart) / (segEnd - segStart)));
        const highlightColor =
          stroke.style === 'construction'
            ? '#0ea5e9'
            : stroke.color ?? (stroke.style === 'shading' ? '#64748b' : '#f97316');

        return (
          <path
            key={`a-${idx}`}
            d={d}
            fill="none"
            stroke={highlightColor}
            strokeWidth={(stroke.width ?? defs.width) * 1.25}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={defs.dash ? defs.dash : `${len} ${len}`}
            strokeDashoffset={defs.dash ? 0 : len * (1 - localT)}
            opacity={localT <= 0.01 ? 0 : (stroke.opacity ?? defs.opacity)}
          />
        );
      })}
    </svg>
  );
}
