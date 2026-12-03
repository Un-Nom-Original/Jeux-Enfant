import type { GradeLevel } from '../../context/GradeContext';
import {
  DYNAMITE_COST,
  isMineral,
  MAX_ROBOTS,
  MAX_UPGRADE_LEVEL,
  MINERAL_LIST,
  MINERALS,
  RELIC_ROWS,
  ROBOT_COSTS,
  SURFACE_ROW,
  TELEPORTER_COST,
  UPGRADE_DEFS,
  WORLD_COLS,
  WORLD_ROWS,
} from './constants';
import type { MineralKind, PlayerState, TileKind, UpgradeKey, Upgrades } from './types';

export interface DerivedStats {
  drillMs: number;
  maxFuel: number;
  maxCargo: number;
  maxHull: number;
  thrustSpeed: number;
  fuelBurnPerSec: number;
  drillFuelCost: number;
}

export function getStats(upgrades: Upgrades, grade: GradeLevel): DerivedStats {
  const clamp = (n: number) => Math.max(0, Math.min(MAX_UPGRADE_LEVEL, n));
  const drillMs = UPGRADE_DEFS.drill.values[clamp(upgrades.drill)];
  const maxFuel = UPGRADE_DEFS.tank.values[clamp(upgrades.tank)];
  const maxCargo = UPGRADE_DEFS.cargo.values[clamp(upgrades.cargo)];
  const maxHull = UPGRADE_DEFS.hull.values[clamp(upgrades.hull)];
  const thrustSpeed = UPGRADE_DEFS.engine.values[clamp(upgrades.engine)];

  // Consommation plus douce en 1re année
  const gradeFactor = grade === '1re' ? 0.62 : 1.0;

  return {
    drillMs,
    maxFuel,
    maxCargo,
    maxHull,
    thrustSpeed,
    fuelBurnPerSec: 4.5 * gradeFactor,
    drillFuelCost: 1.6 * gradeFactor,
  };
}

export function getUpgradeCost(key: UpgradeKey, currentLevel: number, grade: GradeLevel): number | null {
  if (currentLevel >= MAX_UPGRADE_LEVEL) return null;
  const base = UPGRADE_DEFS[key].costs[currentLevel];
  if (base === undefined) return null;
  return grade === '1re' ? Math.round(base * 0.7) : base;
}

export function getCargoCount(cargo: Partial<Record<MineralKind, number>>): number {
  return Object.values(cargo).reduce((sum, n) => sum + (n ?? 0), 0);
}

export function getCargoValue(cargo: Partial<Record<MineralKind, number>>): number {
  let total = 0;
  for (const [key, qty] of Object.entries(cargo)) {
    if (qty && isMineral(key as TileKind)) {
      total += MINERALS[key as MineralKind].value * qty;
    }
  }
  return total;
}

export function createInitialPlayer(grade: GradeLevel): PlayerState {
  const upgrades: Upgrades = { drill: 0, tank: 0, cargo: 0, hull: 0, engine: 0 };
  const stats = getStats(upgrades, grade);
  return {
    x: Math.floor(WORLD_COLS / 2),
    y: SURFACE_ROW,
    vx: 0,
    vy: 0,
    fuel: stats.maxFuel,
    hull: stats.maxHull,
    money: grade === '1re' ? 120 : 50,
    cargo: {},
    upgrades,
    teleporters: grade === '1re' ? 2 : 1,
    robots: 0,
    dynamite: grade === '1re' ? 3 : 2,
    maxDepth: 0,
    foundCore: false,
    relicsFound: 0,
    rocketLaunched: false,
    facing: 1,
  };
}

function pickMineralForRow(row: number): MineralKind | null {
  const candidates = MINERAL_LIST.filter(
    (m) => m.weight > 0 && row >= m.minRow && row <= m.maxRow
  );
  if (candidates.length === 0) return null;
  const totalWeight = candidates.reduce((acc, m) => acc + m.weight, 0);
  let roll = Math.random() * totalWeight;
  for (const m of candidates) {
    roll -= m.weight;
    if (roll <= 0) return m.id;
  }
  return candidates[candidates.length - 1].id;
}

export function fillSubsurfaceRows(grid: TileKind[][], startRow: number, endRow: number): void {
  for (let r = startRow; r < endRow; r++) {
    let bouldersInRow = 0;
    const isDeepRock = r >= 45;

    for (let c = 0; c < WORLD_COLS; c++) {
      // Laisse la première rangée sous la surface facile à creuser
      if (r === SURFACE_ROW + 1) {
        grid[r][c] = 'dirt';
        continue;
      }

      const roll = Math.random();

      // Petites cavernes naturelles
      if (r > 12 && roll < 0.055) {
        grid[r][c] = 'empty';
        continue;
      }

      // Rochers indestructibles (max 3 par ligne pour ne jamais bloquer le passage)
      if (r > 14 && bouldersInRow < 3 && roll < 0.1) {
        grid[r][c] = 'boulder';
        bouldersInRow++;
        continue;
      }

      // Poches de lave dans les profondeurs (> 650m)
      const lavaThreshold = r > 200 ? 0.17 : 0.145;
      if (r > 68 && roll < lavaThreshold) {
        grid[r][c] = 'lava';
        continue;
      }

      // Minerais & gemmes (plus fréquents en profondeur !)
      const mineralChance = r < 40 ? 0.22 : r < 140 ? 0.26 : 0.30;
      if (Math.random() < mineralChance) {
        const mineral = pickMineralForRow(r);
        if (mineral) {
          grid[r][c] = mineral;
          continue;
        }
      }

      grid[r][c] = isDeepRock ? 'rock' : 'dirt';
    }
  }
}

export function placeRelicsAndCore(grid: TileKind[][]): void {
  // Place les 5 Reliques de la Fusée à 5 paliers de profondeur différents
  const relicCols = [5, 16, 8, 14, Math.floor(WORLD_COLS / 2)];
  RELIC_ROWS.forEach((row, idx) => {
    if (row >= grid.length) return;
    const jitter = Math.floor(Math.random() * 3) - 1;
    const col = Math.max(3, Math.min(WORLD_COLS - 4, relicCols[idx % relicCols.length] + jitter));
    grid[row][col] = 'rocket_relic';
    // Dégage un petit halo de gemmes autour pour la rendre repérable
    if (grid[row][col - 1] === 'boulder' || grid[row][col - 1] === 'lava') {
      grid[row][col - 1] = 'dirt';
    }
    if (grid[row][col + 1] === 'boulder' || grid[row][col + 1] === 'lava') {
      grid[row][col + 1] = 'dirt';
    }
    if (row > SURFACE_ROW + 2 && (grid[row - 1][col] === 'boulder' || grid[row - 1][col] === 'lava')) {
      grid[row - 1][col] = 'dirt';
    }
  });

  // Place le Coffre du Noyau tout au fond (ligne 296) entouré d'antimatière et de météorites
  const chestRow = WORLD_ROWS - 4;
  const chestCol = Math.floor(WORLD_COLS / 2);
  grid[chestRow][chestCol] = 'core_chest';
  grid[chestRow][chestCol - 1] = 'antimatter';
  grid[chestRow][chestCol + 1] = 'antimatter';
  grid[chestRow - 1][chestCol] = 'meteorite';
}

export function generateWorld(): TileKind[][] {
  const grid: TileKind[][] = Array.from({ length: WORLD_ROWS }, () =>
    Array<TileKind>(WORLD_COLS).fill('empty')
  );

  fillSubsurfaceRows(grid, SURFACE_ROW + 1, WORLD_ROWS);
  placeRelicsAndCore(grid);

  return grid;
}

export function sellPlayerCargo(player: PlayerState): {
  nextPlayer: PlayerState;
  earned: number;
  soldCount: number;
} {
  const earned = getCargoValue(player.cargo);
  const soldCount = getCargoCount(player.cargo);
  if (soldCount === 0) {
    return { nextPlayer: player, earned: 0, soldCount: 0 };
  }
  return {
    nextPlayer: {
      ...player,
      money: player.money + earned,
      cargo: {},
    },
    earned,
    soldCount,
  };
}

export function buyPlayerUpgrade(
  player: PlayerState,
  key: UpgradeKey,
  grade: GradeLevel
): PlayerState | null {
  const currentLvl = player.upgrades[key];
  const cost = getUpgradeCost(key, currentLvl, grade);
  if (cost === null || player.money < cost) return null;

  const nextUpgrades: Upgrades = {
    ...player.upgrades,
    [key]: currentLvl + 1,
  };
  const nextStats = getStats(nextUpgrades, grade);

  return {
    ...player,
    money: player.money - cost,
    upgrades: nextUpgrades,
    fuel: key === 'tank' ? nextStats.maxFuel : player.fuel,
    hull: key === 'hull' ? nextStats.maxHull : player.hull,
  };
}

export function buyTeleporter(player: PlayerState, grade: GradeLevel): PlayerState | null {
  const cost = grade === '1re' ? Math.round(TELEPORTER_COST * 0.6) : TELEPORTER_COST;
  if (player.money < cost) return null;
  return {
    ...player,
    money: player.money - cost,
    teleporters: player.teleporters + 1,
  };
}

export function getRobotCost(currentRobots: number, grade: GradeLevel): number | null {
  if (currentRobots >= MAX_ROBOTS) return null;
  const base = ROBOT_COSTS[currentRobots];
  return grade === '1re' ? Math.round(base * 0.7) : base;
}

export function buyHelperRobot(player: PlayerState, grade: GradeLevel): PlayerState | null {
  const current = player.robots ?? 0;
  const cost = getRobotCost(current, grade);
  if (cost === null || player.money < cost) return null;
  return {
    ...player,
    money: player.money - cost,
    robots: current + 1,
  };
}

export function buyDynamite(player: PlayerState, grade: GradeLevel): PlayerState | null {
  const cost = grade === '1re' ? Math.round(DYNAMITE_COST * 0.6) : DYNAMITE_COST;
  if (player.money < cost) return null;
  return {
    ...player,
    money: player.money - cost,
    dynamite: (player.dynamite ?? 0) + 1,
  };
}
