import { useEffect, useMemo, useState } from 'react';
import {
  computeStepAnimDurationMs,
  computeStrokesBounds,
  computeWeightedStrokeSegments,
  getStrokeVisualDefaults,
  samplePointAtStrokeProgress,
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
  highlightActiveStep?: boolean;
  showGrid?: boolean;
  zoomToActiveStep?: boolean;
  loop?: boolean;
  lightDirection?: 'top-left' | 'top-right' | 'top';
  showLightIndicator?: boolean;
  className?: string;
}

function getStrokeFillProps(stroke: GuideStroke): {
  fill: string;
  fillOpacity?: number;
  strokeNone: boolean;
} {
  if (stroke.kind === 'polyline' || stroke.kind === 'circle' || stroke.kind === 'ellipse') {
    return {
      fill: stroke.fill ?? 'none',
      fillOpacity: stroke.fill ? (stroke.fillOpacity ?? 1) : undefined,
      strokeNone: Boolean(stroke.strokeNone),
    };
  }
  return { fill: 'none', strokeNone: false };
}

export function LessonPreviewSvg({
  lesson,
  upToStep,
  animateStepIndex,
  animKey = 0,
  playing = true,
  speed = 1,
  hideConstruction = false,
  highlightActiveStep,
  showGrid = false,
  zoomToActiveStep = false,
  loop = false,
  lightDirection,
  showLightIndicator = false,
  className = 'h-full w-full',
}: LessonPreviewSvgProps) {
  const maxIdx = upToStep ?? lesson.steps.length - 1;
  const shouldHighlight = highlightActiveStep ?? animateStepIndex !== undefined;

  const activeStepStrokes: GuideStroke[] = useMemo(() => {
    if (animateStepIndex === undefined) return [];
    const list = lesson.steps[animateStepIndex]?.strokes ?? [];
    return hideConstruction ? list.filter((s) => s.style !== 'construction') : list;
  }, [lesson, animateStepIndex, hideConstruction]);

  const [progress, setProgress] = useState(animateStepIndex === undefined ? 1 : 0);

  useEffect(() => {
    if (animateStepIndex === undefined) {
      setProgress(1);
      return;
    }
    setProgress(0);
  }, [animateStepIndex, animKey, lesson.id]);

  // Animation pondérée + pause en boucle optionnelle
  useEffect(() => {
    if (animateStepIndex === undefined || !playing || activeStepStrokes.length === 0) return;

    if (progress >= 1) {
      if (!loop) return;
      const timer = window.setTimeout(() => {
        setProgress(0);
      }, 900);
      return () => window.clearTimeout(timer);
    }

    let frameId = 0;
    let lastTs = performance.now();
    const totalMs = computeStepAnimDurationMs(activeStepStrokes, speed);

    const tick = (now: number) => {
      const dt = now - lastTs;
      lastTs = now;
      setProgress((prev) => Math.min(1, prev + dt / totalMs));
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [animateStepIndex, playing, speed, loop, activeStepStrokes, progress >= 1]);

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
    const segs = computeWeightedStrokeSegments(activeStepStrokes);
    return activeStepStrokes.map((stroke, idx) => ({
      stroke,
      d: strokeToSvgPath(stroke),
      start: segs[idx]?.start ?? 0,
      end: segs[idx]?.end ?? 1,
      len: segs[idx]?.len ?? 1,
    }));
  }, [activeStepStrokes]);

  const viewBox = useMemo(() => {
    if (zoomToActiveStep && activeStepStrokes.length > 0) {
      const b = computeStrokesBounds(activeStepStrokes, 12);
      return `${b.x} ${b.y} ${b.w} ${b.h}`;
    }
    return '0 0 100 100';
  }, [zoomToActiveStep, activeStepStrokes]);

  // Position de la mine mobile pendant l'animation
  const pencilTip = useMemo(() => {
    if (
      animateStepIndex === undefined ||
      !playing ||
      progress <= 0 ||
      progress >= 1 ||
      animatedStrokes.length === 0
    ) {
      return null;
    }
    for (const item of animatedStrokes) {
      if (progress >= item.start && progress <= item.end) {
        const localT = (progress - item.start) / Math.max(0.0001, item.end - item.start);
        return {
          pt: samplePointAtStrokeProgress(item.stroke, localT),
          style: item.stroke.style,
        };
      }
    }
    return null;
  }, [animateStepIndex, playing, progress, animatedStrokes]);

  const effectiveLightDir = lightDirection ?? lesson.lightDirection;

  return (
    <svg viewBox={viewBox} className={className} preserveAspectRatio="xMidYMid meet">
      {/* Grille de proportions 4×4 optionnelle */}
      {showGrid && (
        <g opacity={0.45}>
          {[25, 75].map((pos) => (
            <g key={pos}>
              <line x1={pos} y1={0} x2={pos} y2={100} stroke="#94a3b8" strokeWidth={0.28} strokeDasharray="1.4 1.4" />
              <line x1={0} y1={pos} x2={100} y2={pos} stroke="#94a3b8" strokeWidth={0.28} strokeDasharray="1.4 1.4" />
            </g>
          ))}
          <line x1={50} y1={0} x2={50} y2={100} stroke="#38bdf8" strokeWidth={0.35} strokeDasharray="2 2" />
          <line x1={0} y1={50} x2={100} y2={50} stroke="#38bdf8" strokeWidth={0.35} strokeDasharray="2 2" />
        </g>
      )}

      {/* Indicateur de direction de lumière (soleil) */}
      {showLightIndicator && effectiveLightDir && (
        <g opacity={0.85}>
          {effectiveLightDir === 'top-left' && (
            <>
              <circle cx={9} cy={9} r={3.2} fill="#fde047" stroke="#f59e0b" strokeWidth={0.7} />
              <line x1={12.5} y1={12.5} x2={19} y2={19} stroke="#f59e0b" strokeWidth={0.75} strokeDasharray="1.4 1.2" />
              <polyline points="16.2,19 19.2,19.2 19,16.2" fill="none" stroke="#f59e0b" strokeWidth={0.75} strokeLinecap="round" />
            </>
          )}
          {effectiveLightDir === 'top-right' && (
            <>
              <circle cx={91} cy={9} r={3.2} fill="#fde047" stroke="#f59e0b" strokeWidth={0.7} />
              <line x1={87.5} y1={12.5} x2={81} y2={19} stroke="#f59e0b" strokeWidth={0.75} strokeDasharray="1.4 1.2" />
              <polyline points="83.8,19 80.8,19.2 81,16.2" fill="none" stroke="#f59e0b" strokeWidth={0.75} strokeLinecap="round" />
            </>
          )}
          {effectiveLightDir === 'top' && (
            <>
              <circle cx={50} cy={6.5} r={3.0} fill="#fde047" stroke="#f59e0b" strokeWidth={0.7} />
              <line x1={50} y1={10.2} x2={50} y2={16} stroke="#f59e0b" strokeWidth={0.75} strokeDasharray="1.4 1.2" />
              <polyline points="48,14 50,16.5 52,14" fill="none" stroke="#f59e0b" strokeWidth={0.75} strokeLinecap="round" />
            </>
          )}
        </g>
      )}

      {/* Tracés des étapes précédentes (ou modèle complet) */}
      {staticStrokes.map(({ stroke, d }, idx) => {
        const defs = getStrokeVisualDefaults(stroke.style);
        const { fill, fillOpacity, strokeNone } = getStrokeFillProps(stroke);
        const baseOpacity =
          stroke.style === 'construction'
            ? 0.42
            : stroke.opacity ?? defs.opacity;

        const dimFactor = shouldHighlight && animateStepIndex !== undefined
          ? stroke.style === 'shading'
            ? 0.72
            : stroke.style === 'highlight'
              ? 0.9
              : 0.58
          : 1;

        const finalOpacity = Number((baseOpacity * dimFactor).toFixed(3));
        const finalFillOpacity =
          fillOpacity !== undefined ? Number((fillOpacity * (stroke.style === 'shading' && shouldHighlight ? 0.8 : 1)).toFixed(3)) : undefined;

        return (
          <path
            key={`s-${idx}`}
            d={d}
            fill={fill}
            fillOpacity={finalFillOpacity}
            stroke={strokeNone ? 'none' : (stroke.color ?? defs.color)}
            strokeWidth={strokeNone ? 0 : (stroke.width ?? defs.width)}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={strokeNone ? undefined : defs.dash}
            opacity={finalOpacity}
          />
        );
      })}

      {/* Tracés de l'étape active (animés et mis en valeur) */}
      {animatedStrokes.map(({ stroke, d, start, end, len }, idx) => {
        const defs = getStrokeVisualDefaults(stroke.style);
        const { fill, fillOpacity, strokeNone } = getStrokeFillProps(stroke);
        const localT = Math.max(0, Math.min(1, (progress - start) / Math.max(0.0001, end - start)));
        if (localT <= 0.01) return null;

        const isHighlight = stroke.style === 'highlight';
        const isShading = stroke.style === 'shading';
        const isConstruction = stroke.style === 'construction';

        const activeStrokeColor = shouldHighlight
          ? isConstruction
            ? '#0ea5e9'
            : isShading
              ? '#7c3aed'
              : isHighlight
                ? '#ffffff'
                : (stroke.color ?? '#f97316')
          : (stroke.color ?? defs.color);

        const activeWidth = (stroke.width ?? defs.width) * (shouldHighlight ? 1.25 : 1);
        const baseOpacity = stroke.opacity ?? defs.opacity;

        // Zone remplie sans contour : en mode Focus, montrer un contour pointillé violet pour guider le coloriage papier
        if (strokeNone && fill !== 'none') {
          return (
            <g key={`a-${idx}`} opacity={localT}>
              <path
                d={d}
                fill={shouldHighlight && isShading ? '#7c3aed' : fill}
                fillOpacity={
                  shouldHighlight && isShading
                    ? Math.max(0.16, (fillOpacity ?? 0.2) * 0.85) * localT
                    : (fillOpacity ?? 1) * localT
                }
                stroke={shouldHighlight ? (isHighlight ? '#06b6d4' : '#7c3aed') : 'none'}
                strokeWidth={shouldHighlight ? (isHighlight ? 0.9 : 0.65) : 0}
                strokeDasharray={shouldHighlight && isShading ? '1.8 1.2' : undefined}
              />
            </g>
          );
        }

        return (
          <g key={`a-${idx}`}>
            {/* Halo cyan sous les reflets blancs pour les voir clairement sur fond blanc */}
            {isHighlight && shouldHighlight && (
              <path
                d={d}
                fill="none"
                stroke="#06b6d4"
                strokeWidth={activeWidth + 1.15}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={`${len} ${len}`}
                strokeDashoffset={len * (1 - localT)}
                opacity={0.75}
              />
            )}
            <path
              d={d}
              fill={fill !== 'none' ? fill : 'none'}
              fillOpacity={fill !== 'none' ? (fillOpacity ?? 1) * localT : undefined}
              stroke={activeStrokeColor}
              strokeWidth={activeWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={defs.dash ? defs.dash : `${len} ${len}`}
              strokeDashoffset={defs.dash ? 0 : len * (1 - localT)}
              opacity={shouldHighlight ? Math.max(isShading ? 0.62 : 0.85, baseOpacity) : baseOpacity}
            />
          </g>
        );
      })}

      {/* Point lumineux simulant la pointe du crayon */}
      {pencilTip?.pt && (
        <g pointerEvents="none">
          <circle
            cx={pencilTip.pt.x}
            cy={pencilTip.pt.y}
            r={zoomToActiveStep ? 1.8 : 2.5}
            fill={
              pencilTip.style === 'construction'
                ? '#0ea5e9'
                : pencilTip.style === 'shading'
                  ? '#7c3aed'
                  : pencilTip.style === 'highlight'
                    ? '#06b6d4'
                    : '#f97316'
            }
            opacity={0.28}
          />
          <circle
            cx={pencilTip.pt.x}
            cy={pencilTip.pt.y}
            r={zoomToActiveStep ? 0.95 : 1.25}
            fill="#ffffff"
            stroke={
              pencilTip.style === 'construction'
                ? '#0284c7'
                : pencilTip.style === 'shading'
                  ? '#6d28d9'
                  : pencilTip.style === 'highlight'
                    ? '#0891b2'
                    : '#ea580c'
            }
            strokeWidth={0.55}
          />
        </g>
      )}
    </svg>
  );
}
