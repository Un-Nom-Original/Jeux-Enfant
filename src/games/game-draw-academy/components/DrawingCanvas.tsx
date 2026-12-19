import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Eraser,
  FlipHorizontal2,
  Grid3X3,
  Paintbrush,
  PenTool,
  Pencil,
  Redo2,
  Sparkles,
  Trash2,
  Undo2,
} from 'lucide-react';
import {
  computeStepAnimDurationMs,
  computeWeightedStrokeSegments,
  getStrokeVisualDefaults,
  strokeToSvgPath,
} from '../geometry';
import type {
  DrawingTool,
  GuideStroke,
  PaperStyle,
  Point,
  UserStroke,
} from '../types';

export interface DrawingCanvasHandle {
  exportDataUrl: (includeBackground?: boolean) => string;
  getStrokes: () => UserStroke[];
  clear: () => void;
}

export interface DrawingCanvasProps {
  previousGuideStrokes?: GuideStroke[];
  activeGuideStrokes?: GuideStroke[];
  guideOpacity?: number; // 0..1
  animateActiveStepKey?: number;
  animationPlaying?: boolean;
  animationSpeed?: number; // 0.5 | 1 | 1.5
  paperStyle?: PaperStyle;
  onStrokesChange?: (strokes: UserStroke[]) => void;
  defaultTool?: DrawingTool;
  compactToolbar?: boolean;
  showGridDefault?: boolean;
  aspectClass?: string;
}

export const DRAWING_PALETTE = [
  { name: 'Graphite', hex: '#1e293b' },
  { name: 'Gris doux', hex: '#64748b' },
  { name: 'Noir encre', hex: '#0f172a' },
  { name: 'Rouge', hex: '#ef4444' },
  { name: 'Orange', hex: '#f97316' },
  { name: 'Jaune soleil', hex: '#f59e0b' },
  { name: 'Vert prairie', hex: '#22c55e' },
  { name: 'Vert sapin', hex: '#15803d' },
  { name: 'Bleu ciel', hex: '#38bdf8' },
  { name: 'Bleu océan', hex: '#2563eb' },
  { name: 'Violet', hex: '#8b5cf6' },
  { name: 'Rose', hex: '#ec4899' },
  { name: 'Marron', hex: '#92400e' },
  { name: 'Beige peau', hex: '#f4b183' },
  { name: 'Blanc reflets', hex: '#ffffff' },
];

const TOOL_CONFIG: Array<{
  id: DrawingTool;
  label: string;
  short: string;
  icon: typeof Pencil;
  defaultSize: number;
  defaultOpacity: number;
}> = [
  { id: 'pencil-hb', label: 'Crayon HB (léger)', short: 'HB', icon: Pencil, defaultSize: 0.7, defaultOpacity: 0.58 },
  { id: 'pencil-2b', label: 'Crayon 2B (foncé)', short: '2B', icon: Pencil, defaultSize: 1.05, defaultOpacity: 0.9 },
  { id: 'marker', label: 'Feutre net', short: 'Feutre', icon: PenTool, defaultSize: 1.4, defaultOpacity: 1 },
  { id: 'shader', label: 'Estompe / Ombrage', short: 'Ombre', icon: Sparkles, defaultSize: 3.4, defaultOpacity: 0.16 },
  { id: 'brush', label: 'Pinceau couleur', short: 'Pinceau', icon: Paintbrush, defaultSize: 2.2, defaultOpacity: 0.85 },
  { id: 'eraser', label: 'Gomme', short: 'Gomme', icon: Eraser, defaultSize: 3.2, defaultOpacity: 1 },
];

const SIZE_PRESETS = [
  { label: 'S', mult: 0.65 },
  { label: 'M', mult: 1.0 },
  { label: 'L', mult: 1.55 },
  { label: 'XL', mult: 2.2 },
];

export function renderStrokeOnCtx(
  ctx: CanvasRenderingContext2D,
  stroke: UserStroke,
  width: number,
  height: number,
  maxPoints?: number,
) {
  const pts = maxPoints !== undefined ? stroke.points.slice(0, maxPoints) : stroke.points;
  if (pts.length === 0) return;

  const scale = Math.min(width, height) / 100;
  const drawPath = (list: Point[]) => {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(1.2, stroke.size * scale);

    if (stroke.tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
      ctx.fillStyle = 'rgba(0,0,0,1)';
      ctx.globalAlpha = 1;
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = stroke.color;
      ctx.fillStyle = stroke.color;
      ctx.globalAlpha = stroke.opacity;
      if (stroke.tool === 'shader') {
        ctx.shadowColor = stroke.color;
        ctx.shadowBlur = Math.max(2, stroke.size * scale * 0.45);
      }
    }

    if (list.length === 1) {
      ctx.beginPath();
      ctx.arc(list[0].x * (width / 100), list[0].y * (height / 100), ctx.lineWidth / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(list[0].x * (width / 100), list[0].y * (height / 100));
      for (let i = 1; i < list.length - 1; i++) {
        const currX = list[i].x * (width / 100);
        const currY = list[i].y * (height / 100);
        const nextX = list[i + 1].x * (width / 100);
        const nextY = list[i + 1].y * (height / 100);
        ctx.quadraticCurveTo(currX, currY, (currX + nextX) / 2, (currY + nextY) / 2);
      }
      const last = list[list.length - 1];
      ctx.lineTo(last.x * (width / 100), last.y * (height / 100));
      ctx.stroke();
    }
    ctx.restore();
  };

  drawPath(pts);
  if (stroke.mirrored) {
    drawPath(pts.map((p) => ({ x: 100 - p.x, y: p.y })));
  }
}

function getPaperClasses(style: PaperStyle): string {
  switch (style) {
    case 'sketchbook':
      return 'bg-[#FFFDF5]';
    case 'grid':
      return 'bg-white';
    case 'dots':
      return 'bg-[#FFFDF9]';
    default:
      return 'bg-white';
  }
}

export const DrawingCanvas = forwardRef<DrawingCanvasHandle, DrawingCanvasProps>(
  function DrawingCanvas(
    {
      previousGuideStrokes = [],
      activeGuideStrokes = [],
      guideOpacity = 0.55,
      animateActiveStepKey = 0,
      animationPlaying = true,
      animationSpeed = 1,
      paperStyle = 'sketchbook',
      onStrokesChange,
      defaultTool = 'pencil-2b',
      compactToolbar = false,
      showGridDefault = false,
      aspectClass = 'aspect-[4/3]',
    },
    ref,
  ) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    const [strokes, setStrokes] = useState<UserStroke[]>([]);
    const [redoStack, setRedoStack] = useState<UserStroke[]>([]);
    const activeStrokeRef = useRef<UserStroke | null>(null);

    const [tool, setTool] = useState<DrawingTool>(defaultTool);
    const [color, setColor] = useState<string>('#1e293b');
    const [sizeIdx, setSizeIdx] = useState<number>(1);
    const [mirror, setMirror] = useState<boolean>(false);
    const [showGrid, setShowGrid] = useState<boolean>(showGridDefault);

    // Animation progress for active step (0..1 across all active strokes)
    const [animProgress, setAnimProgress] = useState<number>(1);

    useEffect(() => {
      if (activeGuideStrokes.length === 0) {
        setAnimProgress(1);
        return;
      }
      setAnimProgress(0);
    }, [animateActiveStepKey, activeGuideStrokes]);

    useEffect(() => {
      if (!animationPlaying || activeGuideStrokes.length === 0) return;
      if (animProgress >= 1) return;

      let frameId = 0;
      let lastTs = performance.now();
      const totalDurationMs = computeStepAnimDurationMs(activeGuideStrokes, animationSpeed);

      const tick = (now: number) => {
        const dt = now - lastTs;
        lastTs = now;
        setAnimProgress((prev) => {
          const next = Math.min(1, prev + dt / totalDurationMs);
          return next;
        });
        frameId = requestAnimationFrame(tick);
      };
      frameId = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(frameId);
    }, [animationPlaying, animationSpeed, activeGuideStrokes.length, animProgress >= 1]);

    const redrawCanvas = useCallback(
      (list: UserStroke[], inProgress?: UserStroke | null) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (const s of list) {
          renderStrokeOnCtx(ctx, s, canvas.width, canvas.height);
        }
        if (inProgress) {
          renderStrokeOnCtx(ctx, inProgress, canvas.width, canvas.height);
        }
      },
      [],
    );

    // ResizeObserver for crisp Retina/DPR rendering
    useEffect(() => {
      const container = containerRef.current;
      const canvas = canvasRef.current;
      if (!container || !canvas) return;

      const syncSize = () => {
        const rect = container.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const targetW = Math.round(rect.width * dpr);
        const targetH = Math.round(rect.height * dpr);
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
          redrawCanvas(strokes, activeStrokeRef.current);
        }
      };

      syncSize();
      const obs = new ResizeObserver(syncSize);
      obs.observe(container);
      return () => obs.disconnect();
    }, [redrawCanvas, strokes]);

    useEffect(() => {
      redrawCanvas(strokes, activeStrokeRef.current);
      onStrokesChange?.(strokes);
    }, [strokes, redrawCanvas, onStrokesChange]);

    useImperativeHandle(
      ref,
      () => ({
        exportDataUrl: (includeBackground = true) => {
          const canvas = canvasRef.current;
          if (!canvas) return '';
          const out = document.createElement('canvas');
          out.width = canvas.width || 800;
          out.height = canvas.height || 600;
          const ctx = out.getContext('2d');
          if (!ctx) return '';
          if (includeBackground) {
            ctx.fillStyle = paperStyle === 'sketchbook' ? '#FFFDF5' : '#FFFFFF';
            ctx.fillRect(0, 0, out.width, out.height);
          }
          ctx.drawImage(canvas, 0, 0);
          return out.toDataURL('image/png');
        },
        getStrokes: () => strokes,
        clear: () => {
          setStrokes([]);
          setRedoStack([]);
        },
      }),
      [strokes, paperStyle],
    );

    const getNormalizedPoint = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 50, y: 50 };
      const rect = canvas.getBoundingClientRect();
      const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
      const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
      return { x, y };
    };

    const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      const pt = getNormalizedPoint(e);
      const cfg = TOOL_CONFIG.find((t) => t.id === tool) ?? TOOL_CONFIG[1];
      const pressureBoost = e.pointerType === 'pen' && e.pressure > 0 ? 0.65 + e.pressure * 0.7 : 1;
      const stroke: UserStroke = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        tool,
        color: tool === 'shader' ? '#475569' : color,
        size: cfg.defaultSize * SIZE_PRESETS[sizeIdx].mult * pressureBoost,
        opacity: cfg.defaultOpacity,
        points: [pt],
        mirrored: mirror,
      };
      activeStrokeRef.current = stroke;
      redrawCanvas(strokes, stroke);
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!activeStrokeRef.current) return;
      e.preventDefault();
      const pt = getNormalizedPoint(e);
      const pts = activeStrokeRef.current.points;
      const last = pts[pts.length - 1];
      if (Math.hypot(pt.x - last.x, pt.y - last.y) < 0.35) return;
      pts.push(pt);
      redrawCanvas(strokes, activeStrokeRef.current);
    };

    const finishStroke = () => {
      const finished = activeStrokeRef.current;
      if (!finished) return;
      activeStrokeRef.current = null;
      setStrokes((prev) => [...prev, finished]);
      setRedoStack([]);
    };

    const handleUndo = () => {
      setStrokes((prev) => {
        if (prev.length === 0) return prev;
        const last = prev[prev.length - 1];
        setRedoStack((r) => [last, ...r]);
        return prev.slice(0, -1);
      });
    };

    const handleRedo = () => {
      setRedoStack((prev) => {
        if (prev.length === 0) return prev;
        const [first, ...rest] = prev;
        setStrokes((s) => [...s, first]);
        return rest;
      });
    };

    const activeRenderedGuides = useMemo(() => {
      const segs = computeWeightedStrokeSegments(activeGuideStrokes);
      return activeGuideStrokes.map((s, idx) => ({
        stroke: s,
        d: strokeToSvgPath(s),
        start: segs[idx]?.start ?? 0,
        end: segs[idx]?.end ?? 1,
        len: segs[idx]?.len ?? 1,
      }));
    }, [activeGuideStrokes]);

    const prevRenderedGuides = useMemo(() => {
      return previousGuideStrokes.map((s) => ({
        stroke: s,
        d: strokeToSvgPath(s),
      }));
    }, [previousGuideStrokes]);

    return (
      <div className="flex w-full flex-col gap-2.5">
        {/* Surface de dessin */}
        <div
          ref={containerRef}
          className={`relative mx-auto w-full max-w-[720px] ${aspectClass} max-h-[54vh] overflow-hidden rounded-3xl border-2 border-amber-200 shadow-inner select-none touch-none ${getPaperClasses(paperStyle)}`}
        >
          {/* Motif papier (quadrillé / pointillé / carnet) */}
          {paperStyle === 'grid' && (
            <div
              className="pointer-events-none absolute inset-0 opacity-45"
              style={{
                backgroundImage:
                  'linear-gradient(to right, #cbd5e1 1px, transparent 1px), linear-gradient(to bottom, #cbd5e1 1px, transparent 1px)',
                backgroundSize: '28px 28px',
              }}
            />
          )}
          {paperStyle === 'dots' && (
            <div
              className="pointer-events-none absolute inset-0 opacity-50"
              style={{
                backgroundImage: 'radial-gradient(#94a3b8 1.2px, transparent 1.2px)',
                backgroundSize: '24px 24px',
              }}
            />
          )}

          {/* Grille de proportions 3x3 optionnelle */}
          {showGrid && (
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
            >
              <line x1="33.33" y1="0" x2="33.33" y2="100" stroke="#94a3b8" strokeWidth="0.35" strokeDasharray="1.5 1.5" />
              <line x1="66.66" y1="0" x2="66.66" y2="100" stroke="#94a3b8" strokeWidth="0.35" strokeDasharray="1.5 1.5" />
              <line x1="0" y1="33.33" x2="100" y2="33.33" stroke="#94a3b8" strokeWidth="0.35" strokeDasharray="1.5 1.5" />
              <line x1="0" y1="66.66" x2="100" y2="66.66" stroke="#94a3b8" strokeWidth="0.35" strokeDasharray="1.5 1.5" />
              <line x1="50" y1="0" x2="50" y2="100" stroke="#38bdf8" strokeWidth="0.4" strokeDasharray="2 2" />
              <line x1="0" y1="50" x2="100" y2="50" stroke="#38bdf8" strokeWidth="0.4" strokeDasharray="2 2" />
            </svg>
          )}

          {/* Axe miroir quand Symétrie activée */}
          {mirror && (
            <div className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 border-l-2 border-dashed border-fuchsia-400/75" />
          )}

          {/* Calque guide SVG (étapes précédentes + étape active animée) */}
          {(prevRenderedGuides.length > 0 || activeRenderedGuides.length > 0) && guideOpacity > 0 && (
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
              style={{ opacity: guideOpacity }}
            >
              {prevRenderedGuides.map(({ stroke, d }, idx) => {
                const defs = getStrokeVisualDefaults(stroke.style);
                const fill =
                  stroke.kind === 'polyline' || stroke.kind === 'circle' || stroke.kind === 'ellipse'
                    ? (stroke.fill ?? 'none')
                    : 'none';
                const fillOpacity =
                  stroke.kind === 'polyline' || stroke.kind === 'circle' || stroke.kind === 'ellipse'
                    ? stroke.fillOpacity
                    : undefined;
                const strokeNone =
                  stroke.kind === 'polyline' || stroke.kind === 'circle' || stroke.kind === 'ellipse'
                    ? Boolean(stroke.strokeNone)
                    : false;
                return (
                  <path
                    key={`prev-${idx}`}
                    d={d}
                    fill={fill}
                    fillOpacity={fill !== 'none' ? (fillOpacity ?? 0.85) : undefined}
                    stroke={strokeNone ? 'none' : (stroke.style === 'construction' ? '#7dd3fc' : '#94a3b8')}
                    strokeWidth={strokeNone ? 0 : (stroke.width ?? defs.width)}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={strokeNone ? undefined : defs.dash}
                    opacity={stroke.style === 'construction' ? 0.45 : stroke.style === 'shading' ? 0.72 : 0.6}
                  />
                );
              })}

              {activeRenderedGuides.map(({ stroke, d, start, end, len }, idx) => {
                const defs = getStrokeVisualDefaults(stroke.style);
                const localT = Math.max(0, Math.min(1, (animProgress - start) / Math.max(0.0001, end - start)));
                if (localT <= 0.01) return null;

                const isHighlight = stroke.style === 'highlight';
                const isShading = stroke.style === 'shading';
                const fill =
                  stroke.kind === 'polyline' || stroke.kind === 'circle' || stroke.kind === 'ellipse'
                    ? (stroke.fill ?? 'none')
                    : 'none';
                const fillOpacity =
                  stroke.kind === 'polyline' || stroke.kind === 'circle' || stroke.kind === 'ellipse'
                    ? stroke.fillOpacity
                    : undefined;
                const strokeNone =
                  stroke.kind === 'polyline' || stroke.kind === 'circle' || stroke.kind === 'ellipse'
                    ? Boolean(stroke.strokeNone)
                    : false;

                if (strokeNone && fill !== 'none') {
                  return (
                    <path
                      key={`act-${idx}`}
                      d={d}
                      fill={isShading ? '#7c3aed' : fill}
                      fillOpacity={Math.max(0.16, (fillOpacity ?? 0.2) * 0.85) * localT}
                      stroke={isHighlight ? '#06b6d4' : '#7c3aed'}
                      strokeWidth={isHighlight ? 0.9 : 0.6}
                      strokeDasharray={isShading ? '1.8 1.2' : undefined}
                      opacity={localT}
                    />
                  );
                }

                const strokeColor =
                  stroke.style === 'construction'
                    ? '#0ea5e9'
                    : isShading
                      ? '#7c3aed'
                      : isHighlight
                        ? '#ffffff'
                        : (stroke.color ?? '#f97316');

                return (
                  <g key={`act-${idx}`}>
                    {isHighlight && (
                      <path
                        d={d}
                        fill="none"
                        stroke="#06b6d4"
                        strokeWidth={(stroke.width ?? defs.width) * 1.15 + 1.1}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray={`${len} ${len}`}
                        strokeDashoffset={len * (1 - localT)}
                        opacity={0.75}
                      />
                    )}
                    <path
                      d={d}
                      fill={fill}
                      fillOpacity={fill !== 'none' ? (fillOpacity ?? 1) * localT : undefined}
                      stroke={strokeColor}
                      strokeWidth={(stroke.width ?? defs.width) * 1.15}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray={defs.dash ? defs.dash : `${len} ${len}`}
                      strokeDashoffset={defs.dash ? 0 : len * (1 - localT)}
                      opacity={stroke.opacity ?? defs.opacity}
                    />
                  </g>
                );
              })}
            </svg>
          )}

          {/* Canevas de dessin interactif */}
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishStroke}
            onPointerCancel={finishStroke}
            className="absolute inset-0 h-full w-full cursor-crosshair touch-none"
          />
        </div>

        {/* Barre d'outils */}
        <div className="flex flex-col gap-2 rounded-2xl border border-amber-200/90 bg-white/95 p-2.5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Outils */}
            <div className="flex flex-wrap items-center gap-1">
              {TOOL_CONFIG.map((t) => {
                const Icon = t.icon;
                const active = tool === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    title={t.label}
                    onClick={() => setTool(t.id)}
                    className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-extrabold transition ${
                      active
                        ? 'bg-orange-500 text-white shadow-xs scale-[1.02]'
                        : 'bg-amber-50 text-amber-900 hover:bg-amber-100'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{t.short}</span>
                  </button>
                );
              })}
            </div>

            {/* Taille + Actions */}
            <div className="flex flex-wrap items-center gap-1.5">
              <div className="inline-flex rounded-xl bg-amber-50 p-0.5 border border-amber-200/80">
                {SIZE_PRESETS.map((sz, idx) => (
                  <button
                    key={sz.label}
                    type="button"
                    onClick={() => setSizeIdx(idx)}
                    className={`rounded-lg px-2 py-1 text-[11px] font-black transition ${
                      sizeIdx === idx ? 'bg-white text-orange-600 shadow-2xs' : 'text-amber-800/70'
                    }`}
                  >
                    {sz.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                title="Mode Symétrie (Miroir)"
                onClick={() => setMirror((m) => !m)}
                className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-extrabold transition ${
                  mirror
                    ? 'bg-fuchsia-500 text-white shadow-xs'
                    : 'bg-amber-50 text-amber-900 hover:bg-amber-100'
                }`}
              >
                <FlipHorizontal2 className="h-3.5 w-3.5" />
                {!compactToolbar && <span className="hidden sm:inline">Miroir</span>}
              </button>

              <button
                type="button"
                title="Grille de proportions"
                onClick={() => setShowGrid((g) => !g)}
                className={`flex items-center gap-1 rounded-xl px-2 py-1.5 text-xs font-extrabold transition ${
                  showGrid
                    ? 'bg-sky-500 text-white shadow-xs'
                    : 'bg-amber-50 text-amber-900 hover:bg-amber-100'
                }`}
              >
                <Grid3X3 className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                title="Annuler"
                onClick={handleUndo}
                disabled={strokes.length === 0}
                className="rounded-xl bg-amber-50 p-1.5 text-amber-900 hover:bg-amber-100 disabled:opacity-35 transition"
              >
                <Undo2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                title="Rétablir"
                onClick={handleRedo}
                disabled={redoStack.length === 0}
                className="rounded-xl bg-amber-50 p-1.5 text-amber-900 hover:bg-amber-100 disabled:opacity-35 transition"
              >
                <Redo2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                title="Tout effacer"
                onClick={() => {
                  setStrokes([]);
                  setRedoStack([]);
                }}
                disabled={strokes.length === 0}
                className="rounded-xl bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100 disabled:opacity-35 transition"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Palette de couleurs */}
          {tool !== 'eraser' && tool !== 'shader' && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-amber-100">
              {DRAWING_PALETTE.map((swatch) => {
                const active = color === swatch.hex;
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    title={swatch.name}
                    onClick={() => setColor(swatch.hex)}
                    className={`h-7 w-7 rounded-full border-2 transition ${
                      active
                        ? 'scale-115 border-amber-950 ring-2 ring-orange-300'
                        : swatch.hex === '#ffffff'
                          ? 'border-amber-300 shadow-xs hover:scale-105'
                          : 'border-white shadow-xs hover:scale-105'
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  },
);
