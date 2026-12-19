import { useEffect, useRef, useState } from 'react';
import { BookHeart, Camera, CheckCircle2, Film, Layers, RotateCcw, Sparkles, Star, X } from 'lucide-react';
import { getStrokeVisualDefaults, strokeToSvgPath } from '../geometry';
import { compressImageDataUrl } from '../storage';
import { renderStrokeOnCtx } from './DrawingCanvas';
import { LessonPreviewSvg } from './LessonPreviewSvg';
import type { DrawLesson, FeedbackReport, UserStroke } from '../types';

interface FeedbackModalProps {
  lesson: DrawLesson;
  report: FeedbackReport;
  imageDataUrl: string;
  userStrokes: UserStroke[];
  onClose: () => void;
  onRetry: () => void;
  onSaveToJournal: (title: string, overrideImage?: string) => void;
  savedToJournal: boolean;
}

export function FeedbackModal({
  lesson,
  report,
  imageDataUrl,
  userStrokes,
  onClose,
  onRetry,
  onSaveToJournal,
  savedToJournal,
}: FeedbackModalProps) {
  const [overlayOpacity, setOverlayOpacity] = useState(0);
  const [title, setTitle] = useState(lesson.title);
  const [showTimelapse, setShowTimelapse] = useState(false);
  const [attachedPhoto, setAttachedPhoto] = useState<string>('');
  const timelapseRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const effectiveImage = attachedPhoto || imageDataUrl;
  const isPaperWithoutPhoto = !effectiveImage;

  const allLessonStrokes = lesson.steps.flatMap((s) => s.strokes);

  const handleAttachPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const raw = typeof reader.result === 'string' ? reader.result : '';
      if (!raw) return;
      const compressed = await compressImageDataUrl(raw, 600, 460, 0.8);
      setAttachedPhoto(compressed);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Lecteur Time-Lapse des tracés de l'enfant
  useEffect(() => {
    if (!showTimelapse || userStrokes.length === 0) return;
    const canvas = timelapseRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cancelled = false;
    let strokeIdx = 0;
    let ptIdx = 1;

    const renderFrame = () => {
      if (cancelled) return;
      ctx.fillStyle = '#FFFDF5';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < strokeIdx; i++) {
        renderStrokeOnCtx(ctx, userStrokes[i], canvas.width, canvas.height);
      }
      if (strokeIdx < userStrokes.length) {
        renderStrokeOnCtx(ctx, userStrokes[strokeIdx], canvas.width, canvas.height, ptIdx);
        ptIdx += 3;
        if (ptIdx >= userStrokes[strokeIdx].points.length) {
          strokeIdx++;
          ptIdx = 1;
        }
        requestAnimationFrame(renderFrame);
      }
    };

    const id = requestAnimationFrame(renderFrame);
    return () => {
      cancelled = true;
      cancelAnimationFrame(id);
    };
  }, [showTimelapse, userStrokes]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-amber-950/50 p-3 backdrop-blur-xs">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border-2 border-amber-200 bg-[#FFFDF8] p-5 shadow-2xl">
        {/* En-tête */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3].map((n) => (
                <Star
                  key={n}
                  className={`h-7 w-7 transition ${
                    n <= report.stars
                      ? 'fill-amber-400 text-amber-500 drop-shadow-xs'
                      : 'text-amber-200'
                  }`}
                />
              ))}
              <span className="ml-2 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-black text-amber-900">
                {report.score} / 100
              </span>
            </div>
            <h3 className="mt-1 font-display text-2xl font-bold text-amber-950">
              {report.headline}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-amber-100 p-2 text-amber-900 hover:bg-amber-200 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Aperçu du dessin + Comparateur / Time-Lapse */}
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border-2 border-amber-200 bg-white shadow-inner">
              {showTimelapse && userStrokes.length > 0 ? (
                <canvas
                  ref={timelapseRef}
                  width={480}
                  height={360}
                  className="h-full w-full"
                />
              ) : isPaperWithoutPhoto ? (
                <div className="relative flex h-full w-full items-center justify-center p-3">
                  <LessonPreviewSvg lesson={lesson} hideConstruction />
                  <span className="absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-emerald-500 px-3 py-0.5 text-[11px] font-black text-white shadow-xs">
                    ✏️ Dessin réalisé sur papier !
                  </span>
                </div>
              ) : (
                <>
                  <img
                    src={effectiveImage}
                    alt={lesson.title}
                    className="h-full w-full object-contain"
                  />
                  {overlayOpacity > 0 && (
                    <svg
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute inset-0 h-full w-full"
                      style={{ opacity: overlayOpacity }}
                    >
                      {allLessonStrokes
                        .filter((s) => s.style !== 'construction' && s.style !== 'highlight')
                        .map((s, idx) => {
                          const defs = getStrokeVisualDefaults(s.style);
                          return (
                            <path
                              key={idx}
                              d={strokeToSvgPath(s)}
                              fill="none"
                              stroke="#f97316"
                              strokeWidth={s.width ?? defs.width}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          );
                        })}
                    </svg>
                  )}
                </>
              )}
            </div>

            {/* Contrôles Comparateur / Time-Lapse / Ajout photo papier */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amber-50 px-3 py-2 border border-amber-100">
              {isPaperWithoutPhoto ? (
                <>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleAttachPhoto}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-fuchsia-500 to-pink-500 px-3 py-1.5 text-xs font-extrabold text-white shadow-2xs hover:brightness-105 transition"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    Ajouter une photo de ma feuille
                  </button>
                </>
              ) : !showTimelapse ? (
                <label className="flex flex-1 items-center gap-2 text-xs font-extrabold text-amber-900">
                  <Layers className="h-3.5 w-3.5 text-orange-500" />
                  <span>Modèle</span>
                  <input
                    type="range"
                    min={0}
                    max={0.85}
                    step={0.05}
                    value={overlayOpacity}
                    onChange={(e) => setOverlayOpacity(Number(e.target.value))}
                    className="w-24 accent-orange-500"
                  />
                </label>
              ) : (
                <span className="text-xs font-extrabold text-fuchsia-700">
                  Lecture accélérée...
                </span>
              )}

              {userStrokes.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowTimelapse((v) => !v)}
                  className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold transition ${
                    showTimelapse
                      ? 'bg-fuchsia-500 text-white'
                      : 'bg-white text-amber-900 border border-amber-200 hover:bg-amber-100'
                  }`}
                >
                  <Film className="h-3.5 w-3.5" />
                  {showTimelapse ? 'Image' : 'Time-Lapse'}
                </button>
              )}
            </div>
          </div>

          {/* Analyse détaillée */}
          <div className="flex flex-col justify-between gap-3">
            <div className="space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-amber-800/70">
                Analyse de ton dessin
              </p>
              {[
                { label: 'Complétude', val: report.metrics.coverage, color: 'bg-emerald-500' },
                { label: 'Précision du trait', val: report.metrics.precision, color: 'bg-sky-500' },
                { label: 'Proportions', val: report.metrics.proportions, color: 'bg-violet-500' },
              ].map((m) => (
                <div key={m.label} className="space-y-0.5">
                  <div className="flex justify-between text-xs font-bold text-amber-950">
                    <span>{m.label}</span>
                    <span>{m.val}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-amber-100">
                    <div
                      className={`h-full rounded-full ${m.color} transition-all duration-500`}
                      style={{ width: `${m.val}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-2xl bg-emerald-50 p-3 border border-emerald-200/80 space-y-1">
              <p className="flex items-center gap-1.5 text-xs font-black text-emerald-800">
                <CheckCircle2 className="h-4 w-4" />
                Tes points forts
              </p>
              <ul className="list-disc pl-4 text-xs font-bold text-emerald-950/85 space-y-0.5">
                {report.strengths.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-amber-50 p-3 border border-amber-200 space-y-1">
              <p className="flex items-center gap-1.5 text-xs font-black text-amber-900">
                <Sparkles className="h-4 w-4 text-orange-500" />
                Conseil pour progresser
              </p>
              <p className="text-xs font-bold text-amber-950/85">{report.tip}</p>
            </div>
          </div>
        </div>

        {/* Sauvegarde dans le Carnet d'Artiste */}
        {!isPaperWithoutPhoto && (
          <div className="mt-4 flex flex-col gap-2.5 rounded-2xl border-2 border-fuchsia-200 bg-fuchsia-50/70 p-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Nom de ton chef-d'œuvre..."
                className="flex-1 min-w-[180px] rounded-xl border border-fuchsia-200 bg-white px-3 py-2 text-sm font-bold text-amber-950 outline-none focus:ring-2 focus:ring-fuchsia-300"
              />
              <button
                type="button"
                disabled={savedToJournal}
                onClick={() => onSaveToJournal(title.trim() || lesson.title, attachedPhoto || undefined)}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-extrabold text-white shadow-sm transition ${
                  savedToJournal
                    ? 'bg-emerald-500 cursor-default'
                    : 'bg-gradient-to-r from-fuchsia-500 to-pink-500 hover:brightness-105 active:scale-95'
                }`}
              >
                <BookHeart className="h-4 w-4" />
                {savedToJournal ? 'Ajouté au Carnet !' : 'Sauvegarder dans mon Carnet'}
              </button>
            </div>
          </div>
        )}

        {/* Pied de modale */}
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={onRetry}
            className="flex items-center gap-1.5 rounded-xl bg-amber-100 px-4 py-2 text-sm font-extrabold text-amber-950 hover:bg-amber-200 transition"
          >
            <RotateCcw className="h-4 w-4" />
            Recommencer
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-orange-500 px-5 py-2 text-sm font-extrabold text-white hover:bg-orange-600 transition"
          >
            Retour aux parcours
          </button>
        </div>
      </div>
    </div>
  );
}
