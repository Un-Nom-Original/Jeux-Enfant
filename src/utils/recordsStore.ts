import { loadBestScore as load2048Best } from '../games/game-2048/storage';
import { loadAllRecords as loadPianoRecords } from '../games/game-piano-tiles/storage';
import { loadMotherload } from '../games/game-motherload/storage';
import { loadDictationConfig } from './customWords';

export interface RecordsSummary {
  best2048_3: number;
  best2048_4: number;
  best2048_5: number;
  pianoStars: number;
  pianoBestScore: number;
  motherloadDepth: number;
  motherloadMoney: number;
  motherloadRobots: number;
  motherloadCoreFound: boolean;
  snakeBest: number;
  dinoBest: number;
  simonBest: number;
  dictationCount: number;
}

export interface BadgeItem {
  id: string;
  icon: string;
  title: string;
  description: string;
  unlocked: boolean;
}

function readInt(key: string): number {
  try {
    return Number.parseInt(localStorage.getItem(key) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

export function loadRecordsSummary(): RecordsSummary {
  const pianoRecords = loadPianoRecords();
  let pianoStars = 0;
  let pianoBestScore = 0;
  for (const rec of Object.values(pianoRecords)) {
    pianoStars += rec.stars ?? 0;
    if ((rec.bestScore ?? 0) > pianoBestScore) {
      pianoBestScore = rec.bestScore;
    }
  }

  const motherload = loadMotherload();
  const dictation = loadDictationConfig();

  return {
    best2048_3: load2048Best(3),
    best2048_4: load2048Best(4),
    best2048_5: load2048Best(5),
    pianoStars,
    pianoBestScore,
    motherloadDepth: motherload?.player.maxDepth ?? 0,
    motherloadMoney: motherload?.player.money ?? 0,
    motherloadRobots: motherload?.player.robots ?? 0,
    motherloadCoreFound: motherload?.player.foundCore ?? false,
    snakeBest: readInt('jeux-enfant:snake:best:v1'),
    dinoBest: readInt('jeux-enfant:dino-jump:best:v1'),
    simonBest: readInt('jeux-enfant:simon:best:v1'),
    dictationCount: dictation.words.length,
  };
}

export function computeBadges(summary: RecordsSummary): BadgeItem[] {
  return [
    {
      id: '2048-starter',
      icon: '🐣',
      title: 'As du 2048',
      description: 'Dépasser 500 points au jeu 2048',
      unlocked: Math.max(summary.best2048_3, summary.best2048_4, summary.best2048_5) >= 500,
    },
    {
      id: 'piano-star',
      icon: '🎹',
      title: 'Pianiste Étoilé',
      description: 'Gagner au moins 3 étoiles au Piano',
      unlocked: summary.pianoStars >= 3,
    },
    {
      id: 'mars-miner',
      icon: '⛏️',
      title: 'Explorateur de Mars',
      description: 'Descendre à 200 m dans Mini-Motherload',
      unlocked: summary.motherloadDepth >= 200,
    },
    {
      id: 'core-hero',
      icon: '👑',
      title: 'Héros du Noyau',
      description: 'Trouver le Coffre du Noyau dans Mini-Motherload',
      unlocked: summary.motherloadCoreFound,
    },
    {
      id: 'snake-king',
      icon: '🐍',
      title: 'Roi des Fruits',
      description: 'Manger 10 fruits dans Serpent Coloré',
      unlocked: summary.snakeBest >= 10,
    },
    {
      id: 'dino-jumper',
      icon: '🦖',
      title: 'Super Dino',
      description: 'Atteindre 150 points dans Dino Jump',
      unlocked: summary.dinoBest >= 150,
    },
    {
      id: 'simon-master',
      icon: '🎵',
      title: 'Oreille d’Or',
      description: 'Retenir 5 notes de suite dans Simon Dit',
      unlocked: summary.simonBest >= 5,
    },
    {
      id: 'dictation-ready',
      icon: '📚',
      title: 'Prêt pour la Dictée',
      description: 'Ajouter ses mots de dictée de la semaine',
      unlocked: summary.dictationCount > 0,
    },
  ];
}
