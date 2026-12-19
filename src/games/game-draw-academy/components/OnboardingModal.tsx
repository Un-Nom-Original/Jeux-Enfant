import { useState } from 'react';
import { Check, Sparkles, X } from 'lucide-react';
import { DRAW_COURSES } from '../lessons';
import type { ArtistProfile, DrawCourseId } from '../types';

interface OnboardingModalProps {
  profile: ArtistProfile;
  onSave: (favoriteCourses: DrawCourseId[], skillLevel: 1 | 2 | 3 | 4) => void;
  onClose?: () => void;
}

const LEVEL_OPTIONS: Array<{ level: 1 | 2 | 3 | 4; emoji: string; title: string; desc: string }> = [
  {
    level: 1,
    emoji: '🌱',
    title: 'Débutant',
    desc: 'Je commence ! Des formes simples et des guides bien visibles.',
  },
  {
    level: 2,
    emoji: '🎨',
    title: 'Explorateur',
    desc: 'J’aime déjà dessiner et je veux apprendre les animaux et personnages.',
  },
  {
    level: 3,
    emoji: '🌟',
    title: 'Jeune Artiste',
    desc: 'Je suis prêt(e) pour les ombres, la 3D et les poses dynamiques !',
  },
  {
    level: 4,
    emoji: '👑',
    title: 'Maître',
    desc: 'Dessins complexes, très détaillés et ombrés — idéal sur papier !',
  },
];

export function OnboardingModal({ profile, onSave, onClose }: OnboardingModalProps) {
  const [selectedCourses, setSelectedCourses] = useState<DrawCourseId[]>(
    profile.favoriteCourses.length > 0 ? profile.favoriteCourses : ['basics', 'animals'],
  );
  const [level, setLevel] = useState<1 | 2 | 3 | 4>(profile.skillLevel);

  const toggleCourse = (id: DrawCourseId) => {
    setSelectedCourses((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((c) => c !== id) : prev;
      }
      return [...prev, id];
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-amber-950/50 p-3 backdrop-blur-xs">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border-2 border-amber-200 bg-[#FFFDF8] p-4 sm:p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-400 to-pink-500 text-xl shadow-sm">
              ✏️
            </span>
            <div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-amber-950">
                Ton parcours de dessin sur mesure !
              </h3>
              <p className="text-xs font-bold text-amber-800/75">
                Toutes les leçons sont débloquées — choisis ce que tu préfères dessiner.
              </p>
            </div>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-amber-100 p-2 text-amber-900 hover:bg-amber-200"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Question 1 : Thèmes préférés */}
        <div className="mt-3">
          <p className="text-xs font-black uppercase tracking-wider text-amber-800/75 mb-1.5">
            1. Qu’as-tu envie de dessiner en premier ?
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {DRAW_COURSES.map((course) => {
              const active = selectedCourses.includes(course.id);
              const isMaster = course.id === 'masterclass';
              return (
                <button
                  key={course.id}
                  type="button"
                  onClick={() => toggleCourse(course.id)}
                  className={`relative flex ${isMaster ? 'col-span-2 flex-row items-center gap-2.5' : 'flex-col items-start gap-1'} rounded-2xl border-2 p-2.5 text-left transition ${
                    active
                      ? 'border-orange-500 bg-orange-50 shadow-xs'
                      : 'border-amber-200/80 bg-white hover:bg-amber-50/50'
                  }`}
                >
                  {active && (
                    <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-orange-500 text-white">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                  <span className="text-xl">{course.emoji}</span>
                  <div>
                    <span className="block font-display text-sm font-bold text-amber-950 leading-tight">
                      {course.title}
                    </span>
                    {isMaster && (
                      <span className="block text-[10px] font-bold text-amber-900/70">
                        {course.subtitle}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Question 2 : Niveau */}
        <div className="mt-4">
          <p className="text-xs font-black uppercase tracking-wider text-amber-800/75 mb-2">
            2. Quel est ton niveau aujourd’hui ?
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {LEVEL_OPTIONS.map((opt) => {
              const active = level === opt.level;
              return (
                <button
                  key={opt.level}
                  type="button"
                  onClick={() => setLevel(opt.level)}
                  className={`flex flex-col items-start gap-1 rounded-2xl border-2 p-3 text-left transition ${
                    active
                      ? 'border-fuchsia-500 bg-fuchsia-50 shadow-xs'
                      : 'border-amber-200/80 bg-white hover:bg-amber-50/50'
                  }`}
                >
                  <span className="text-2xl">{opt.emoji}</span>
                  <span className="font-display text-sm font-bold text-amber-950">
                    {opt.title}
                  </span>
                  <span className="text-[11px] font-bold text-amber-900/70 leading-snug">
                    {opt.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={() => onSave(selectedCourses, level)}
            className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-pink-500 px-6 py-2.5 font-display text-base font-bold text-white shadow-md hover:brightness-105 active:scale-95 transition"
          >
            <Sparkles className="h-4 w-4" />
            C’est parti, je dessine !
          </button>
        </div>
      </div>
    </div>
  );
}
