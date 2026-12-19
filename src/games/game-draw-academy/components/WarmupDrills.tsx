import { useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { CheckCircle2, Lightbulb, RotateCcw, Star } from 'lucide-react';
import { useSound } from '../../../context/SoundContext';
import { evaluateDrill, getDrillTargetStrokes } from '../geometry';
import { ARTIST_TIPS, SKILL_DRILLS } from '../lessons';
import type { ArtistProfile, SkillDrillId, UserStroke } from '../types';
import { DrawingCanvas, type DrawingCanvasHandle } from './DrawingCanvas';

interface WarmupDrillsProps {
  profile: ArtistProfile;
  onDrillComplete: (drillId: SkillDrillId, score: number) => void;
}

export function WarmupDrills({ profile, onDrillComplete }: WarmupDrillsProps) {
  const { playClick, playWin } = useSound();
  const canvasRef = useRef<DrawingCanvasHandle | null>(null);

  const [activeDrill, setActiveDrill] = useState<SkillDrillId>('lines');
  const [strokes, setStrokes] = useState<UserStroke[]>([]);
  const [result, setResult] = useState<{ score: number; stars: 1 | 2 | 3; message: string } | null>(null);

  const drillMeta = SKILL_DRILLS.find((d) => d.id === activeDrill) ?? SKILL_DRILLS[0];
  const targetStrokes = getDrillTargetStrokes(activeDrill);

  const handleSelectDrill = (id: SkillDrillId) => {
    playClick();
    setActiveDrill(id);
    setResult(null);
    canvasRef.current?.clear();
  };

  const handleEvaluate = () => {
    const res = evaluateDrill(activeDrill, strokes);
    setResult(res);
    onDrillComplete(activeDrill, res.score);
    if (res.stars >= 2) {
      playWin();
      try {
        confetti({ particleCount: 55, spread: 65, origin: { y: 0.6 } });
      } catch {
        // Ignore
      }
    } else {
      playClick();
    }
  };

  return (
    <div className="flex w-full flex-col gap-5">
      {/* Sélecteur des 4 échauffements */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {SKILL_DRILLS.map((drill) => {
          const active = drill.id === activeDrill;
          const best = profile.drillBestScores[drill.id];
          return (
            <button
              key={drill.id}
              type="button"
              onClick={() => handleSelectDrill(drill.id)}
              className={`flex flex-col items-start gap-1 rounded-2xl border-2 p-3 text-left transition ${
                active
                  ? 'border-orange-500 bg-orange-50 shadow-sm'
                  : `${drill.accentBg} hover:brightness-98`
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <span className="text-2xl">{drill.emoji}</span>
                {best !== undefined && (
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-black text-amber-900 shadow-2xs">
                    {best}%
                  </span>
                )}
              </div>
              <p className="font-display text-sm font-bold text-amber-950">{drill.title}</p>
              <p className="text-[11px] font-bold text-amber-900/70 leading-snug">
                {drill.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Zone de pratique interactive */}
      <div className="rounded-3xl border-2 border-amber-200 bg-white/95 p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-xl font-bold text-amber-950">
              {drillMeta.emoji} Atelier : {drillMeta.title}
            </h3>
            <p className="text-xs sm:text-sm font-bold text-amber-900/80">
              {drillMeta.instruction}
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-xs font-bold text-orange-700">
              <Lightbulb className="h-3.5 w-3.5" />
              {drillMeta.tip}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playClick();
                setResult(null);
                canvasRef.current?.clear();
              }}
              className="flex items-center gap-1 rounded-xl bg-amber-100 px-3 py-2 text-xs font-extrabold text-amber-950 hover:bg-amber-200 transition"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Effacer
            </button>
            <button
              type="button"
              onClick={handleEvaluate}
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2 text-xs sm:text-sm font-extrabold text-white shadow-sm hover:brightness-105 active:scale-95 transition"
            >
              <CheckCircle2 className="h-4 w-4" />
              Vérifier mon geste
            </button>
          </div>
        </div>

        {result && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3].map((n) => (
                  <Star
                    key={n}
                    className={`h-5 w-5 ${
                      n <= result.stars ? 'fill-amber-400 text-amber-500' : 'text-emerald-200'
                    }`}
                  />
                ))}
              </div>
              <span className="font-display text-sm font-bold text-emerald-950">
                Score : {result.score}% — {result.message}
              </span>
            </div>
          </div>
        )}

        <DrawingCanvas
          ref={canvasRef}
          key={activeDrill}
          previousGuideStrokes={targetStrokes}
          guideOpacity={0.85}
          defaultTool={activeDrill === 'shading' ? 'shader' : 'pencil-2b'}
          onStrokesChange={setStrokes}
          compactToolbar
          aspectClass="aspect-[16/10]"
        />
      </div>

      {/* Fiches Astuces d'Artiste */}
      <section className="space-y-2.5">
        <h3 className="font-display text-xl font-bold text-amber-950">
          💡 Les 6 secrets des grands artistes
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ARTIST_TIPS.map((tip) => (
            <div
              key={tip.id}
              className={`rounded-2xl border-2 p-3.5 shadow-2xs ${tip.colorClass}`}
            >
              <div className="flex items-center gap-2">
                <span className="text-2xl">{tip.emoji}</span>
                <h4 className="font-display text-base font-bold text-amber-950 leading-tight">
                  {tip.title}
                </h4>
              </div>
              <p className="mt-1.5 text-xs font-extrabold text-amber-900/90">{tip.summary}</p>
              <p className="mt-1 text-xs font-medium text-amber-950/75 leading-relaxed">
                {tip.details}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
