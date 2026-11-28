import { Tile } from '../models/tile.model';
import { Player } from '../models/player.model';
import { SpecialTileEvent } from '../models/game.model';

export class TileActionEngine {
  public static evaluateTile(tile: Tile, player: Player): SpecialTileEvent | null {
    if (!tile.isSpecial) {
      return null;
    }

    if (tile.type === 'danger-skull') {
      return {
        tile,
        player,
        message: `💀 DANGER SKULL! ${player.name} hit the Ancient Skull Curse and is banished back to Step 1!`,
        targetStep: 1,
        deltaSteps: -(player.currentStep - 1),
        category: 'skull'
      };
    }

    if (tile.category === 'advantage') {
      return {
        tile,
        player,
        message: `${tile.icon} ${tile.title}! ${player.name} surged forward ${Math.abs(tile.deltaSteps)} steps to Step ${tile.targetStep}!`,
        targetStep: tile.targetStep,
        deltaSteps: tile.deltaSteps,
        category: 'advantage'
      };
    }

    if (tile.category === 'setback') {
      return {
        tile,
        player,
        message: `${tile.icon} ${tile.title}! ${player.name} fell back ${Math.abs(tile.deltaSteps)} steps to Step ${tile.targetStep}!`,
        targetStep: tile.targetStep,
        deltaSteps: tile.deltaSteps,
        category: 'setback'
      };
    }

    return null;
  }
}
