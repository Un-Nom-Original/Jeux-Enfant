import { useState } from 'react';
import { BookHeart, Compass, Dumbbell, Palette } from 'lucide-react';
import { useSound } from '../../context/SoundContext';
import {
  addJournalEntry,
  deleteJournalEntry,
  loadArtistProfile,
  loadJournalEntries,
  recordDrillScore,
  recordLessonResult,
  saveArtistProfile,
  updateJournalEntry,
} from './storage';
import type { ArtistProfile, DrawCourseId, DrawLesson, JournalEntry, SkillDrillId } from './types';
import { ArtJournal } from './components/ArtJournal';
import { CoursesHub } from './components/CoursesHub';
import { LessonStudio } from './components/LessonStudio';
import { OnboardingModal } from './components/OnboardingModal';
import { PlaygroundStudio } from './components/PlaygroundStudio';
import { WarmupDrills } from './components/WarmupDrills';

type ActiveTab = 'courses' | 'drills' | 'playground' | 'journal';

export function GameDrawAcademy() {
  const { playClick } = useSound();

  const [profile, setProfile] = useState<ArtistProfile>(() => loadArtistProfile());
  const [journal, setJournal] = useState<JournalEntry[]>(() => loadJournalEntries());
  const [activeTab, setActiveTab] = useState<ActiveTab>('courses');
  const [activeLesson, setActiveLesson] = useState<DrawLesson | null>(null);
  const [activeLessonMode, setActiveLessonMode] = useState<'screen' | 'paper' | undefined>(undefined);
  const [showOnboarding, setShowOnboarding] = useState<boolean>(() => !loadArtistProfile().onboarded);

  const handleSaveOnboarding = (favoriteCourses: DrawCourseId[], skillLevel: 1 | 2 | 3 | 4) => {
    playClick();
    const next: ArtistProfile = {
      ...profile,
      onboarded: true,
      favoriteCourses,
      skillLevel,
    };
    saveArtistProfile(next);
    setProfile(next);
    setShowOnboarding(false);
  };

  const handleChangePreferredMode = (mode: 'screen' | 'paper') => {
    setProfile((prev) => {
      const next: ArtistProfile = { ...prev, preferredMode: mode };
      saveArtistProfile(next);
      return next;
    });
  };

  const handleLessonComplete = (lessonId: string, stars: 1 | 2 | 3, score: number) => {
    setProfile((prev) => recordLessonResult(prev, lessonId, stars, score));
  };

  const handleDrillComplete = (drillId: SkillDrillId, score: number) => {
    setProfile((prev) => recordDrillScore(prev, drillId, score));
  };

  const handleAddJournalEntry = (entry: JournalEntry) => {
    setJournal(addJournalEntry(entry));
  };

  const handleUpdateJournalEntry = (
    id: string,
    updater: (entry: JournalEntry) => JournalEntry,
  ) => {
    setJournal(updateJournalEntry(id, updater));
  };

  const handleDeleteJournalEntry = (id: string) => {
    setJournal(deleteJournalEntry(id));
  };

  // Si une leçon est ouverte, afficher le studio plein cadre
  if (activeLesson) {
    return (
      <LessonStudio
        lesson={activeLesson}
        initialMode={activeLessonMode}
        onBack={() => {
          setActiveLesson(null);
          setActiveLessonMode(undefined);
        }}
        onLessonComplete={handleLessonComplete}
        onSaveJournalEntry={handleAddJournalEntry}
      />
    );
  }

  const tabs: Array<{ id: ActiveTab; label: string; icon: typeof Compass; badge?: number }> = [
    { id: 'courses', label: 'Parcours', icon: Compass },
    { id: 'drills', label: 'Échauffement', icon: Dumbbell },
    { id: 'playground', label: 'Atelier Libre', icon: Palette },
    { id: 'journal', label: 'Mon Carnet', icon: BookHeart, badge: journal.length },
  ];

  return (
    <div className="flex w-full max-w-5xl flex-col gap-4">
      {/* En-tête + Navigation 4 onglets */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-amber-950">
            ✏️ À Toi de Dessiner
          </h2>
          <p className="text-xs sm:text-sm font-bold text-amber-800/75">
            Apprends à dessiner étape par étape, sur écran ou sur papier — tout est débloqué !
          </p>
        </div>

        <nav className="flex flex-wrap items-center gap-1 rounded-2xl border border-amber-200 bg-amber-100/80 p-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  playClick();
                  setActiveTab(tab.id);
                }}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs sm:text-sm font-extrabold transition ${
                  active
                    ? 'bg-white text-orange-600 shadow-xs'
                    : 'text-amber-900/80 hover:text-amber-950'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span className="rounded-full bg-fuchsia-500 px-1.5 py-0.2 text-[10px] font-black text-white">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Contenu de l'onglet actif */}
      {activeTab === 'courses' && (
        <CoursesHub
          profile={profile}
          onStartLesson={(lesson, mode) => {
            setActiveLessonMode(mode);
            setActiveLesson(lesson);
          }}
          onChangePreferredMode={handleChangePreferredMode}
          onOpenOnboarding={() => setShowOnboarding(true)}
        />
      )}

      {activeTab === 'drills' && (
        <WarmupDrills profile={profile} onDrillComplete={handleDrillComplete} />
      )}

      {activeTab === 'playground' && (
        <PlaygroundStudio onSaveJournalEntry={handleAddJournalEntry} />
      )}

      {activeTab === 'journal' && (
        <ArtJournal
          entries={journal}
          onAddEntry={handleAddJournalEntry}
          onUpdateEntry={handleUpdateJournalEntry}
          onDeleteEntry={handleDeleteJournalEntry}
        />
      )}

      {/* Onboarding personnalisé */}
      {showOnboarding && (
        <OnboardingModal
          profile={profile}
          onSave={handleSaveOnboarding}
          onClose={profile.onboarded ? () => setShowOnboarding(false) : undefined}
        />
      )}
    </div>
  );
}

export default GameDrawAcademy;
