export type DrawCourseId =
  | 'basics'
  | 'animals'
  | 'characters'
  | 'nature'
  | 'vehicles'
  | 'shading'
  | 'masterclass';

export interface DrawCourseMeta {
  id: DrawCourseId;
  title: string;
  subtitle: string;
  emoji: string;
  gradient: string;
  badgeBg: string;
  badgeText: string;
}

export type StrokeStyle =
  | 'construction'
  | 'outline'
  | 'detail'
  | 'shading'
  | 'color'
  | 'highlight';

export interface Point {
  x: number; // Normalized 0..100
  y: number; // Normalized 0..100
}

export type GuideStroke =
  | {
      kind: 'line';
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      style: StrokeStyle;
      color?: string;
      width?: number;
      opacity?: number;
    }
  | {
      kind: 'polyline';
      points: Point[];
      closed?: boolean;
      style: StrokeStyle;
      color?: string;
      fill?: string;
      fillOpacity?: number;
      strokeNone?: boolean;
      width?: number;
      opacity?: number;
    }
  | {
      kind: 'circle';
      cx: number;
      cy: number;
      r: number;
      style: StrokeStyle;
      color?: string;
      fill?: string;
      fillOpacity?: number;
      strokeNone?: boolean;
      width?: number;
      opacity?: number;
    }
  | {
      kind: 'ellipse';
      cx: number;
      cy: number;
      rx: number;
      ry: number;
      rotation?: number; // degrees
      style: StrokeStyle;
      color?: string;
      fill?: string;
      fillOpacity?: number;
      strokeNone?: boolean;
      width?: number;
      opacity?: number;
    }
  | {
      kind: 'arc';
      cx: number;
      cy: number;
      rx: number;
      ry?: number;
      startDeg: number;
      endDeg: number;
      style: StrokeStyle;
      color?: string;
      width?: number;
      opacity?: number;
    }
  | {
      kind: 'quadratic';
      x1: number;
      y1: number;
      cx: number;
      cy: number;
      x2: number;
      y2: number;
      style: StrokeStyle;
      color?: string;
      width?: number;
      opacity?: number;
    }
  | {
      kind: 'cubic';
      x1: number;
      y1: number;
      cx1: number;
      cy1: number;
      cx2: number;
      cy2: number;
      x2: number;
      y2: number;
      style: StrokeStyle;
      color?: string;
      width?: number;
      opacity?: number;
    };

export type StepPhase =
  | 'shapes'
  | 'structure'
  | 'details'
  | 'texture'
  | 'shading'
  | 'highlights'
  | 'personalize';

export type PaperToolHint =
  | 'hb-light'
  | '2b-outline'
  | '2b-shading'
  | 'crosshatch'
  | 'eraser-highlight'
  | 'color';

export interface LessonStep {
  title: string;
  instruction: string;
  tip: string;
  phase: StepPhase;
  paperTool?: PaperToolHint;
  strokes: GuideStroke[];
}

export interface DrawLesson {
  id: string;
  courseId: DrawCourseId;
  title: string;
  emoji: string;
  difficulty: 1 | 2 | 3 | 4;
  durationMin: number;
  skills: string[];
  personalizePrompt: string;
  recommendedMode?: 'screen' | 'paper';
  lightDirection?: 'top-left' | 'top-right' | 'top';
  paperSupplies?: string[];
  steps: LessonStep[];
}

export type DrawingTool =
  | 'pencil-hb'
  | 'pencil-2b'
  | 'marker'
  | 'shader'
  | 'brush'
  | 'eraser';

export type PaperStyle = 'plain' | 'grid' | 'dots' | 'sketchbook';

export interface UserStroke {
  id: string;
  tool: DrawingTool;
  color: string;
  size: number; // Logical width in 0..100 space (e.g. 0.4..4.0)
  opacity: number;
  points: Point[];
  mirrored?: boolean;
}

export interface FeedbackMetrics {
  coverage: number; // 0..100
  precision: number; // 0..100
  proportions: number; // 0..100
}

export interface FeedbackReport {
  stars: 1 | 2 | 3;
  score: number; // 0..100
  headline: string;
  strengths: string[];
  tip: string;
  metrics: FeedbackMetrics;
}

export type SkillDrillId = 'lines' | 'circles' | 'shading' | 'symmetry';

export interface SkillDrillMeta {
  id: SkillDrillId;
  title: string;
  emoji: string;
  description: string;
  instruction: string;
  tip: string;
  accentBg: string;
}

export interface ArtistTipCard {
  id: string;
  title: string;
  emoji: string;
  summary: string;
  details: string;
  colorClass: string;
}

export interface LessonCompletion {
  lessonId: string;
  bestStars: 1 | 2 | 3;
  bestScore: number;
  completedCount: number;
  lastCompletedAt: number;
}

export interface ArtistProfile {
  onboarded: boolean;
  favoriteCourses: DrawCourseId[];
  skillLevel: 1 | 2 | 3 | 4;
  preferredMode?: 'screen' | 'paper';
  streakDays: number;
  lastDrawDate: string | null; // YYYY-MM-DD
  completedLessons: Record<string, LessonCompletion>;
  drillBestScores: Partial<Record<SkillDrillId, number>>;
}

export interface PlacedSticker {
  id: string;
  emoji: string;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  scale: number;
}

export interface FamilyCompliment {
  id: string;
  author: string;
  message: string;
  emoji: string;
  createdAt: number;
}

export interface JournalEntry {
  id: string;
  title: string;
  createdAt: number;
  source: 'lesson' | 'playground' | 'paper';
  lessonId?: string;
  imageDataUrl: string;
  replayStrokes?: UserStroke[];
  stars?: 1 | 2 | 3;
  feedbackSummary?: string;
  stickers: PlacedSticker[];
  note: string;
  familyCompliments: FamilyCompliment[];
}
