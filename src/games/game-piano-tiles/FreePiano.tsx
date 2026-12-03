import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useSound } from '../../context/SoundContext';
import { pianoSynth } from './pianoSynth';

const WHITE_KEYS = [
  { label: 'Do', midi: 60, color: 'from-rose-400 to-rose-500' },
  { label: 'Ré', midi: 62, color: 'from-orange-400 to-orange-500' },
  { label: 'Mi', midi: 64, color: 'from-amber-400 to-amber-500' },
  { label: 'Fa', midi: 65, color: 'from-emerald-400 to-emerald-500' },
  { label: 'Sol', midi: 67, color: 'from-sky-400 to-sky-500' },
  { label: 'La', midi: 69, color: 'from-indigo-400 to-indigo-500' },
  { label: 'Si', midi: 71, color: 'from-purple-400 to-purple-500' },
  { label: 'Do', midi: 72, color: 'from-pink-400 to-pink-500' },
];

const BLACK_KEYS: Array<{ label: string; midi: number; leftPct: number }> = [
  { label: 'Do#', midi: 61, leftPct: 9.2 },
  { label: 'Ré#', midi: 63, leftPct: 21.7 },
  { label: 'Fa#', midi: 66, leftPct: 46.7 },
  { label: 'Sol#', midi: 68, leftPct: 59.2 },
  { label: 'La#', midi: 70, leftPct: 71.7 },
];

interface FreePianoProps {
  onBack: () => void;
}

export function FreePiano({ onBack }: FreePianoProps) {
  const { playClick } = useSound();
  const [activeMidis, setActiveMidis] = useState<Set<number>>(() => new Set());
  const [lastNote, setLastNote] = useState<string>('Touche les touches pour inventer ta mélodie !');

  const pressKey = (midi: number, label: string) => {
    pianoSynth.playNote(midi);
    setLastNote(`🎵 ${label}`);
    setActiveMidis((prev) => {
      const next = new Set(prev);
      next.add(midi);
      return next;
    });
    window.setTimeout(() => {
      setActiveMidis((prev) => {
        const next = new Set(prev);
        next.delete(midi);
        return next;
      });
    }, 180);
  };

  return (
    <div className="flex w-full max-w-3xl flex-col gap-4 rounded-3xl bg-gradient-to-b from-[#13092B] via-[#1C0D3F] to-[#0E0720] p-4 sm:p-6 text-white shadow-2xl border-2 border-fuchsia-500/30">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            playClick();
            onBack();
          }}
          className="flex h-11 items-center gap-1.5 rounded-2xl bg-white/10 px-4 font-display text-sm font-bold text-white hover:bg-white/20 active:scale-95 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Mélodies
        </button>

        <h2 className="font-display text-2xl font-bold text-amber-300">
          🎹 Piano Libre
        </h2>

        <span className="rounded-xl bg-white/10 px-3 py-1.5 font-display text-sm font-bold text-cyan-200">
          {lastNote}
        </span>
      </div>

      {/* Clavier 1 octave complète multi-touch */}
      <div
        style={{ touchAction: 'none' }}
        className="relative h-64 sm:h-72 w-full rounded-3xl bg-slate-950 p-2.5 select-none shadow-inner border-2 border-white/15"
      >
        <div className="grid h-full w-full grid-cols-8 gap-1.5">
          {WHITE_KEYS.map((k) => {
            const lit = activeMidis.has(k.midi);
            return (
              <button
                key={k.midi}
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  pressKey(k.midi, k.label);
                }}
                className={`flex h-full flex-col items-center justify-end rounded-2xl pb-4 border-b-8 font-display text-lg sm:text-xl font-bold text-white transition-transform ${
                  lit
                    ? `bg-gradient-to-b ${k.color} brightness-125 scale-[0.97] border-white/60`
                    : `bg-gradient-to-b ${k.color} border-black/30 hover:brightness-110`
                }`}
              >
                {k.label}
              </button>
            );
          })}
        </div>

        {/* Touches noires (dièses) */}
        {BLACK_KEYS.map((bk) => {
          const lit = activeMidis.has(bk.midi);
          return (
            <button
              key={bk.midi}
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                pressKey(bk.midi, bk.label);
              }}
              style={{ left: `${bk.leftPct}%`, width: '8.5%' }}
              className={`absolute top-2.5 h-[56%] rounded-b-2xl border-b-6 font-display text-xs font-bold text-white shadow-lg transition-transform ${
                lit
                  ? 'bg-slate-600 border-cyan-300 scale-[0.97]'
                  : 'bg-slate-900 border-black hover:bg-slate-800'
              }`}
            >
              <span className="absolute bottom-2 inset-x-0 text-center opacity-70">{bk.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
