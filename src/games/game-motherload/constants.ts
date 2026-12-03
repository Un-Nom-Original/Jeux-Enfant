import type { MineralDef, MineralKind, TileKind, UpgradeDef, UpgradeKey } from './types';

export const WORLD_COLS = 22;
export const WORLD_ROWS = 300;
export const SURFACE_ROW = 2; // Lignes 0..2 = ciel / surface, lignes 3..299 = sous-sol (~2970 m)
export const TILE_SIZE = 40;
export const METERS_PER_ROW = 10;

export const TOTAL_ROCKET_RELICS = 5;
export const RELIC_ROWS: number[] = [67, 127, 187, 242, 292];

export const TELEPORTER_COST = 500;
export const DYNAMITE_COST = 200;
export const MAX_ROBOTS = 5;
export const ROBOT_COSTS: number[] = [400, 1200, 3500, 10000, 28000];
export const MAX_UPGRADE_LEVEL = 8; // Niveaux 0 à 8 (9 paliers au total)

export const MINERALS: Record<MineralKind, MineralDef> = {
  iron: {
    id: 'iron',
    name: 'Fer',
    emoji: '🪨',
    value: 35,
    color: '#94A3B8',
    sparkle: '#E2E8F0',
    minRow: 4,
    maxRow: 55,
    weight: 30,
  },
  bronze: {
    id: 'bronze',
    name: 'Bronze',
    emoji: '🥉',
    value: 65,
    color: '#D97706',
    sparkle: '#FCD34D',
    minRow: 6,
    maxRow: 70,
    weight: 24,
  },
  silver: {
    id: 'silver',
    name: 'Argent',
    emoji: '🥈',
    value: 115,
    color: '#CBD5E1',
    sparkle: '#FFFFFF',
    minRow: 14,
    maxRow: 90,
    weight: 20,
  },
  gold: {
    id: 'gold',
    name: 'Or',
    emoji: '🥇',
    value: 260,
    color: '#FACC15',
    sparkle: '#FEF9C3',
    minRow: 28,
    maxRow: 120,
    weight: 16,
  },
  platinum: {
    id: 'platinum',
    name: 'Platine',
    emoji: '⚪',
    value: 480,
    color: '#38BDF8',
    sparkle: '#E0F2FE',
    minRow: 42,
    maxRow: 145,
    weight: 13,
  },
  fossil: {
    id: 'fossil',
    name: 'Fossile Dino',
    emoji: '🦖',
    value: 750,
    color: '#FDE68A',
    sparkle: '#FFFFFF',
    minRow: 32,
    maxRow: 135,
    weight: 8,
  },
  emerald: {
    id: 'emerald',
    name: 'Émeraude',
    emoji: '💚',
    value: 1200,
    color: '#10B981',
    sparkle: '#A7F3D0',
    minRow: 60,
    maxRow: 175,
    weight: 11,
  },
  ruby: {
    id: 'ruby',
    name: 'Rubis',
    emoji: '❤️',
    value: 2200,
    color: '#F43F5E',
    sparkle: '#FECDD3',
    minRow: 82,
    maxRow: 200,
    weight: 9,
  },
  diamond: {
    id: 'diamond',
    name: 'Diamant',
    emoji: '💎',
    value: 3800,
    color: '#22D3EE',
    sparkle: '#FFFFFF',
    minRow: 105,
    maxRow: 225,
    weight: 8,
  },
  amazonite: {
    id: 'amazonite',
    name: 'Amazonite',
    emoji: '🔮',
    value: 6500,
    color: '#C084FC',
    sparkle: '#F5D0FE',
    minRow: 125,
    maxRow: 245,
    weight: 7,
  },
  star_crystal: {
    id: 'star_crystal',
    name: 'Cristal Étoilé',
    emoji: '⭐',
    value: 10000,
    color: '#FDE047',
    sparkle: '#FFFFFF',
    minRow: 148,
    maxRow: 265,
    weight: 6,
  },
  sapphire: {
    id: 'sapphire',
    name: 'Saphir Royal',
    emoji: '💙',
    value: 15000,
    color: '#3B82F6',
    sparkle: '#BFDBFE',
    minRow: 170,
    maxRow: 280,
    weight: 6,
  },
  obsidian: {
    id: 'obsidian',
    name: 'Obsidienne',
    emoji: '🖤',
    value: 23000,
    color: '#8B5CF6',
    sparkle: '#DDD6FE',
    minRow: 198,
    maxRow: 295,
    weight: 5,
  },
  meteorite: {
    id: 'meteorite',
    name: 'Météorite',
    emoji: '☄️',
    value: 36000,
    color: '#F97316',
    sparkle: '#FED7AA',
    minRow: 228,
    maxRow: 298,
    weight: 5,
  },
  antimatter: {
    id: 'antimatter',
    name: 'Antimatière',
    emoji: '⚛️',
    value: 55000,
    color: '#EC4899',
    sparkle: '#FBCFE8',
    minRow: 256,
    maxRow: 299,
    weight: 4,
  },
  rocket_relic: {
    id: 'rocket_relic',
    name: 'Relique Fusée',
    emoji: '🚀',
    value: 5000,
    color: '#38BDF8',
    sparkle: '#FEF08A',
    minRow: 60,
    maxRow: 295,
    weight: 0,
  },
  core_chest: {
    id: 'core_chest',
    name: 'Coffre du Noyau',
    emoji: '👑',
    value: 80000,
    color: '#F59E0B',
    sparkle: '#FEF08A',
    minRow: 290,
    maxRow: 296,
    weight: 0,
  },
};

export const MINERAL_LIST: MineralDef[] = Object.values(MINERALS);

export const UPGRADE_DEFS: Record<UpgradeKey, UpgradeDef> = {
  drill: {
    key: 'drill',
    name: 'Foreuse',
    icon: '⛏️',
    description: 'Creuse beaucoup plus vite dans la terre et la roche',
    costs: [200, 650, 1800, 4800, 12000, 28000, 65000, 140000],
    // Durée de forage de base en ms (plus petit = plus rapide)
    values: [390, 320, 255, 200, 155, 118, 88, 65, 48],
    unit: 'ms',
  },
  tank: {
    key: 'tank',
    name: 'Réservoir',
    icon: '⛽',
    description: 'Plus d’essence pour descendre jusqu’à 3 000 m',
    costs: [180, 580, 1600, 4200, 10500, 24000, 55000, 120000],
    values: [100, 165, 250, 370, 530, 740, 1020, 1400, 1900],
    unit: 'L',
  },
  cargo: {
    key: 'cargo',
    name: 'Soute',
    icon: '📦',
    description: 'Transporte plus de minerais avant de remonter',
    costs: [190, 600, 1700, 4500, 11000, 25000, 58000, 125000],
    values: [8, 14, 22, 34, 50, 72, 100, 140, 200],
    unit: 'minerais',
  },
  hull: {
    key: 'hull',
    name: 'Coque',
    icon: '🛡️',
    description: 'Protège mieux contre les chutes et la lave',
    costs: [220, 700, 1950, 5000, 12500, 28000, 62000, 135000],
    values: [100, 155, 230, 340, 490, 690, 950, 1300, 1800],
    unit: 'PV',
  },
  engine: {
    key: 'engine',
    name: 'Réacteur',
    icon: '🔥',
    description: 'Remonte beaucoup plus vite vers la surface',
    costs: [200, 620, 1750, 4600, 11500, 26000, 60000, 130000],
    // Vitesse verticale max en tuiles/seconde
    values: [5.5, 6.8, 8.2, 9.8, 11.6, 13.6, 15.8, 18.2, 21.0],
    unit: 'm/s',
  },
};

export const UPGRADE_KEYS: UpgradeKey[] = ['drill', 'tank', 'cargo', 'hull', 'engine'];

export function isMineral(kind: TileKind): kind is MineralKind {
  return kind in MINERALS;
}
