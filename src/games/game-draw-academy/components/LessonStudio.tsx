import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  FileText,
  Focus,
  Grid3X3,
  Lightbulb,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Sparkles,
  Tablet,
  Volume2,
  ZoomIn,
} from 'lucide-react';
import { useGrade } from '../../../context/GradeContext';
import { useSound } from '../../../context/SoundContext';
import { evaluateDrawing } from '../geometry';
import { compressImageDataUrl } from '../storage';
import type {
  DrawLesson,
  FeedbackReport,
  JournalEntry,
  PaperToolHint,
  StepPhase,
  UserStroke,
} from '../types';
import { DrawingCanvas, type DrawingCanvasHandle } from './DrawingCanvas';
import { FeedbackModal } from './FeedbackModal';
import { LessonPreviewSvg } from './LessonPreviewSvg';

interface LessonStudioProps {
  lesson: DrawLesson;
  initialMode?: 'screen' | 'paper';
  onBack: () => void;
  onLessonComplete: (lessonId: string, stars: 1 | 2 | 3, score: number) => void;
  onSaveJournalEntry: (entry: JournalEntry) => void;
}

const PHASE_LABELS: Record<StepPhase, string> = {
  shapes: 'Formes guides',
  structure: 'Contours',
  details: 'Détails',
  texture: 'Textures',
  shading: 'Ombrage & 3D',
  highlights: 'Lumières & reflets',
  personalize: 'Touche perso',
};

const PAPER_TOOL_META: Record<PaperToolHint, { emoji: string; label: string; cls: string }> = {
  'hb-light': { emoji: '✏️', label: 'Crayon HB (très léger)', cls: 'bg-sky-50 text-sky-900 border-sky-200' },
  '2b-outline': { emoji: '🖊️', label: 'Crayon 2B / Feutre fin', cls: 'bg-slate-100 text-slate-900 border-slate-300' },
  '2b-shading': { emoji: '🌑', label: 'Crayon 2B + Estompe', cls: 'bg-violet-50 text-violet-900 border-violet-200' },
  crosshatch: { emoji: '✒️', label: 'Hachures croisées (2B/4B)', cls: 'bg-purple-100 text-purple-950 border-purple-300' },
  'eraser-highlight': { emoji: '✨', label: 'Pointe de gomme / Blanc', cls: 'bg-cyan-50 text-cyan-900 border-cyan-200' },
  color: { emoji: '🎨', label: 'Crayon couleur / Feutre', cls: 'bg-amber-50 text-amber-900 border-amber-200' },
};

function inferPaperTool(phase: StepPhase): PaperToolHint {
  switch (phase) {
    case 'shapes':
      return 'hb-light';
    case 'structure':
    case 'details':
      return '2b-outline';
    case 'texture':
      return 'hb-light';
    case 'shading':
      return '2b-shading';
    case 'highlights':
      return 'eraser-highlight';
    case 'personalize':
      return 'color';
  }
}

export function LessonStudio({
  lesson,
  initialMode,
  onBack,
  onLessonComplete,
  onSaveJournalEntry,
}: LessonStudioProps) {
  const { grade } = useGrade();
  const { playClick, playMerge, playWin } = useSound();

  const canvasRef = useRef<DrawingCanvasHandle | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [drawMode, setDrawMode] = useState<'screen' | 'paper'>(
    () => (lesson.recommendedMode === 'paper' ? 'paper' : (initialMode ?? 'screen')),
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [guideOpacity, setGuideOpacity] = useState(0.55);
  const [animKey, setAnimKey] = useState(0);
  const [animPlaying, setAnimPlaying] = useState(true);
  const [animSpeed, setAnimSpeed] = useState<0.5 | 1 | 1.5 | 2>(1);
  const [showReference, setShowReference] = useState(() => lesson.recommendedMode === 'paper');

  // Options dédiées au Mode Papier (tablette compagnon)
  const [highlightActiveStep, setHighlightActiveStep] = useState(true);
  const [zoomToActiveStep, setZoomToActiveStep] = useState(false);
  const [paperShowGrid, setPaperShowGrid] = useState(false);
  const [showConstruction, setShowConstruction] = useState(true);
  const [loopAnim, setLoopAnim] = useState(false);
  const [paperFullscreen, setPaperFullscreen] = useState(false);

  const [strokes, setStrokes] = useState<UserStroke[]>([]);
  const [feedbackData, setFeedbackData] = useState<{
    report: FeedbackReport;
    imageDataUrl: string;
    source: 'lesson' | 'paper';
  } | null>(null);
  const [savedToJournal, setSavedToJournal] = useState(false);

  const currentStep = lesson.steps[stepIdx];
  const isLastStep = stepIdx === lesson.steps.length - 1;
  const activePaperToolKey = currentStep.paperTool ?? inferPaperTool(currentStep.phase);
  const activePaperTool = PAPER_TOOL_META[activePaperToolKey];

  const previousGuideStrokes = lesson.steps
    .slice(0, stepIdx)
    .flatMap((s) => s.strokes);

  const speakInstruction = (text: string) => {
    playClick();
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'fr-FR';
      utter.rate = 0.96;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore speech synthesis errors
    }
  };

  const goToStep = (next: number) => {
    const clamped = Math.max(0, Math.min(lesson.steps.length - 1, next));
    if (clamped !== stepIdx) {
      playMerge(clamped > stepIdx ? 32 : 8);
      setStepIdx(clamped);
      setAnimKey((k) => k + 1);
      setAnimPlaying(true);
    }
  };

  const handleReplayAnim = () => {
    playClick();
    setAnimKey((k) => k + 1);
    setAnimPlaying(true);
  };

  const cycleSpeed = () => {
    playClick();
    setAnimSpeed((s) => (s === 0.5 ? 1 : s === 1 ? 1.5 : s === 1.5 ? 2 : 0.5));
  };

  // Raccourcis clavier (pratique avec clavier ou télécommande tablette)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (feedbackData) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToStep(stepIdx + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToStep(stepIdx - 1);
      } else if (e.key === ' ') {
        e.preventDefault();
        handleReplayAnim();
      } else if (e.key === 'Escape' && paperFullscreen) {
        setPaperFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleFinishScreenDrawing = async () => {
    const rawUrl = canvasRef.current?.exportDataUrl(true) ?? '';
    const compressed = rawUrl ? await compressImageDataUrl(rawUrl) : '';
    const allTargetStrokes = lesson.steps.flatMap((s) => s.strokes);
    const hasShading = lesson.steps.some((s) => s.phase === 'shading');
    const report = evaluateDrawing(strokes, allTargetStrokes, {
      isYoungerGrade: grade === '1re',
      hasShading,
    });

    playWin();
    try {
      confetti({
        particleCount: report.stars === 3 ? 110 : 65,
        spread: 75,
        origin: { y: 0.55 },
      });
    } catch {
      // Ignore confetti errors
    }

    onLessonComplete(lesson.id, report.stars, report.score);
    setSavedToJournal(false);
    setFeedbackData({ report, imageDataUrl: compressed, source: 'lesson' });
  };

  const completePaperLesson = (imageDataUrl: string, headline: string) => {
    const paperReport: FeedbackReport = {
      stars: 3,
      score: 96,
      headline,
      strengths: [
        'Super travail sur une vraie feuille comme un vrai artiste !',
        lesson.difficulty >= 4
          ? 'Tu viens de relever un défi de niveau Maître avec ombres et détails !'
          : 'Continue d’observer les proportions et la direction de la lumière.',
      ],
      tip: lesson.personalizePrompt,
      metrics: { coverage: 96, precision: 93, proportions: 95 },
    };
    playWin();
    try {
      confetti({ particleCount: 100, spread: 80, origin: { y: 0.55 } });
    } catch {
      // Ignore
    }
    setPaperFullscreen(false);
    onLessonComplete(lesson.id, 3, 96);
    setSavedToJournal(false);
    setFeedbackData({ report: paperReport, imageDataUrl, source: 'paper' });
  };

  const handlePaperPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      const compressed = await compressImageDataUrl(dataUrl, 600, 460, 0.8);
      completePaperLesson(compressed, 'Bravo pour ton dessin sur papier ! 🖍️');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveToJournal = (customTitle: string, overrideImage?: string) => {
    if (!feedbackData) return;
    playWin();
    const imgToSave = overrideImage ?? feedbackData.imageDataUrl;
    const entry: JournalEntry = {
      id: `journal-${Date.now()}`,
      title: customTitle,
      createdAt: Date.now(),
      source: feedbackData.source,
      lessonId: lesson.id,
      imageDataUrl: imgToSave,
      replayStrokes: feedbackData.source === 'lesson' ? strokes.slice(0, 140) : undefined,
      stars: feedbackData.report.stars,
      feedbackSummary: feedbackData.report.headline,
      stickers: [],
      note: '',
      familyCompliments: [],
    };
    onSaveJournalEntry(entry);
    setSavedToJournal(true);
  };

  const paperToolbarButtons = (
    <div className="flex flex-wrap items-center justify-center gap-1.5">
      <button
        type="button"
        onClick={() => {
          playClick();
          setHighlightActiveStep((v) => !v);
        }}
        className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-extrabold border transition ${
          highlightActiveStep
            ? 'bg-orange-500 text-white border-orange-500 shadow-2xs'
            : 'bg-white text-amber-900 border-amber-200 hover:bg-amber-50'
        }`}
      >
        <Focus className="h-3.5 w-3.5" />
        <span>{highlightActiveStep ? 'Focus étape' : 'Rendu réel'}</span>
      </button>
      <button
        type="button"
        onClick={() => {
          playClick();
          setZoomToActiveStep((v) => !v);
        }}
        className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-extrabold border transition ${
          zoomToActiveStep
            ? 'bg-violet-500 text-white border-violet-500 shadow-2xs'
            : 'bg-white text-amber-900 border-amber-200 hover:bg-amber-50'
        }`}
      >
        <ZoomIn className="h-3.5 w-3.5" />
        <span>Zoom étape</span>
      </button>
      <button
        type="button"
        onClick={() => {
          playClick();
          setPaperShowGrid((v) => !v);
        }}
        className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-extrabold border transition ${
          paperShowGrid
            ? 'bg-sky-500 text-white border-sky-500 shadow-2xs'
            : 'bg-white text-amber-900 border-amber-200 hover:bg-amber-50'
        }`}
      >
        <Grid3X3 className="h-3.5 w-3.5" />
        <span>Grille 4×4</span>
      </button>
      <button
        type="button"
        onClick={() => {
          playClick();
          setShowConstruction((v) => !v);
        }}
        className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-extrabold border transition ${
          showConstruction
            ? 'bg-sky-100 text-sky-900 border-sky-300'
            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
        }`}
      >
        {showConstruction ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
        <span>Guides bleus</span>
      </button>
      <button
        type="button"
        onClick={() => {
          playClick();
          setLoopAnim((v) => !v);
        }}
        className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-extrabold border transition ${
          loopAnim
            ? 'bg-emerald-500 text-white border-emerald-500 shadow-2xs'
            : 'bg-white text-amber-900 border-amber-200 hover:bg-amber-50'
        }`}
      >
        <Repeat className="h-3.5 w-3.5" />
        <span>Boucle</span>
      </button>
      <button
        type="button"
        onClick={() => {
          playClick();
          setPaperFullscreen((v) => !v);
        }}
        className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-extrabold border transition ${
          paperFullscreen
            ? 'bg-amber-950 text-white border-amber-950'
            : 'bg-amber-100 text-amber-950 border-amber-300 hover:bg-amber-200'
        }`}
      >
        {paperFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
        <span>{paperFullscreen ? 'Réduire' : 'Plein écran'}</span>
      </button>
    </div>
  );

  // Vue plein écran tablette dédiée au Mode Papier
  if (drawMode === 'paper' && paperFullscreen) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-[#FFFDF5] p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-white px-3 py-2 shadow-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-500 text-xs font-black text-white">
              {stepIdx + 1}
            </span>
            <div className="min-w-0">
              <p className="font-display text-sm sm:text-base font-bold text-amber-950 truncate">
                {lesson.emoji} {lesson.title} — {currentStep.title}
              </p>
              <p className="text-[11px] font-bold text-amber-800/80 truncate">
                {currentStep.instruction}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span className={`hidden sm:inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-extrabold ${activePaperTool.cls}`}>
              {activePaperTool.emoji} {activePaperTool.label}
            </span>
            <button
              type="button"
              onClick={handleReplayAnim}
              className="flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-extrabold text-amber-950"
            >
              <RotateCcw className="h-4 w-4" />
              Rejouer
            </button>
            <button
              type="button"
              onClick={cycleSpeed}
              className="rounded-xl border border-amber-200 bg-white px-2.5 py-1.5 text-xs font-black text-orange-600"
            >
              {animSpeed}×
            </button>
            <button
              type="button"
              onClick={() => setPaperFullscreen(false)}
              className="flex items-center gap-1 rounded-xl bg-amber-950 px-3 py-1.5 text-xs font-extrabold text-white"
            >
              <Minimize2 className="h-4 w-4" />
              Quitter
            </button>
          </div>
        </div>

        <div className="my-2 flex-1 min-h-0 flex items-center justify-center">
          <div className="relative h-full w-full max-w-4xl aspect-square max-h-full rounded-3xl border-2 border-amber-200 bg-white p-3 shadow-inner flex items-center justify-center">
            <LessonPreviewSvg
              lesson={lesson}
              upToStep={stepIdx}
              animateStepIndex={stepIdx}
              animKey={animKey}
              playing={animPlaying}
              speed={animSpeed}
              hideConstruction={!showConstruction}
              highlightActiveStep={highlightActiveStep}
              showGrid={paperShowGrid}
              zoomToActiveStep={zoomToActiveStep}
              loop={loopAnim}
              showLightIndicator={Boolean(lesson.lightDirection)}
              className="h-full w-full"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-white px-3 py-2 shadow-xs">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => goToStep(stepIdx - 1)}
            className="flex items-center gap-1 rounded-2xl bg-amber-100 px-5 py-2.5 text-sm font-extrabold text-amber-950 disabled:opacity-40"
          >
            <ChevronLeft className="h-5 w-5" />
            Précédent
          </button>

          <div className="hidden lg:block">{paperToolbarButtons}</div>

          {!isLastStep ? (
            <button
              type="button"
              onClick={() => goToStep(stepIdx + 1)}
              className="flex items-center gap-1 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-2.5 text-sm font-extrabold text-white shadow-sm"
            >
              Suivant ({stepIdx + 2}/{lesson.steps.length})
              <ChevronRight className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => completePaperLesson('', 'Bravo, tu as terminé ton chef-d’œuvre sur papier ! 🏆')}
              className="flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-2.5 text-sm font-extrabold text-white shadow-sm"
            >
              <CheckCircle2 className="h-5 w-5" />
              J’ai terminé sur papier !
            </button>
          )}
        </div>
        <div className="mt-1.5 lg:hidden">{paperToolbarButtons}</div>
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-5xl flex-col gap-3">
      {/* Barre supérieure de leçon */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-white/95 px-3 py-2.5 shadow-xs">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              playClick();
              onBack();
            }}
            className="flex items-center gap-1 rounded-xl bg-amber-100 px-3 py-1.5 text-xs font-extrabold text-amber-950 hover:bg-amber-200 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Parcours
          </button>
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-amber-950 leading-tight">
              {lesson.emoji} {lesson.title}
            </h2>
            <p className="text-[11px] font-bold text-amber-800/70">
              Étape {stepIdx + 1} / {lesson.steps.length} ·{' '}
              <span className="text-orange-600">{PHASE_LABELS[currentStep.phase] ?? 'Étape'}</span>
              {lesson.difficulty === 4 && (
                <span className="ml-1.5 rounded-full bg-gradient-to-r from-amber-500 to-rose-500 px-2 py-0.5 text-[10px] font-black text-white">
                  👑 Maître
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Sélecteur Mode Écran / Mode Papier */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-amber-100 p-1 border border-amber-200">
            <button
              type="button"
              onClick={() => {
                playClick();
                setDrawMode('screen');
              }}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold transition ${
                drawMode === 'screen'
                  ? 'bg-white text-orange-600 shadow-xs'
                  : 'text-amber-900/75'
              }`}
            >
              <Tablet className="h-3.5 w-3.5" />
              Écran
            </button>
            <button
              type="button"
              onClick={() => {
                playClick();
                setDrawMode('paper');
              }}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold transition ${
                drawMode === 'paper'
                  ? 'bg-white text-orange-600 shadow-xs'
                  : 'text-amber-900/75'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              Papier
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              playClick();
              setShowReference((v) => !v);
            }}
            className={`flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-extrabold border transition ${
              showReference
                ? 'bg-sky-500 text-white border-sky-500'
                : 'bg-sky-50 text-sky-900 border-sky-200 hover:bg-sky-100'
            }`}
          >
            {showReference ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            Modèle final
          </button>
        </div>
      </div>

      {/* Barre de progression des étapes */}
      <div className="flex items-center gap-1.5 px-1">
        {lesson.steps.map((st, idx) => (
          <button
            key={`${st.title}-${idx}`}
            type="button"
            onClick={() => goToStep(idx)}
            title={`Étape ${idx + 1} : ${st.title}`}
            className={`h-2.5 flex-1 rounded-full transition-all ${
              idx < stepIdx
                ? 'bg-emerald-400'
                : idx === stepIdx
                  ? 'bg-orange-500 ring-2 ring-orange-200'
                  : 'bg-amber-200/80 hover:bg-amber-300'
            }`}
          />
        ))}
      </div>

      {/* Carte d'instruction de l'étape active */}
      <div className="flex flex-col gap-2 rounded-2xl border-2 border-orange-200/90 bg-gradient-to-r from-amber-50 to-orange-50/70 p-3.5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex-1 min-w-[220px]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-orange-500 text-xs font-black text-white">
                {stepIdx + 1}
              </span>
              <h3 className="font-display text-base sm:text-lg font-bold text-amber-950">
                {currentStep.title}
              </h3>
              <button
                type="button"
                title="Écouter la consigne"
                onClick={() => speakInstruction(`${currentStep.title}. ${currentStep.instruction}`)}
                className="rounded-lg bg-white/90 p-1.5 text-orange-600 shadow-2xs hover:bg-white transition"
              >
                <Volume2 className="h-4 w-4" />
              </button>
              <span
                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-extrabold ${activePaperTool.cls} ${
                  drawMode === 'paper' ? 'ring-1 ring-amber-300' : 'opacity-85'
                }`}
              >
                {activePaperTool.emoji} {activePaperTool.label}
              </span>
            </div>
            <p className="mt-1 text-sm font-bold text-amber-950/90">
              {currentStep.instruction}
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-xs font-bold text-amber-800/85">
              <Lightbulb className="h-3.5 w-3.5 shrink-0 text-amber-500" />
              <span>Astuce : {currentStep.tip}</span>
            </p>
          </div>

          {/* Contrôles d'animation & opacité */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                playClick();
                setAnimPlaying((p) => !p);
              }}
              className="flex items-center gap-1 rounded-xl bg-white px-2.5 py-1.5 text-xs font-extrabold text-amber-950 border border-amber-200 hover:bg-amber-50"
            >
              {animPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {animPlaying ? 'Pause' : 'Lire'}
            </button>
            <button
              type="button"
              onClick={handleReplayAnim}
              className="flex items-center gap-1 rounded-xl bg-white px-2.5 py-1.5 text-xs font-extrabold text-amber-950 border border-amber-200 hover:bg-amber-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Rejouer
            </button>
            <button
              type="button"
              onClick={cycleSpeed}
              className="rounded-xl bg-white px-2.5 py-1.5 text-xs font-black text-orange-600 border border-amber-200 hover:bg-amber-50"
            >
              {animSpeed}×
            </button>

            {drawMode === 'screen' && (
              <label className="flex items-center gap-1.5 rounded-xl bg-white px-2.5 py-1.5 text-xs font-extrabold text-amber-900 border border-amber-200">
                <span>Calque</span>
                <input
                  type="range"
                  min={0}
                  max={0.9}
                  step={0.05}
                  value={guideOpacity}
                  onChange={(e) => setGuideOpacity(Number(e.target.value))}
                  className="w-16 accent-orange-500"
                />
              </label>
            )}
          </div>
        </div>
      </div>

      {/* Zone principale : Écran ou Papier (+ Aperçu référence optionnel) */}
      <div className={`grid gap-3 ${showReference ? 'grid-cols-1 lg:grid-cols-[1fr_250px]' : 'grid-cols-1'}`}>
        <div className={drawMode === 'screen' ? 'block' : 'hidden'}>
          <DrawingCanvas
            ref={canvasRef}
            previousGuideStrokes={previousGuideStrokes}
            activeGuideStrokes={currentStep.strokes}
            guideOpacity={guideOpacity}
            animateActiveStepKey={animKey}
            animationPlaying={animPlaying}
            animationSpeed={animSpeed}
            onStrokesChange={setStrokes}
          />
        </div>

        {drawMode === 'paper' && (
          /* Mode Papier : Démonstration géante tablette + outils pros + import photo */
          <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-amber-200 bg-[#FFFDF5] p-3 sm:p-4 shadow-inner">
            {paperToolbarButtons}

            <div className="w-full max-w-2xl aspect-square max-h-[66vh] rounded-2xl bg-white border border-amber-100 p-2 sm:p-3 shadow-xs">
              <LessonPreviewSvg
                lesson={lesson}
                upToStep={stepIdx}
                animateStepIndex={stepIdx}
                animKey={animKey}
                playing={animPlaying}
                speed={animSpeed}
                hideConstruction={!showConstruction}
                highlightActiveStep={highlightActiveStep}
                showGrid={paperShowGrid}
                zoomToActiveStep={zoomToActiveStep}
                loop={loopAnim}
                showLightIndicator={Boolean(lesson.lightDirection)}
              />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-bold text-amber-900/75">
              <span>Astuce : utilise les flèches ← → pour changer d’étape et Espace pour rejouer le trait !</span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handlePaperPhotoUpload}
              className="hidden"
            />
          </div>
        )}

        {/* Panneau Modèle final + Matériel conseillé */}
        {showReference && (
          <div className="flex flex-col gap-2.5 rounded-3xl border-2 border-sky-200 bg-sky-50/70 p-3">
            <p className="text-xs font-black uppercase tracking-wider text-sky-900">
              Modèle final
            </p>
            <div className="aspect-square w-full rounded-2xl bg-white border border-sky-100 p-2">
              <LessonPreviewSvg
                lesson={lesson}
                hideConstruction
                showLightIndicator={Boolean(lesson.lightDirection)}
              />
            </div>

            {lesson.paperSupplies && lesson.paperSupplies.length > 0 && (
              <div className="rounded-xl bg-white/95 p-2.5 border border-sky-100">
                <p className="text-[11px] font-black text-sky-800 mb-1.5">
                  🧰 Matériel conseillé
                </p>
                <div className="flex flex-wrap gap-1">
                  {lesson.paperSupplies.map((sup) => (
                    <span
                      key={sup}
                      className="rounded-lg bg-sky-50 px-2 py-0.5 text-[10px] font-extrabold text-sky-900 border border-sky-100"
                    >
                      {sup}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-xl bg-white/90 p-2.5 text-xs font-bold text-sky-950 border border-sky-100">
              <p className="flex items-center gap-1 font-black text-sky-700 mb-0.5">
                <Sparkles className="h-3.5 w-3.5" />
                Touche personnelle
              </p>
              {lesson.personalizePrompt}
            </div>
          </div>
        )}
      </div>

      {/* Navigation d'étapes + Validation finale */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-white/95 px-3.5 py-2.5 shadow-xs">
        <button
          type="button"
          disabled={stepIdx === 0}
          onClick={() => goToStep(stepIdx - 1)}
          className="flex items-center gap-1 rounded-xl bg-amber-100 px-4 py-2 text-sm font-extrabold text-amber-950 hover:bg-amber-200 disabled:opacity-40 transition"
        >
          <ChevronLeft className="h-4 w-4" />
          Étape précédente
        </button>

        {isLastStep && (
          <p className="hidden md:flex items-center gap-1.5 text-xs font-extrabold text-fuchsia-700">
            <Sparkles className="h-4 w-4" />
            {lesson.personalizePrompt}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2">
          {!isLastStep ? (
            <button
              type="button"
              onClick={() => goToStep(stepIdx + 1)}
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-2 text-sm font-extrabold text-white shadow-sm hover:brightness-105 active:scale-95 transition"
            >
              Étape suivante
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : drawMode === 'screen' ? (
            <button
              type="button"
              onClick={handleFinishScreenDrawing}
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-2 text-sm font-extrabold text-white shadow-md hover:brightness-105 active:scale-95 transition"
            >
              <CheckCircle2 className="h-4 w-4" />
              J’ai fini ! Voir mon bilan
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500 px-4 py-2 text-sm font-extrabold text-white shadow-md hover:brightness-105 active:scale-95 transition"
              >
                <Camera className="h-4 w-4" />
                Photographier mon dessin
              </button>
              <button
                type="button"
                onClick={() =>
                  completePaperLesson('', 'Bravo, tu as terminé ton dessin sur papier ! 🏆')
                }
                className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2 text-sm font-extrabold text-white shadow-md hover:brightness-105 active:scale-95 transition"
              >
                <CheckCircle2 className="h-4 w-4" />
                J’ai terminé sur papier !
              </button>
            </>
          )}
        </div>
      </div>

      {/* Modale de feedback */}
      {feedbackData && (
        <FeedbackModal
          lesson={lesson}
          report={feedbackData.report}
          imageDataUrl={feedbackData.imageDataUrl}
          userStrokes={feedbackData.source === 'lesson' ? strokes : []}
          onClose={() => {
            setFeedbackData(null);
            onBack();
          }}
          onRetry={() => {
            setFeedbackData(null);
            setStepIdx(0);
            setAnimKey((k) => k + 1);
            canvasRef.current?.clear();
          }}
          onSaveToJournal={handleSaveToJournal}
          savedToJournal={savedToJournal}
        />
      )}
    </div>
  );
}
