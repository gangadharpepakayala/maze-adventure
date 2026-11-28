import { Tile, SpecialTileType, SPECIAL_TILE_CONFIGS, TileCategory } from '../models/tile.model';

export interface BoardConfig {
  totalTiles: number;
  cols: number;
  rows: number;
  tileWidth: number;
  tileHeight: number;
  tileGap: number;
  paddingX: number;
  paddingY: number;
}

export const DEFAULT_BOARD_CONFIG: BoardConfig = {
  totalTiles: 1000,
  cols: 25,
  rows: 40,
  tileWidth: 50,
  tileHeight: 38,
  tileGap: 6,
  paddingX: 180,
  paddingY: 160
};

export class BoardGenerator {
  private config: BoardConfig;

  constructor(config: Partial<BoardConfig> = {}) {
    this.config = { ...DEFAULT_BOARD_CONFIG, ...config };
  }

  public generateBoard(): { tiles: Tile[]; skullTileStep: number } {
    const { totalTiles, paddingX, paddingY, tileWidth, tileHeight } = this.config;
    const tiles: Tile[] = [];

    // Continuous Serpentine Adventure Road:
    // 40 Tracks total (25 steps per track = 1000 steps).
    // Each standard track has:
    //   - 21 straight steps (stepPitch = 40px)
    //   - 4 curving steps along a smooth 180° semi-circular U-turn (radius = 77.5px)
    // Even tracks (0, 2, 4...) run Left -> Right, looping up on the Right.
    // Odd tracks (1, 3, 5...) run Right -> Left, looping up on the Left.
    // Track 39 (Steps 976-1000) runs straight Right -> Left across the Sacred Sun Temple summit!
    const straightSteps = 21;
    const turnSteps = 4;
    const startX = 200;
    const endX = 1000;
    const rowSpacing = 155;
    const turnRadius = rowSpacing / 2;
    const totalTracks = 40;
    const totalHeight = paddingY * 2 + (totalTracks - 1) * rowSpacing;

    for (let step = 1; step <= totalTiles; step++) {
      const idx = step - 1;
      const trackIdx = Math.floor(idx / 25); // 0 (bottom) to 39 (top)
      const stepInTrack = idx % 25; // 0 to 24
      const isEvenTrack = trackIdx % 2 === 0;
      const isLastTrack = trackIdx === 39;
      const trackY = totalHeight - paddingY - trackIdx * rowSpacing;

      let worldX: number;
      let worldY: number;
      let rotation: number = 0;

      if (isLastTrack) {
        // Track 39: Grand Ceremonial Summit Road (25 straight steps from X=1000 to X=200)
        const frac = stepInTrack / 24;
        worldX = endX - frac * (endX - startX);
        worldY = trackY;
        rotation = 0;
      } else if (stepInTrack < straightSteps) {
        // Straight road section
        const frac = stepInTrack / (straightSteps - 1);
        worldX = isEvenTrack ? startX + frac * (endX - startX) : endX - frac * (endX - startX);
        worldY = trackY;
        rotation = 0;
      } else {
        // Smooth 180° U-turn arc curving up to the next track
        const turnIdx = stepInTrack - straightSteps; // 0, 1, 2, 3
        const frac = (turnIdx + 1) / (turnSteps + 1); // 1/5, 2/5, 3/5, 4/5
        const cy = trackY - turnRadius;

        if (isEvenTrack) {
          // Right U-turn
          const angle = Math.PI / 2 - frac * Math.PI;
          worldX = endX + Math.cos(angle) * turnRadius;
          worldY = cy + Math.sin(angle) * turnRadius;
          rotation = -frac * Math.PI;
        } else {
          // Left U-turn
          const angle = Math.PI / 2 + frac * Math.PI;
          worldX = startX + Math.cos(angle) * turnRadius;
          worldY = cy + Math.sin(angle) * turnRadius;
          rotation = frac * Math.PI;
        }
      }

      const gridX = Math.round((worldX - startX) / 35);
      const gridY = trackIdx;

      const isStart = step === 1;
      const isFinish = step === totalTiles;

      tiles.push({
        step,
        gridX,
        gridY,
        worldX: Math.round(worldX),
        worldY: Math.round(worldY),
        rotation: Number(rotation.toFixed(3)),
        type: 'normal',
        category: isStart ? 'start' : isFinish ? 'finish' : 'normal',
        isSpecial: false,
        isStart,
        isFinish,
        targetStep: step,
        deltaSteps: 0,
        title: isStart ? 'Start Basecamp' : isFinish ? 'Sun Temple Finish' : `Step ${step}`,
        description: isStart ? 'The adventure road begins here!' : isFinish ? 'Reach with exact roll to claim victory!' : `Step ${step}`,
        icon: isStart ? '🏕️' : isFinish ? '🏆' : '',
        badgeColor: isStart ? '#10b981' : isFinish ? '#eab308' : '#e2f4dd',
        accentColor: isStart ? '#059669' : isFinish ? '#ca8a04' : '#4ade80'
      });
    }

    // Step 2: Dynamically & randomly distribute Special Tiles for every new game!
    // Advantage: horse, bicycle, aeroplane, teleportation, cycle
    // Setback: trap, quicksand, broken-bridge, jungle-obstacle
    // Danger Skull: EXACTLY ONE skull tile in the entire board, randomized per game!
    // No infinite loops: Predefined destinations that NEVER land on another special tile!
    const specialTileIndices = new Set<number>();

    // Designate the ONE Danger Skull Tile randomly in the sacred temple zone (Steps 780 to 950)
    const skullStep = Math.floor(Math.random() * 160) + 785;
    specialTileIndices.add(skullStep);

    // List of advantage & setback types
    const advantageTypes: SpecialTileType[] = ['horse', 'bicycle', 'cycle', 'aeroplane', 'teleportation'];
    const setbackTypes: SpecialTileType[] = ['trap', 'quicksand', 'broken-bridge', 'jungle-obstacle'];

    // Plan randomized special tile placements:
    // User requirement: Dense distribution with random gaps including 2-step gaps,
    // 3-5 step gaps, and occasional wider gaps (6-10 steps) across the 1000-step path!
    let nextEligibleStep = Math.floor(Math.random() * 4) + 6;

    while (nextEligibleStep < 990) {
      // Dynamic random gap selection:
      // ~25% chance: gap of 2 steps (e.g. tile 10 and tile 12!)
      // ~42% chance: gap of 3 to 5 steps (e.g. 3, 4, or 5 steps apart)
      // ~33% chance: gap of 6 to 10 steps
      const roll = Math.random();
      let gap: number;
      if (roll < 0.25) {
        gap = 2; // tight 2-step gap
      } else if (roll < 0.67) {
        gap = Math.floor(Math.random() * 3) + 3; // 3, 4, or 5 steps gap
      } else {
        gap = Math.floor(Math.random() * 5) + 6; // 6, 7, 8, 9, or 10 steps gap
      }

      const candidateStep = nextEligibleStep + gap;

      if (candidateStep >= 995) break;

      if (candidateStep === skullStep || Math.abs(candidateStep - skullStep) <= 2) {
        nextEligibleStep = candidateStep + 4;
        continue;
      }

      // 55% chance advantage, 45% chance setback
      const isAdvantage = Math.random() < 0.55;
      const type = isAdvantage
        ? advantageTypes[Math.floor(Math.random() * advantageTypes.length)]
        : setbackTypes[Math.floor(Math.random() * setbackTypes.length)];

      const config = SPECIAL_TILE_CONFIGS[type];
      let offset = 0;

      if (config.category === 'advantage') {
        const span = config.maxOffset - config.minOffset + 1;
        offset = config.minOffset + Math.floor(Math.random() * span);
        // Ensure destination does not overshoot 998
        if (candidateStep + offset >= 998) {
          offset = Math.max(3, 995 - candidateStep);
        }
      } else {
        const span = Math.abs(config.minOffset - config.maxOffset) + 1;
        const mag = Math.min(Math.abs(config.minOffset), Math.abs(config.maxOffset)) + Math.floor(Math.random() * span);
        offset = -mag;
        // Ensure destination does not undershoot 2
        if (candidateStep + offset < 2) {
          offset = -(candidateStep - 2);
        }
      }

      const destStep = candidateStep + offset;

      // Pre-check: Ensure destStep is within [2, 998] and not already a special tile
      if (
        destStep > 1 &&
        destStep < 1000 &&
        !specialTileIndices.has(candidateStep) &&
        !specialTileIndices.has(destStep) &&
        !specialTileIndices.has(candidateStep - 1) &&
        !specialTileIndices.has(candidateStep + 1)
      ) {
        specialTileIndices.add(candidateStep);
        const tile = tiles[candidateStep - 1];
        tile.type = type;
        tile.category = config.category;
        tile.isSpecial = true;
        tile.deltaSteps = offset;
        tile.targetStep = destStep;
        tile.title = config.title;
        tile.icon = config.icon;
        tile.badgeColor = config.badgeColor;
        tile.accentColor = config.accentColor;
        tile.description = config.descriptionTemplate.replace('{offset}', String(Math.abs(offset)));
      }

      nextEligibleStep = candidateStep;
    }

    // Configure the Danger Skull Tile
    const skullTile = tiles[skullStep - 1];
    const skullConfig = SPECIAL_TILE_CONFIGS['danger-skull'];
    skullTile.type = 'danger-skull';
    skullTile.category = 'skull';
    skullTile.isSpecial = true;
    skullTile.deltaSteps = -(skullStep - 1);
    skullTile.targetStep = 1;
    skullTile.title = skullConfig.title;
    skullTile.icon = skullConfig.icon;
    skullTile.badgeColor = skullConfig.badgeColor;
    skullTile.accentColor = skullConfig.accentColor;
    skullTile.description = skullConfig.descriptionTemplate;

    // Safety Validation Loop:
    // Ensure NO special tile's destination lands on another special tile
    for (const t of tiles) {
      if (t.isSpecial && t.targetStep !== 1) {
        const dest = tiles[t.targetStep - 1];
        if (dest && dest.isSpecial) {
          // Adjust destination to next or previous safe normal tile
          let safeStep = dest.step + 1;
          while (safeStep < 999 && tiles[safeStep - 1].isSpecial) {
            safeStep++;
          }
          t.targetStep = safeStep;
          t.deltaSteps = safeStep - t.step;
          t.description = SPECIAL_TILE_CONFIGS[t.type].descriptionTemplate.replace('{offset}', String(Math.abs(t.deltaSteps)));
        }
      }
    }

    // Validate entire 1000-tile sequence
    this.validateBoard(tiles);

    return { tiles, skullTileStep: skullStep };
  }

  private validateBoard(tiles: Tile[]): void {
    if (tiles.length !== 1000) {
      throw new Error(`Board generation error: expected exactly 1000 tiles, got ${tiles.length}`);
    }

    const seenSteps = new Set<number>();
    let skullCount = 0;

    for (let i = 0; i < tiles.length; i++) {
      const tile = tiles[i];
      if (tile.step !== i + 1) {
        throw new Error(`Board tile index mismatch at ${i}: expected step ${i + 1}, got ${tile.step}`);
      }
      if (seenSteps.has(tile.step)) {
        throw new Error(`Duplicate tile step found: ${tile.step}`);
      }
      seenSteps.add(tile.step);

      if (tile.type === 'danger-skull') {
        skullCount++;
      }

      if (tile.isSpecial) {
        if (tile.targetStep < 1 || tile.targetStep > 1000) {
          throw new Error(`Special tile ${tile.step} has invalid target step: ${tile.targetStep}`);
        }
        if (tile.targetStep === tile.step) {
          throw new Error(`Special tile ${tile.step} targets itself!`);
        }
        const targetTile = tiles[tile.targetStep - 1];
        if (targetTile.isSpecial && tile.type !== 'danger-skull') {
          throw new Error(`Chain detected! Special tile ${tile.step} lands on another special tile ${targetTile.step}`);
        }
      }
    }

    if (skullCount !== 1) {
      throw new Error(`Validation failed: expected exactly 1 Danger Skull tile, found ${skullCount}`);
    }
  }
}
