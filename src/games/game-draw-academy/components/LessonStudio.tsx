import { useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Tablet,
  FileText,
  Volume2,
} from 'lucide-react';
import { useGrade } from '../../../context/GradeContext';
import { useSound } from '../../../context/SoundContext';
import { evaluateDrawing } from '../geometry';
import { compressImageDataUrl } from '../storage';
import type { DrawLesson, FeedbackReport, JournalEntry, UserStroke } from '../types';
import { DrawingCanvas, type DrawingCanvasHandle } from './DrawingCanvas';
import { FeedbackModal } from './FeedbackModal';
import { LessonPreviewSvg } from './LessonPreviewSvg';

interface LessonStudioProps {
  lesson: DrawLesson;
  onBack: () => void;
  onLessonComplete: (lessonId: string, stars: 1 | 2 | 3, score: number) => void;
  onSaveJournalEntry: (entry: JournalEntry) => void;
}

const PHASE_LABELS: Record<string, string> = {
  shapes: 'Formes guides',
  structure: 'Contours',
  details: 'Détails',
  shading: 'Ombrage & 3D',
  personalize: 'Touche perso',
};

export function LessonStudio({
  lesson,
  onBack,
  onLessonComplete,
  onSaveJournalEntry,
}: LessonStudioProps) {
  const { grade } = useGrade();
  const { playClick, playMerge, playWin } = useSound();

  const canvasRef = useRef<DrawingCanvasHandle | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [drawMode, setDrawMode] = useState<'screen' | 'paper'>('screen');
  const [stepIdx, setStepIdx] = useState(0);
  const [guideOpacity, setGuideOpacity] = useState(0.55);
  const [animKey, setAnimKey] = useState(0);
  const [animPlaying, setAnimPlaying] = useState(true);
  const [animSpeed, setAnimSpeed] = useState<0.5 | 1 | 1.5>(1);
  const [showReference, setShowReference] = useState(false);

  const [strokes, setStrokes] = useState<UserStroke[]>([]);
  const [feedbackData, setFeedbackData] = useState<{
    report: FeedbackReport;
    imageDataUrl: string;
    source: 'lesson' | 'paper';
  } | null>(null);
  const [savedToJournal, setSavedToJournal] = useState(false);

  const currentStep = lesson.steps[stepIdx];
  const isLastStep = stepIdx === lesson.steps.length - 1;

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

  const handlePaperPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      const compressed = await compressImageDataUrl(dataUrl, 600, 460, 0.8);
      const paperReport: FeedbackReport = {
        stars: 3,
        score: 95,
        headline: 'Bravo pour ton dessin sur papier ! 🖍️',
        strengths: [
          'Super travail sur une vraie feuille comme un vrai artiste !',
          'Tu peux utiliser le curseur « Modèle » pour comparer tes proportions.',
        ],
        tip: lesson.personalizePrompt,
        metrics: { coverage: 95, precision: 92, proportions: 95 },
      };
      playWin();
      try {
        confetti({ particleCount: 90, spread: 75, origin: { y: 0.55 } });
      } catch {
        // Ignore
      }
      onLessonComplete(lesson.id, 3, 95);
      setSavedToJournal(false);
      setFeedbackData({ report: paperReport, imageDataUrl: compressed, source: 'paper' });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveToJournal = (customTitle: string) => {
    if (!feedbackData) return;
    playWin();
    const entry: JournalEntry = {
      id: `journal-${Date.now()}`,
      title: customTitle,
      createdAt: Date.now(),
      source: feedbackData.source,
      lessonId: lesson.id,
      imageDataUrl: feedbackData.imageDataUrl,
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
            key={st.title}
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
            <div className="flex items-center gap-2">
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
              onClick={() => {
                playClick();
                setAnimSpeed((s) => (s === 0.5 ? 1 : s === 1 ? 1.5 : 0.5));
              }}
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
      <div className={`grid gap-3 ${showReference ? 'grid-cols-1 lg:grid-cols-[1fr_240px]' : 'grid-cols-1'}`}>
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
          /* Mode Papier : Démonstration géante animée + import photo */
          <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-amber-200 bg-[#FFFDF5] p-4 shadow-inner">
            <div className="w-full max-w-md aspect-square max-h-[52vh] rounded-2xl bg-white border border-amber-100 p-3 shadow-xs">
              <LessonPreviewSvg
                lesson={lesson}
                upToStep={stepIdx}
                animateStepIndex={stepIdx}
                animKey={animKey}
                playing={animPlaying}
                speed={animSpeed}
              />
            </div>
            <p className="text-center text-xs font-bold text-amber-900/80 max-w-md">
              Dessine tranquillement sur ta vraie feuille de papier en suivant l’animation ci-dessus.
              Quand tu as fini toutes les étapes, prends ton dessin en photo pour l’ajouter à ton Carnet !
            </p>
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

        {/* Panneau Modèle final */}
        {showReference && (
          <div className="flex flex-col gap-2 rounded-3xl border-2 border-sky-200 bg-sky-50/70 p-3">
            <p className="text-xs font-black uppercase tracking-wider text-sky-900">
              Modèle final
            </p>
            <div className="aspect-square w-full rounded-2xl bg-white border border-sky-100 p-2">
              <LessonPreviewSvg lesson={lesson} hideConstruction />
            </div>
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

        <div className="flex items-center gap-2">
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
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500 px-5 py-2 text-sm font-extrabold text-white shadow-md hover:brightness-105 active:scale-95 transition"
            >
              <Camera className="h-4 w-4" />
              Photographier / Importer mon dessin
            </button>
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
