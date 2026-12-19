import type {
  ArtistProfile,
  DrawCourseId,
  FamilyCompliment,
  JournalEntry,
  PlacedSticker,
  SkillDrillId,
} from './types';

export const DRAW_PROFILE_KEY = 'jeux-enfant:draw-academy:profile:v1';
export const DRAW_JOURNAL_KEY = 'jeux-enfant:draw-academy:journal:v1';

const MAX_JOURNAL_ENTRIES = 24;

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayIso(): string {
  const dt = new Date();
  dt.setDate(dt.getDate() - 1);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createDefaultProfile(): ArtistProfile {
  return {
    onboarded: false,
    favoriteCourses: ['basics', 'animals'],
    skillLevel: 1,
    streakDays: 0,
    lastDrawDate: null,
    completedLessons: {},
    drillBestScores: {},
  };
}

export function loadArtistProfile(): ArtistProfile {
  try {
    const raw = localStorage.getItem(DRAW_PROFILE_KEY);
    if (!raw) return createDefaultProfile();
    const parsed = JSON.parse(raw) as Partial<ArtistProfile>;
    const validLevel: 1 | 2 | 3 | 4 =
      parsed.skillLevel === 1 ||
      parsed.skillLevel === 2 ||
      parsed.skillLevel === 3 ||
      parsed.skillLevel === 4
        ? parsed.skillLevel
        : 1;
    const validMode: 'screen' | 'paper' =
      parsed.preferredMode === 'paper' ? 'paper' : 'screen';
    return {
      ...createDefaultProfile(),
      ...parsed,
      skillLevel: validLevel,
      preferredMode: validMode,
      completedLessons: parsed.completedLessons ?? {},
      drillBestScores: parsed.drillBestScores ?? {},
      favoriteCourses:
        Array.isArray(parsed.favoriteCourses) && parsed.favoriteCourses.length > 0
          ? (parsed.favoriteCourses as DrawCourseId[])
          : ['basics', 'animals'],
    };
  } catch {
    return createDefaultProfile();
  }
}

export function saveArtistProfile(profile: ArtistProfile): void {
  try {
    localStorage.setItem(DRAW_PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors
  }
}

export function touchStreak(profile: ArtistProfile): ArtistProfile {
  const today = getTodayIso();
  if (profile.lastDrawDate === today) return profile;
  const yesterday = getYesterdayIso();
  const nextStreak = profile.lastDrawDate === yesterday ? profile.streakDays + 1 : 1;
  return {
    ...profile,
    streakDays: nextStreak,
    lastDrawDate: today,
  };
}

export function recordLessonResult(
  profile: ArtistProfile,
  lessonId: string,
  stars: 1 | 2 | 3,
  score: number,
): ArtistProfile {
  const prev = profile.completedLessons[lessonId];
  const updated = touchStreak({
    ...profile,
    completedLessons: {
      ...profile.completedLessons,
      [lessonId]: {
        lessonId,
        bestStars: prev ? (Math.max(prev.bestStars, stars) as 1 | 2 | 3) : stars,
        bestScore: prev ? Math.max(prev.bestScore, score) : score,
        completedCount: (prev?.completedCount ?? 0) + 1,
        lastCompletedAt: Date.now(),
      },
    },
  });
  saveArtistProfile(updated);
  return updated;
}

export function recordDrillScore(
  profile: ArtistProfile,
  drillId: SkillDrillId,
  score: number,
): ArtistProfile {
  const prev = profile.drillBestScores[drillId] ?? 0;
  const updated = touchStreak({
    ...profile,
    drillBestScores: {
      ...profile.drillBestScores,
      [drillId]: Math.max(prev, score),
    },
  });
  saveArtistProfile(updated);
  return updated;
}

export function loadJournalEntries(): JournalEntry[] {
  try {
    const raw = localStorage.getItem(DRAW_JOURNAL_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as JournalEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveJournalEntries(entries: JournalEntry[]): JournalEntry[] {
  const trimmed = entries.slice(0, MAX_JOURNAL_ENTRIES);
  try {
    localStorage.setItem(DRAW_JOURNAL_KEY, JSON.stringify(trimmed));
    return trimmed;
  } catch {
    // Fallback: si le quota est atteint, retirer les replayStrokes les plus anciens
    const lighter = trimmed.map((e, idx) => (idx > 4 ? { ...e, replayStrokes: undefined } : e));
    try {
      localStorage.setItem(DRAW_JOURNAL_KEY, JSON.stringify(lighter));
      return lighter;
    } catch {
      const minimal = lighter.slice(0, Math.max(4, lighter.length - 4));
      try {
        localStorage.setItem(DRAW_JOURNAL_KEY, JSON.stringify(minimal));
      } catch {
        // Ignore
      }
      return minimal;
    }
  }
}

export function addJournalEntry(entry: JournalEntry): JournalEntry[] {
  const current = loadJournalEntries();
  return saveJournalEntries([entry, ...current]);
}

export function updateJournalEntry(
  id: string,
  updater: (entry: JournalEntry) => JournalEntry,
): JournalEntry[] {
  const current = loadJournalEntries();
  const next = current.map((e) => (e.id === id ? updater(e) : e));
  return saveJournalEntries(next);
}

export function deleteJournalEntry(id: string): JournalEntry[] {
  const current = loadJournalEntries();
  return saveJournalEntries(current.filter((e) => e.id !== id));
}

export function addStickerToEntry(id: string, sticker: PlacedSticker): JournalEntry[] {
  return updateJournalEntry(id, (e) => ({
    ...e,
    stickers: [...e.stickers, sticker],
  }));
}

export function addComplimentToEntry(id: string, compliment: FamilyCompliment): JournalEntry[] {
  return updateJournalEntry(id, (e) => ({
    ...e,
    familyCompliments: [compliment, ...e.familyCompliments],
  }));
}

/**
 * Redimensionne et compresse une image (canvas ou photo papier) en JPEG léger
 * pour tenir confortablement dans localStorage.
 */
export function compressImageDataUrl(
  sourceDataUrl: string,
  maxWidth = 520,
  maxHeight = 400,
  quality = 0.8,
): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const ratio = Math.min(1, maxWidth / img.width, maxHeight / img.height);
      const w = Math.max(1, Math.round(img.width * ratio));
      const h = Math.max(1, Math.round(img.height * ratio));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(sourceDataUrl);
        return;
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      try {
        resolve(canvas.toDataURL('image/jpeg', quality));
      } catch {
        resolve(sourceDataUrl);
      }
    };
    img.onerror = () => resolve(sourceDataUrl);
    img.src = sourceDataUrl;
  });
}

export function loadDrawAcademySummary(): {
  lessonsCompleted: number;
  totalStars: number;
  journalCount: number;
  streakDays: number;
} {
  const profile = loadArtistProfile();
  const journal = loadJournalEntries();
  const completions = Object.values(profile.completedLessons);
  const totalStars = completions.reduce((acc, c) => acc + c.bestStars, 0);
  return {
    lessonsCompleted: completions.length,
    totalStars,
    journalCount: journal.length,
    streakDays: profile.streakDays,
  };
}
