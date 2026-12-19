import { useState } from 'react';
import { Award, BookOpen, Star, Trophy } from 'lucide-react';
import { computeBadges, loadRecordsSummary } from '../utils/recordsStore';

interface RecordsPageProps {
  onOpenDictation: () => void;
  onSelectGame: (gameId: string) => void;
}

export function RecordsPage({ onOpenDictation, onSelectGame }: RecordsPageProps) {
  const [summary] = useState(() => loadRecordsSummary());
  const badges = computeBadges(summary);
  const unlockedCount = badges.filter((b) => b.unlocked).length;

  const cards = [
    {
      id: '2048',
      icon: '🐣',
      title: '2048',
      value: `${Math.max(summary.best2048_3, summary.best2048_4, summary.best2048_5)} pts`,
      detail: `3×3: ${summary.best2048_3} · 4×4: ${summary.best2048_4} · 5×5: ${summary.best2048_5}`,
      bg: 'bg-amber-50 border-amber-200',
    },
    {
      id: 'motherload',
      icon: '⛏️',
      title: 'Mini-Motherload',
      value: `${summary.motherloadDepth} m`,
      detail: `💰 ${summary.motherloadMoney} $ · 🤖 ${summary.motherloadRobots} robot${summary.motherloadRobots > 1 ? 's' : ''}`,
      bg: 'bg-orange-50 border-orange-200',
    },
    {
      id: 'piano-tiles',
      icon: '🎹',
      title: 'Piano',
      value: `${summary.pianoStars} ⭐`,
      detail: `Meilleur score : ${summary.pianoBestScore} pts`,
      bg: 'bg-fuchsia-50 border-fuchsia-200',
    },
    {
      id: 'snake',
      icon: '🐍',
      title: 'Serpent Coloré',
      value: `${summary.snakeBest} 🍎`,
      detail: 'Record de fruits mangés',
      bg: 'bg-emerald-50 border-emerald-200',
    },
    {
      id: 'dino-jump',
      icon: '🦖',
      title: 'Dino Jump',
      value: `${summary.dinoBest} pts`,
      detail: 'Record de distance & étoiles',
      bg: 'bg-sky-50 border-sky-200',
    },
    {
      id: 'simon',
      icon: '🎵',
      title: 'Simon Dit',
      value: `${summary.simonBest} notes`,
      detail: 'Plus longue séquence retenue',
      bg: 'bg-yellow-50 border-yellow-200',
    },
    {
      id: 'draw-academy',
      icon: '✏️',
      title: 'À Toi de Dessiner',
      value: `${summary.drawTotalStars} ⭐`,
      detail: `${summary.drawLessonsCompleted} leçon${summary.drawLessonsCompleted > 1 ? 's' : ''} · ${summary.drawJournalCount} dans le carnet`,
      bg: 'bg-pink-50 border-pink-200',
    },
  ];

  return (
    <div className="flex w-full max-w-4xl flex-col gap-5">
      {/* En-tête */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-gradient-to-r from-amber-400 via-orange-400 to-pink-400 p-5 text-white shadow-lg">
        <div className="flex items-center gap-3.5">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/25 text-3xl backdrop-blur-xs">
            🏆
          </div>
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold">
              Mes Records & Trophées
            </h2>
            <p className="text-xs sm:text-sm font-bold text-white/90">
              {unlockedCount} / {badges.length} badges débloqués sur cette tablette !
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenDictation}
          className="flex h-12 items-center gap-2 rounded-2xl bg-white px-4 font-display text-sm font-bold text-amber-950 shadow-sm hover:bg-amber-50 active:scale-95 transition"
        >
          <BookOpen className="h-4 w-4 text-purple-600" />
          Mots de dictée ({summary.dictationCount})
        </button>
      </div>

      {/* Grille des records */}
      <section className="space-y-2.5">
        <h3 className="flex items-center gap-2 font-display text-xl font-bold text-amber-950">
          <Trophy className="h-5 w-5 text-amber-500" />
          Meilleurs scores
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {cards.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onSelectGame(c.id)}
              className={`flex items-center gap-3.5 rounded-2xl p-4 text-left border-2 shadow-xs hover:brightness-98 active:scale-[0.98] transition ${c.bg}`}
            >
              <span className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-white text-3xl shadow-xs">
                {c.icon}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold uppercase tracking-wider text-amber-900/65">
                  {c.title}
                </p>
                <p className="font-display text-2xl font-bold text-amber-950 leading-tight">
                  {c.value}
                </p>
                <p className="text-[11px] font-bold text-amber-900/70 truncate">{c.detail}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Badges / Trophées */}
      <section className="space-y-2.5">
        <h3 className="flex items-center gap-2 font-display text-xl font-bold text-amber-950">
          <Award className="h-5 w-5 text-purple-600" />
          Album de Badges ({unlockedCount}/{badges.length})
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {badges.map((b) => (
            <div
              key={b.id}
              className={`flex flex-col items-center rounded-2xl p-3.5 text-center border-2 transition ${
                b.unlocked
                  ? 'bg-white border-amber-300 shadow-sm'
                  : 'bg-stone-100/70 border-stone-200 opacity-55 grayscale'
              }`}
            >
              <span className="text-4xl mb-1.5">{b.icon}</span>
              <p className="font-display text-sm font-bold text-amber-950 leading-tight">
                {b.title}
              </p>
              <p className="mt-1 text-[11px] font-semibold text-amber-900/70 leading-snug">
                {b.description}
              </p>
              {b.unlocked && (
                <span className="mt-2 inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-800">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-500" /> Débloqué
                </span>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
