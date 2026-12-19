import { useEffect, useRef, useState } from 'react';
import { BookHeart, Dices, Download, Film, Sparkles, X } from 'lucide-react';
import { useSound } from '../../../context/SoundContext';
import { PLAYGROUND_PROMPTS } from '../lessons';
import { compressImageDataUrl } from '../storage';
import type { JournalEntry, PaperStyle, UserStroke } from '../types';
import {
  DrawingCanvas,
  renderStrokeOnCtx,
  type DrawingCanvasHandle,
} from './DrawingCanvas';

interface PlaygroundStudioProps {
  onSaveJournalEntry: (entry: JournalEntry) => void;
}

const PAPER_OPTIONS: Array<{ id: PaperStyle; label: string }> = [
  { id: 'sketchbook', label: 'Carnet' },
  { id: 'plain', label: 'Blanc' },
  { id: 'grid', label: 'Quadrillé' },
  { id: 'dots', label: 'Pointillé' },
];

export function PlaygroundStudio({ onSaveJournalEntry }: PlaygroundStudioProps) {
  const { playClick, playWin } = useSound();
  const canvasRef = useRef<DrawingCanvasHandle | null>(null);
  const timelapseRef = useRef<HTMLCanvasElement | null>(null);

  const [paperStyle, setPaperStyle] = useState<PaperStyle>('sketchbook');
  const [promptIdx, setPromptIdx] = useState<number>(() =>
    Math.floor(Math.random() * PLAYGROUND_PROMPTS.length),
  );
  const [title, setTitle] = useState('');
  const [strokes, setStrokes] = useState<UserStroke[]>([]);
  const [savedNotice, setSavedNotice] = useState(false);
  const [showTimelapse, setShowTimelapse] = useState(false);

  const handleNextPrompt = () => {
    playClick();
    setPromptIdx((i) => (i + 1) % PLAYGROUND_PROMPTS.length);
  };

  const handleSaveToJournal = async () => {
    const raw = canvasRef.current?.exportDataUrl(true);
    if (!raw) return;
    const compressed = await compressImageDataUrl(raw);
    playWin();
    const entry: JournalEntry = {
      id: `free-${Date.now()}`,
      title: title.trim() || 'Dessin libre',
      createdAt: Date.now(),
      source: 'playground',
      imageDataUrl: compressed,
      replayStrokes: strokes.slice(0, 160),
      stickers: [],
      note: '',
      familyCompliments: [],
    };
    onSaveJournalEntry(entry);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  const handleDownloadPng = () => {
    const url = canvasRef.current?.exportDataUrl(true);
    if (!url) return;
    playClick();
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(title.trim() || 'mon-dessin').replace(/\s+/g, '-').toLowerCase()}.png`;
    a.click();
  };

  useEffect(() => {
    if (!showTimelapse || strokes.length === 0) return;
    const canvas = timelapseRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cancelled = false;
    let sIdx = 0;
    let pIdx = 1;

    const frame = () => {
      if (cancelled) return;
      ctx.fillStyle = '#FFFDF5';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < sIdx; i++) {
        renderStrokeOnCtx(ctx, strokes[i], canvas.width, canvas.height);
      }
      if (sIdx < strokes.length) {
        renderStrokeOnCtx(ctx, strokes[sIdx], canvas.width, canvas.height, pIdx);
        pIdx += 3;
        if (pIdx >= strokes[sIdx].points.length) {
          sIdx++;
          pIdx = 1;
        }
        requestAnimationFrame(frame);
      }
    };

    const id = requestAnimationFrame(frame);
    return () => {
      cancelled = true;
      cancelAnimationFrame(id);
    };
  }, [showTimelapse, strokes]);

  return (
    <div className="flex w-full flex-col gap-3">
      {/* Bannière Idée Créative + Papier */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border-2 border-fuchsia-200 bg-gradient-to-r from-fuchsia-50 via-pink-50 to-amber-50 p-3.5 shadow-xs">
        <div className="flex items-center gap-2.5 flex-1 min-w-[230px]">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white text-xl shadow-2xs">
            ✨
          </span>
          <div>
            <p className="text-[11px] font-black uppercase tracking-wider text-fuchsia-700">
              Idée créative du moment
            </p>
            <p className="font-display text-sm sm:text-base font-bold text-amber-950">
              {PLAYGROUND_PROMPTS[promptIdx]}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleNextPrompt}
            className="flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-extrabold text-fuchsia-700 border border-fuchsia-200 hover:bg-fuchsia-50 transition"
          >
            <Dices className="h-4 w-4" />
            Autre idée
          </button>

          <div className="inline-flex rounded-xl bg-white p-0.5 border border-amber-200">
            {PAPER_OPTIONS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  playClick();
                  setPaperStyle(p.id);
                }}
                className={`rounded-lg px-2.5 py-1 text-xs font-extrabold transition ${
                  paperStyle === p.id
                    ? 'bg-orange-500 text-white shadow-2xs'
                    : 'text-amber-900/75 hover:bg-amber-50'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Canevas libre */}
      <DrawingCanvas
        ref={canvasRef}
        paperStyle={paperStyle}
        defaultTool="brush"
        onStrokesChange={setStrokes}
      />

      {/* Actions de sauvegarde & Time-Lapse */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-white/95 p-3 shadow-xs">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Donne un titre à ton dessin..."
          className="flex-1 min-w-[180px] rounded-xl border border-amber-200 bg-amber-50/40 px-3 py-2 text-sm font-bold text-amber-950 outline-none focus:ring-2 focus:ring-orange-300"
        />

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={strokes.length === 0}
            onClick={() => {
              playClick();
              setShowTimelapse(true);
            }}
            className="flex items-center gap-1.5 rounded-xl bg-violet-100 px-3.5 py-2 text-xs font-extrabold text-violet-900 hover:bg-violet-200 disabled:opacity-40 transition"
          >
            <Film className="h-4 w-4" />
            Time-Lapse
          </button>

          <button
            type="button"
            disabled={strokes.length === 0}
            onClick={handleDownloadPng}
            className="flex items-center gap-1.5 rounded-xl bg-sky-100 px-3.5 py-2 text-xs font-extrabold text-sky-900 hover:bg-sky-200 disabled:opacity-40 transition"
          >
            <Download className="h-4 w-4" />
            PNG
          </button>

          <button
            type="button"
            disabled={strokes.length === 0}
            onClick={handleSaveToJournal}
            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500 px-4 py-2 text-xs sm:text-sm font-extrabold text-white shadow-sm hover:brightness-105 disabled:opacity-40 active:scale-95 transition"
          >
            <BookHeart className="h-4 w-4" />
            {savedNotice ? 'Enregistré dans le Carnet !' : 'Sauvegarder au Carnet'}
          </button>
        </div>
      </div>

      {/* Modale Time-Lapse */}
      {showTimelapse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-amber-950/50 p-3 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl border-2 border-violet-200 bg-white p-4 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <h4 className="flex items-center gap-1.5 font-display text-lg font-bold text-amber-950">
                <Sparkles className="h-5 w-5 text-violet-500" />
                Replay Time-Lapse de ton dessin
              </h4>
              <button
                type="button"
                onClick={() => setShowTimelapse(false)}
                className="rounded-xl bg-amber-100 p-1.5 text-amber-900 hover:bg-amber-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <canvas
              ref={timelapseRef}
              width={520}
              height={390}
              className="w-full aspect-[4/3] rounded-2xl border-2 border-amber-200 bg-[#FFFDF5]"
            />
          </div>
        </div>
      )}
    </div>
  );
}
