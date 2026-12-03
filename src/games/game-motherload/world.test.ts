import { describe, expect, it } from 'vitest';
import { MAX_UPGRADE_LEVEL, SURFACE_ROW, TOTAL_ROCKET_RELICS, WORLD_COLS, WORLD_ROWS } from './constants';
import {
  buyDynamite,
  buyHelperRobot,
  buyPlayerUpgrade,
  buyTeleporter,
  createInitialPlayer,
  generateWorld,
  getCargoCount,
  getCargoValue,
  getUpgradeCost,
  sellPlayerCargo,
} from './world';

describe('Mini-Motherload world & economy', () => {
  it('génère un monde 22x300 avec surface libre, 5 Reliques de Fusée et Coffre du Noyau', () => {
    const world = generateWorld();
    expect(world).toHaveLength(WORLD_ROWS);
    expect(world[0]).toHaveLength(WORLD_COLS);

    // La surface doit être libre
    for (let c = 0; c < WORLD_COLS; c++) {
      expect(world[SURFACE_ROW][c]).toBe('empty');
    }

    // Les 5 Reliques de Fusée et le Coffre du Noyau doivent être présents
    const relicCount = world.flat().filter((t) => t === 'rocket_relic').length;
    expect(relicCount).toBe(TOTAL_ROCKET_RELICS);

    const hasCoreChest = world.some((row) => row.includes('core_chest'));
    expect(hasCoreChest).toBe(true);
  });

  it('calcule correctement la vente de cargaison', () => {
    const player = createInitialPlayer('1re');
    player.cargo = { iron: 2, gold: 1 };
    expect(getCargoCount(player.cargo)).toBe(3);
    expect(getCargoValue(player.cargo)).toBe(35 * 2 + 260);

    const { nextPlayer, earned, soldCount } = sellPlayerCargo(player);
    expect(soldCount).toBe(3);
    expect(earned).toBe(330);
    expect(nextPlayer.money).toBe(player.money + 330);
    expect(getCargoCount(nextPlayer.cargo)).toBe(0);
  });

  it('propose 9 paliers d’amélioration avec prix croissant et tarif doux en 1re année', () => {
    const cost1 = getUpgradeCost('drill', 0, '1re')!;
    const cost3 = getUpgradeCost('drill', 0, '3e')!;
    expect(cost1).toBeLessThan(cost3);

    const highCost = getUpgradeCost('drill', MAX_UPGRADE_LEVEL - 1, '3e')!;
    expect(highCost).toBeGreaterThan(cost3 * 100);
    expect(getUpgradeCost('drill', MAX_UPGRADE_LEVEL, '3e')).toBeNull();

    const player = createInitialPlayer('1re');
    player.money = 500;
    const upgraded = buyPlayerUpgrade(player, 'drill', '1re');
    expect(upgraded).not.toBeNull();
    expect(upgraded!.upgrades.drill).toBe(1);
    expect(upgraded!.money).toBe(500 - cost1);
  });

  it('permet d’acheter un téléporteur, de la dynamite et des robots mineurs autonomes', () => {
    const player = createInitialPlayer('3e');
    player.money = 2000;
    const updated = buyTeleporter(player, '3e');
    expect(updated).not.toBeNull();
    expect(updated!.teleporters).toBe(player.teleporters + 1);

    const withDyn = buyDynamite(updated!, '3e');
    expect(withDyn).not.toBeNull();
    expect(withDyn!.dynamite).toBe(updated!.dynamite + 1);

    const withBot = buyHelperRobot(withDyn!, '3e');
    expect(withBot).not.toBeNull();
    expect(withBot!.robots).toBe(1);
  });
});
