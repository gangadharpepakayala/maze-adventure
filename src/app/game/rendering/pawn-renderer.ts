import { Container, Graphics, Text } from 'pixi.js';
import gsap from 'gsap';
import { Player } from '../models/player.model';
import { Tile } from '../models/tile.model';

interface PawnDisplay {
  player: Player;
  container: Container;
  graphics: Graphics;
  activeRing: Graphics;
  shadow: Graphics;
  currentWorldX: number;
  currentWorldY: number;
}

export class PawnRenderer {
  public rootContainer: Container;
  private pawnsMap = new Map<number, PawnDisplay>();
  private activeGlowTween: gsap.core.Tween | null = null;

  constructor() {
    this.rootContainer = new Container();
    this.rootContainer.label = 'pawns-layer';
  }

  public initPawns(players: Player[], tiles: Tile[]): void {
    // Clear existing
    this.rootContainer.removeChildren();
    this.pawnsMap.clear();

    players.forEach(player => {
      const tile = tiles[player.currentStep - 1] || tiles[0];
      const pawn = this.createPawnGraphic(player);

      pawn.currentWorldX = tile.worldX;
      pawn.currentWorldY = tile.worldY;
      pawn.container.position.set(tile.worldX, tile.worldY);

      this.pawnsMap.set(player.id, pawn);
      this.rootContainer.addChild(pawn.container);
    });

    this.repositionPawnsOnSharedTiles(players, tiles, false);
  }

  private createPawnGraphic(player: Player): PawnDisplay {
    const container = new Container();
    container.label = `pawn-${player.id}`;

    // 1. Shadow underneath
    const shadow = new Graphics();
    shadow.ellipse(0, 14, 16, 8);
    shadow.fill({ color: 0x000000, alpha: 0.35 });
    container.addChild(shadow);

    // 2. Active pulsing ring
    const activeRing = new Graphics();
    activeRing.circle(0, 4, 22);
    activeRing.stroke({ width: 3, color: 0xfacc15, alpha: 0.9 });
    activeRing.visible = player.isActive;
    container.addChild(activeRing);

    // 3. 3D Pawn Body
    const graphics = new Graphics();
    const colorHex = parseInt(player.colorHex.replace('#', ''), 16);
    const accentHex = parseInt(player.accentHex.replace('#', ''), 16);

    // Pawn Base
    graphics.ellipse(0, 12, 14, 6);
    graphics.fill({ color: accentHex });
    graphics.ellipse(0, 10, 13, 5);
    graphics.fill({ color: colorHex });

    // Pawn Body Cone
    graphics.poly([
      -10, 10,
      -4, -4,
      4, -4,
      10, 10
    ]);
    graphics.fill({ color: colorHex });

    // Pawn Collar
    graphics.ellipse(0, -4, 6, 2.5);
    graphics.fill({ color: accentHex });

    // Pawn Spherical Head
    graphics.circle(0, -12, 9);
    graphics.fill({ color: colorHex });

    // 3D Specular Highlight on head
    graphics.circle(-2.5, -14.5, 3.5);
    graphics.fill({ color: 0xffffff, alpha: 0.65 });

    container.addChild(graphics);

    return {
      player,
      container,
      graphics,
      activeRing,
      shadow,
      currentWorldX: 0,
      currentWorldY: 0
    };
  }

  public updatePawns(players: Player[], tiles: Tile[], animate: boolean = true): void {
    players.forEach(player => {
      const pawn = this.pawnsMap.get(player.id);
      if (!pawn) return;

      pawn.player = player;
      pawn.activeRing.visible = player.isActive;

      if (player.isActive) {
        this.animateActiveRing(pawn.activeRing);
      }
    });

    this.repositionPawnsOnSharedTiles(players, tiles, animate);
  }

  private animateActiveRing(ring: Graphics): void {
    if (this.activeGlowTween) {
      this.activeGlowTween.kill();
    }
    ring.scale.set(1);
    ring.alpha = 0.9;

    this.activeGlowTween = gsap.to(ring.scale, {
      x: 1.25,
      y: 1.25,
      duration: 0.7,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut'
    });
  }

  // Calculate offsets for multiple pawns on the same tile
  private repositionPawnsOnSharedTiles(players: Player[], tiles: Tile[], animate: boolean): void {
    // Group players by current step
    const stepGroups = new Map<number, Player[]>();
    players.forEach(p => {
      const group = stepGroups.get(p.currentStep) || [];
      group.push(p);
      stepGroups.set(p.currentStep, group);
    });

    stepGroups.forEach((group, step) => {
      const tile = tiles[step - 1];
      if (!tile) return;

      const offsets = this.getPawnOffsets(group.length);

      group.forEach((p, idx) => {
        const pawn = this.pawnsMap.get(p.id);
        if (!pawn) return;

        const offset = offsets[idx] || { x: 0, y: 0 };
        const targetX = tile.worldX + offset.x;
        const targetY = tile.worldY + offset.y;

        pawn.currentWorldX = targetX;
        pawn.currentWorldY = targetY;

        if (animate) {
          gsap.to(pawn.container.position, {
            x: targetX,
            y: targetY,
            duration: 0.22,
            ease: 'power2.out'
          });

          // Small bounce hop on landing
          gsap.fromTo(pawn.container.scale, 
            { y: 0.8, x: 1.15 }, 
            { y: 1.0, x: 1.0, duration: 0.25, ease: 'bounce.out' }
          );
        } else {
          pawn.container.position.set(targetX, targetY);
        }
      });
    });
  }

  private getPawnOffsets(count: number): Array<{ x: number; y: number }> {
    if (count <= 1) return [{ x: 0, y: 0 }];
    if (count === 2) return [{ x: -12, y: 0 }, { x: 12, y: 0 }];
    if (count === 3) return [{ x: -11, y: -8 }, { x: 11, y: -8 }, { x: 0, y: 11 }];
    return [
      { x: -12, y: -10 },
      { x: 12, y: -10 },
      { x: -12, y: 12 },
      { x: 12, y: 12 }
    ];
  }

  public getPawnPosition(playerId: number): { x: number; y: number } | null {
    const pawn = this.pawnsMap.get(playerId);
    return pawn ? { x: pawn.currentWorldX, y: pawn.currentWorldY } : null;
  }

  public getPawnContainer(playerId: number): Container | null {
    const pawn = this.pawnsMap.get(playerId);
    return pawn ? pawn.container : null;
  }
}
