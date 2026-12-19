import { useMemo, useState } from 'react';
import { FileText, Flame, Play, SlidersHorizontal, Sparkles, Star, Tablet, Trophy } from 'lucide-react';
import { useSound } from '../../../context/SoundContext';
import { DRAW_COURSES, DRAW_LESSONS, getCourseMeta } from '../lessons';
import type { ArtistProfile, DrawCourseId, DrawLesson } from '../types';
import { LessonPreviewSvg } from './LessonPreviewSvg';

interface CoursesHubProps {
  profile: ArtistProfile;
  onStartLesson: (lesson: DrawLesson, mode?: 'screen' | 'paper') => void;
  onChangePreferredMode: (mode: 'screen' | 'paper') => void;
  onOpenOnboarding: () => void;
}

const DIFF_LABELS: Record<1 | 2 | 3 | 4, { label: string; cls: string }> = {
  1: { label: 'Débutant', cls: 'bg-emerald-100 text-emerald-800' },
  2: { label: 'Intermédiaire', cls: 'bg-amber-100 text-amber-900' },
  3: { label: 'Artiste', cls: 'bg-violet-100 text-violet-900' },
  4: { label: 'Maître', cls: 'bg-gradient-to-r from-amber-500 to-rose-500 text-white shadow-2xs' },
};

export function CoursesHub({
  profile,
  onStartLesson,
  onChangePreferredMode,
  onOpenOnboarding,
}: CoursesHubProps) {
  const { playClick } = useSound();
  const [selectedCourse, setSelectedCourse] = useState<'all' | DrawCourseId>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [paperOnly, setPaperOnly] = useState(false);

  const preferredMode = profile.preferredMode ?? 'screen';

  const completedCount = Object.keys(profile.completedLessons).length;
  const totalStars = Object.values(profile.completedLessons).reduce(
    (sum, item) => sum + item.bestStars,
    0,
  );
  const maxStars = DRAW_LESSONS.length * 3;
  const paperLessonCount = useMemo(
    () => DRAW_LESSONS.filter((l) => l.recommendedMode === 'paper').length,
    [],
  );

  // Prochaine leçon recommandée selon les thèmes favoris & niveau
  const recommendedLesson = useMemo(() => {
    const uncompleted = DRAW_LESSONS.filter((l) => !profile.completedLessons[l.id]);
    const pool = uncompleted.length > 0 ? uncompleted : DRAW_LESSONS;
    const sorted = [...pool].sort((a, b) => {
      if (preferredMode === 'paper') {
        const aP = a.recommendedMode === 'paper' ? 0 : 1;
        const bP = b.recommendedMode === 'paper' ? 0 : 1;
        if (aP !== bP) return aP - bP;
      }
      const aFav = profile.favoriteCourses.includes(a.courseId) ? 0 : 1;
      const bFav = profile.favoriteCourses.includes(b.courseId) ? 0 : 1;
      if (aFav !== bFav) return aFav - bFav;
      const aDiff = Math.abs(a.difficulty - profile.skillLevel);
      const bDiff = Math.abs(b.difficulty - profile.skillLevel);
      return aDiff - bDiff;
    });
    return sorted[0] ?? DRAW_LESSONS[0];
  }, [profile, preferredMode]);

  const filteredLessons = useMemo(() => {
    return DRAW_LESSONS.filter((l) => {
      if (selectedCourse !== 'all' && l.courseId !== selectedCourse) return false;
      if (selectedDifficulty !== 0 && l.difficulty !== selectedDifficulty) return false;
      if (paperOnly && l.recommendedMode !== 'paper') return false;
      return true;
    });
  }, [selectedCourse, selectedDifficulty, paperOnly]);

  const recCourse = getCourseMeta(recommendedLesson.courseId);

  return (
    <div className="flex w-full flex-col gap-4">
      {/* Bannière Recommandation + Statistiques */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.55fr_1fr]">
        {/* Carte Prochaine Leçon Recommandée */}
        <div
          className={`flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-br ${recCourse.gradient} p-4 text-white shadow-md`}
        >
          <div className="flex-1 min-w-[200px] space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/25 px-2.5 py-0.5 text-[11px] font-black backdrop-blur-xs">
                <Sparkles className="h-3 w-3" />
                Recommandé · {recCourse.title}
              </span>
              {recommendedLesson.recommendedMode === 'paper' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-950/35 px-2 py-0.5 text-[10px] font-black">
                  📄 Idéal papier
                </span>
              )}
            </div>
            <h3 className="font-display text-2xl font-bold leading-tight">
              {recommendedLesson.emoji} {recommendedLesson.title}
            </h3>
            <p className="text-xs font-bold text-white/90">
              {recommendedLesson.steps.length} étapes guidées · ~{recommendedLesson.durationMin} min ·{' '}
              {recommendedLesson.skills.join(' · ')}
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  onStartLesson(
                    recommendedLesson,
                    recommendedLesson.recommendedMode ?? preferredMode,
                  );
                }}
                className="flex items-center gap-1.5 rounded-2xl bg-white px-4 py-2 font-display text-sm font-bold text-amber-950 shadow-sm hover:bg-amber-50 active:scale-95 transition"
              >
                <Play className="h-4 w-4 fill-orange-500 text-orange-500" />
                Commencer cette leçon
              </button>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  onOpenOnboarding();
                }}
                className="flex items-center gap-1 rounded-2xl bg-white/20 px-3 py-2 text-xs font-extrabold text-white hover:bg-white/30 transition"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Mon profil
              </button>
            </div>
          </div>

          <div className="h-28 w-28 shrink-0 rounded-2xl bg-white/95 p-2 shadow-inner">
            <LessonPreviewSvg lesson={recommendedLesson} hideConstruction />
          </div>
        </div>

        {/* Carte Progression, Série & Mode préféré */}
        <div className="flex flex-col justify-between gap-2.5 rounded-3xl border-2 border-amber-200 bg-white/95 p-4 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
                <Flame className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[11px] font-extrabold uppercase text-amber-800/70">
                  Série créative
                </p>
                <p className="font-display text-xl font-bold text-amber-950">
                  {profile.streakDays} jour{profile.streakDays > 1 ? 's' : ''}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
                <Trophy className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[11px] font-extrabold uppercase text-amber-800/70">
                  Étoiles
                </p>
                <p className="font-display text-xl font-bold text-amber-950">
                  {totalStars} / {maxStars}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-2xl bg-amber-50/90 px-3 py-1.5 border border-amber-100">
            <span className="text-[11px] font-black text-amber-900">Mode préféré :</span>
            <div className="inline-flex rounded-xl bg-amber-100 p-0.5">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  onChangePreferredMode('screen');
                }}
                className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition ${
                  preferredMode === 'screen'
                    ? 'bg-white text-orange-600 shadow-2xs'
                    : 'text-amber-900/75'
                }`}
              >
                <Tablet className="h-3 w-3" />
                Écran
              </button>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  onChangePreferredMode('paper');
                }}
                className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition ${
                  preferredMode === 'paper'
                    ? 'bg-white text-orange-600 shadow-2xs'
                    : 'text-amber-900/75'
                }`}
              >
                <FileText className="h-3 w-3" />
                Papier
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs font-extrabold text-amber-900">
              <span>Progression des cours</span>
              <span>
                {completedCount} / {DRAW_LESSONS.length} leçons
              </span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-amber-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-orange-400 to-pink-500 transition-all duration-500"
                style={{ width: `${Math.round((completedCount / DRAW_LESSONS.length) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Filtres de parcours */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              playClick();
              setSelectedCourse('all');
            }}
            className={`rounded-2xl px-3.5 py-1.5 text-xs font-extrabold transition ${
              selectedCourse === 'all'
                ? 'bg-amber-950 text-white shadow-xs'
                : 'bg-white text-amber-900 border border-amber-200 hover:bg-amber-50'
            }`}
          >
            ✨ Tous ({DRAW_LESSONS.length})
          </button>
          <button
            type="button"
            onClick={() => {
              playClick();
              setPaperOnly((v) => !v);
            }}
            className={`rounded-2xl px-3 py-1.5 text-xs font-extrabold border transition ${
              paperOnly
                ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                : 'bg-sky-50 text-sky-900 border-sky-200 hover:bg-sky-100'
            }`}
          >
            📄 Défis Papier ({paperLessonCount})
          </button>
          {DRAW_COURSES.map((course) => {
            const active = selectedCourse === course.id;
            return (
              <button
                key={course.id}
                type="button"
                onClick={() => {
                  playClick();
                  setSelectedCourse(course.id);
                }}
                className={`rounded-2xl px-3 py-1.5 text-xs font-extrabold transition ${
                  active
                    ? 'bg-orange-500 text-white shadow-xs'
                    : 'bg-white text-amber-900 border border-amber-200 hover:bg-amber-50'
                }`}
              >
                {course.emoji} {course.title}
              </button>
            );
          })}
        </div>

        {/* Filtre de difficulté */}
        <div className="inline-flex rounded-xl bg-amber-100/90 p-1 border border-amber-200">
          {[
            { v: 0 as const, label: 'Tous', title: 'Tous les niveaux' },
            { v: 1 as const, label: '🌱', title: 'Débutant' },
            { v: 2 as const, label: '🎨', title: 'Intermédiaire' },
            { v: 3 as const, label: '🌟', title: 'Artiste' },
            { v: 4 as const, label: '👑', title: 'Maître (haut niveau)' },
          ].map((item) => (
            <button
              key={item.v}
              type="button"
              title={item.title}
              onClick={() => {
                playClick();
                setSelectedDifficulty(item.v);
              }}
              className={`rounded-lg px-2.5 py-1 text-xs font-extrabold transition ${
                selectedDifficulty === item.v
                  ? 'bg-white text-orange-600 shadow-2xs'
                  : 'text-amber-900/75'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grille des leçons */}
      {filteredLessons.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-amber-200 bg-white/70 py-10 px-4 text-center">
          <p className="font-display text-lg font-bold text-amber-950">
            Aucun dessin ne correspond à ces filtres
          </p>
          <button
            type="button"
            onClick={() => {
              playClick();
              setSelectedCourse('all');
              setSelectedDifficulty(0);
              setPaperOnly(false);
            }}
            className="rounded-xl bg-orange-500 px-4 py-1.5 text-xs font-extrabold text-white"
          >
            Afficher tous les dessins
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredLessons.map((lesson) => {
            const course = getCourseMeta(lesson.courseId);
            const completion = profile.completedLessons[lesson.id];
            const diff = DIFF_LABELS[lesson.difficulty];

            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => {
                  playClick();
                  onStartLesson(lesson, lesson.recommendedMode ?? preferredMode);
                }}
                className="group flex flex-col overflow-hidden rounded-3xl border-2 border-amber-200/90 bg-white text-left shadow-xs hover:border-orange-400 hover:shadow-md active:scale-[0.99] transition"
              >
                {/* Aperçu vectoriel du dessin */}
                <div className="relative flex h-44 w-full items-center justify-center bg-[#FFFDF5] p-3 border-b border-amber-100">
                  <div className="h-36 w-36 transition-transform duration-300 group-hover:scale-105">
                    <LessonPreviewSvg lesson={lesson} hideConstruction />
                  </div>

                  <span
                    className={`absolute left-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-black ${diff.cls}`}
                  >
                    {lesson.difficulty === 4 ? '👑 Maître' : diff.label}
                  </span>

                  {lesson.recommendedMode === 'paper' && (
                    <span className="absolute bottom-2 right-2.5 rounded-full bg-sky-100 border border-sky-200 px-2 py-0.5 text-[10px] font-black text-sky-900">
                      📄 Idéal papier
                    </span>
                  )}

                  {/* Étoiles obtenues */}
                  <div className="absolute right-2.5 top-2.5 flex items-center gap-0.5 rounded-full bg-white/90 px-2 py-0.5 shadow-2xs border border-amber-100">
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className={`h-3.5 w-3.5 ${
                          completion && n <= completion.bestStars
                            ? 'fill-amber-400 text-amber-500'
                            : 'text-amber-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Détails */}
                <div className="flex flex-1 flex-col justify-between gap-2 p-3.5">
                  <div>
                    <span
                      className={`inline-block rounded-lg px-2 py-0.5 text-[10px] font-black ${course.badgeBg} ${course.badgeText}`}
                    >
                      {course.emoji} {course.title}
                    </span>
                    <h4 className="mt-1 font-display text-lg font-bold text-amber-950">
                      {lesson.emoji} {lesson.title}
                    </h4>
                    <p className="text-[11px] font-bold text-amber-800/75">
                      {lesson.steps.length} étapes · ~{lesson.durationMin} min
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1 pt-1">
                    {lesson.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg bg-amber-50 px-2 py-0.5 text-[10px] font-extrabold text-amber-900/80 border border-amber-100"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
