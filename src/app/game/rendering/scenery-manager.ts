import { Container, Sprite, Texture, Assets, Graphics } from 'pixi.js';
import gsap from 'gsap';
import { Tile } from '../models/tile.model';

export class SceneryManager {
  public rootContainer: Container;
  public terrainLayer: Container;
  public waterLayer: Container;
  public bridgesLayer: Container;
  public foliageLayer: Container;
  public animationLayer: Container;

  private occupiedZones: Array<{ x: number; y: number; r: number }> = [];
  private animatedElements: Array<{ update: (delta: number) => void }> = [];
  private animationTicker: number | null = null;

  constructor() {
    this.rootContainer = new Container();
    this.rootContainer.label = 'jungle-scenery-manager';

    this.terrainLayer = new Container();
    this.terrainLayer.label = 'terrain-layer';

    this.waterLayer = new Container();
    this.waterLayer.label = 'water-layer';

    this.bridgesLayer = new Container();
    this.bridgesLayer.label = 'bridges-layer';

    this.foliageLayer = new Container();
    this.foliageLayer.label = 'foliage-layer';

    this.animationLayer = new Container();
    this.animationLayer.label = 'animation-layer';

    this.rootContainer.addChild(this.terrainLayer);
    this.rootContainer.addChild(this.waterLayer);
    this.rootContainer.addChild(this.bridgesLayer);
    this.rootContainer.addChild(this.foliageLayer);
    this.rootContainer.addChild(this.animationLayer);
  }

  // Preload and build scenery
  public async buildJungleScenery(
    tiles: Tile[],
    worldWidth: number,
    worldHeight: number
  ): Promise<void> {
    // 1. Mark all tile positions as strictly protected zones
    this.occupiedZones = tiles.map(t => ({
      x: t.worldX,
      y: t.worldY,
      r: 26 // Protected circular radius per tile to guarantee NO overlap while leaving space between tracks
    }));

    // Asset paths (loaded from public/assets/game/jungle/)
    const assetUrls = [
      '/assets/game/jungle/trees/tree_01.png',
      '/assets/game/jungle/trees/tree_02.png',
      '/assets/game/jungle/trees/tree_03.png',
      '/assets/game/jungle/trees/tree_04.png',
      '/assets/game/jungle/trees/tree_05.png',
      '/assets/game/jungle/trees/tree_06.png',
      '/assets/game/jungle/trees/tree_07.png',
      '/assets/game/jungle/trees/tree_08.png',
      '/assets/game/jungle/trees/tree_09.png',
      '/assets/game/jungle/trees/tree_10.png',
      '/assets/game/jungle/trees/tree_11.png',
      '/assets/game/jungle/trees/tree_12.png',
      '/assets/game/jungle/trees/palm_01.png',
      '/assets/game/jungle/trees/palm_02.png',
      '/assets/game/jungle/trees/palm_03.png',
      '/assets/game/jungle/trees/palm_04.png',
      '/assets/game/jungle/trees/palm_05.png',
      '/assets/game/jungle/bushes/grass_01.png',
      '/assets/game/jungle/bushes/grass_02.png',
      '/assets/game/jungle/bushes/grass_03.png',
      '/assets/game/jungle/bushes/grass_04.png',
      '/assets/game/jungle/bushes/bush_01.png',
      '/assets/game/jungle/bushes/bush_02.png',
      '/assets/game/jungle/bushes/bush_03.png',
      '/assets/game/jungle/bushes/fern_01.png',
      '/assets/game/jungle/bushes/fern_02.png',
      '/assets/game/jungle/bushes/flower_01.png',
      '/assets/game/jungle/bushes/flower_02.png',
      '/assets/game/jungle/rocks/rock_large.png',
      '/assets/game/jungle/rocks/rock_medium.png',
      '/assets/game/jungle/rocks/rock_small.png',
      '/assets/game/jungle/water/water_tile.png',
      '/assets/game/jungle/water/waterfall_tile.png',
      '/assets/game/jungle/water/river_tile.png',
      '/assets/game/jungle/bridges/bridge_wood_horizontal.png',
      '/assets/game/jungle/bridges/bridge_wood_vertical.png',
      '/assets/game/jungle/bridges/bridge_rope.png',
      '/assets/game/jungle/temples/mayan_pyramid.png',
      '/assets/game/jungle/temples/ancient_temple.png',
      '/assets/game/jungle/temples/stone_ruins.png',
      '/assets/game/jungle/animations/ripple_01.png',
      '/assets/game/jungle/animations/sparkle_01.png',
      '/assets/game/jungle/animations/mist_01.png'
    ];

    try {
      await Assets.load(assetUrls);
    } catch {
      // Fallback if individual asset fails
    }

    // 2. Ambient Environmental Animations (Butterflies, water ripples, mist)
    this.initEnvironmentalAnimations(worldWidth, worldHeight);
  }

  // Check whether a point collides with any tile or existing landmark
  private isAreaFree(x: number, y: number, radius: number): boolean {
    for (const zone of this.occupiedZones) {
      const dx = x - zone.x;
      const dy = y - zone.y;
      if (dx * dx + dy * dy < (radius + zone.r) * (radius + zone.r)) {
        return false;
      }
    }
    return true;
  }

  // Register an occupied zone
  private markZoneOccupied(x: number, y: number, radius: number): void {
    this.occupiedZones.push({ x, y, r: radius });
  }

  // ==============================================================
  // 1. Waterways & Bridges
  // ==============================================================
  private placeWaterAndBridges(w: number, h: number): void {
    // Waterfall on top-left cliff
    this.createRealSprite('/assets/game/jungle/water/waterfall_tile.png', 110, 110, 80, 120, this.waterLayer);

    // River segments using downloaded river tiles
    const riverCoords = [
      { x: w * 0.16, y: h * 0.25 },
      { x: w * 0.28, y: h * 0.42 },
      { x: w * 0.42, y: h * 0.40 },
      { x: w * 0.60, y: h * 0.38 },
      { x: w * 0.74, y: h * 0.52 },
      { x: w * 0.88, y: h * 0.46 }
    ];

    riverCoords.forEach(c => {
      this.createRealSprite('/assets/game/jungle/water/river_tile.png', c.x, c.y, 64, 64, this.waterLayer);
    });

    // Real Wooden Bridges spanning river sections
    const bridgePoints = [
      { x: w * 0.44, y: h * 0.41, vert: false },
      { x: w * 0.72, y: h * 0.52, vert: false }
    ];

    bridgePoints.forEach(b => {
      const asset = b.vert
        ? '/assets/game/jungle/bridges/bridge_wood_vertical.png'
        : '/assets/game/jungle/bridges/bridge_wood_horizontal.png';
      this.createRealSprite(asset, b.x, b.y, 64, 48, this.bridgesLayer);
    });
  }

  // ==============================================================
  // 2. Temples, Pyramid & Ruins (Placed across thematic regions)
  // ==============================================================
  private placeTemplesAndRuins(w: number, h: number): void {
    // 1. Region 5: Grand Ancient Temple Sanctuary in upper ceremonial plaza (Steps 801–1000)
    const templeX = w * 0.76;
    const templeY = h * 0.12;
    if (this.isAreaFree(templeX, templeY, 55)) {
      this.createRealSprite('/assets/game/jungle/temples/ancient_temple.png', templeX, templeY, 110, 85, this.foliageLayer);
      this.markZoneOccupied(templeX, templeY, 55);
    }

    // 2. Region 3: Mayan Stepped Pyramid in central scenic island (Steps 401–600)
    const pyramidX = w * 0.5;
    const pyramidY = h * 0.44;
    this.createRealSprite('/assets/game/jungle/temples/mayan_pyramid.png', pyramidX, pyramidY - 20, 150, 110, this.foliageLayer);
    this.markZoneOccupied(pyramidX, pyramidY, 70);

    // 3. Region 3: Overgrown Stone Ruins Wall in ancient jungle clearing
    const ruinsX = w * 0.26;
    const ruinsY = h * 0.54;
    if (this.isAreaFree(ruinsX, ruinsY, 45)) {
      this.createRealSprite('/assets/game/jungle/temples/stone_ruins.png', ruinsX, ruinsY, 80, 58, this.foliageLayer);
      this.markZoneOccupied(ruinsX, ruinsY, 45);
    }

    // 4. Region 4: Mountain Ravine Rope Bridge (Steps 601–800)
    const ropeX = w * 0.38;
    const ropeY = h * 0.30;
    if (this.isAreaFree(ropeX, ropeY, 40)) {
      this.createRealSprite('/assets/game/jungle/bridges/bridge_rope.png', ropeX, ropeY, 70, 42, this.bridgesLayer);
      this.markZoneOccupied(ropeX, ropeY, 36);
    }
  }

  // ==============================================================
  // 3. Intelligent Foliage, Palms, Bushes, Rocks by 5 Wilderness Regions
  // ==============================================================
  private placeFoliageAndRocks(tiles: Tile[], w: number, h: number): void {
    // Seeded PRNG for 100% deterministic, consistent scenery
    let seed = 428931;
    const nextRandom = () => {
      seed = (seed * 16807 + 12345) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    // Regional Tree asset sets
    const r1Trees = [
      '/assets/game/jungle/trees/palm_01.png',
      '/assets/game/jungle/trees/palm_02.png',
      '/assets/game/jungle/trees/palm_03.png',
      '/assets/game/jungle/trees/palm_04.png',
      '/assets/game/jungle/trees/palm_05.png',
      '/assets/game/jungle/trees/tree_01.png',
      '/assets/game/jungle/trees/tree_02.png',
      '/assets/game/jungle/trees/tree_07.png'
    ];
    const r1Flora = [
      '/assets/game/jungle/bushes/flower_01.png',
      '/assets/game/jungle/bushes/flower_02.png',
      '/assets/game/jungle/bushes/fern_01.png',
      '/assets/game/jungle/bushes/grass_01.png',
      '/assets/game/jungle/bushes/grass_02.png'
    ];

    const r2Trees = [
      '/assets/game/jungle/trees/tree_01.png',
      '/assets/game/jungle/trees/tree_02.png',
      '/assets/game/jungle/trees/tree_03.png',
      '/assets/game/jungle/trees/palm_02.png'
    ];
    const r2Flora = [
      '/assets/game/jungle/bushes/fern_01.png',
      '/assets/game/jungle/bushes/grass_04.png',
      '/assets/game/jungle/bushes/bush_01.png',
      '/assets/game/jungle/bushes/grass_03.png'
    ];

    const r3Trees = [
      '/assets/game/jungle/trees/tree_03.png',
      '/assets/game/jungle/trees/tree_04.png',
      '/assets/game/jungle/trees/tree_05.png',
      '/assets/game/jungle/trees/tree_06.png',
      '/assets/game/jungle/trees/tree_10.png'
    ];
    const r3Flora = [
      '/assets/game/jungle/bushes/bush_01.png',
      '/assets/game/jungle/bushes/bush_02.png',
      '/assets/game/jungle/bushes/fern_02.png',
      '/assets/game/jungle/bushes/grass_02.png'
    ];

    const r4Trees = [
      '/assets/game/jungle/trees/tree_08.png',
      '/assets/game/jungle/trees/tree_09.png',
      '/assets/game/jungle/trees/tree_11.png',
      '/assets/game/jungle/trees/tree_12.png'
    ];
    const r4Flora = [
      '/assets/game/jungle/bushes/bush_03.png',
      '/assets/game/jungle/bushes/grass_04.png',
      '/assets/game/jungle/bushes/bush_02.png'
    ];

    const r5Trees = [
      '/assets/game/jungle/trees/palm_01.png',
      '/assets/game/jungle/trees/palm_03.png',
      '/assets/game/jungle/trees/tree_01.png',
      '/assets/game/jungle/trees/tree_02.png'
    ];
    const r5Flora = [
      '/assets/game/jungle/bushes/flower_01.png',
      '/assets/game/jungle/bushes/grass_01.png',
      '/assets/game/jungle/bushes/bush_01.png'
    ];

    const rockAssets = [
      '/assets/game/jungle/rocks/rock_large.png',
      '/assets/game/jungle/rocks/rock_medium.png',
      '/assets/game/jungle/rocks/rock_small.png'
    ];

    // Helper to get regional asset pools based on Y position
    const getRegionAssets = (y: number) => {
      if (y >= h * 0.80) return { trees: r1Trees, flora: r1Flora, rockChance: 0.15 };
      if (y >= h * 0.60) return { trees: r2Trees, flora: r2Flora, rockChance: 0.35 };
      if (y >= h * 0.40) return { trees: r3Trees, flora: r3Flora, rockChance: 0.30 };
      if (y >= h * 0.20) return { trees: r4Trees, flora: r4Flora, rockChance: 0.55 };
      return { trees: r5Trees, flora: r5Flora, rockChance: 0.15 };
    };

    // A. Perimeter Forest Trees (Organically clustered along borders)
    for (let x = 60; x < w - 60; x += 110) {
      if (nextRandom() > 0.3) {
        const topPool = getRegionAssets(50);
        const treeTop = topPool.trees[Math.floor(nextRandom() * topPool.trees.length)];
        this.createRealSprite(treeTop, x + (nextRandom() * 30 - 15), 45 + (nextRandom() * 20 - 10), 68, 85, this.foliageLayer);
      }

      if (nextRandom() > 0.35) {
        const botPool = getRegionAssets(h - 50);
        const treeBot = botPool.trees[Math.floor(nextRandom() * botPool.trees.length)];
        this.createRealSprite(treeBot, x + (nextRandom() * 30 - 15), h - 50 + (nextRandom() * 20 - 10), 68, 85, this.foliageLayer);
      }
    }

    for (let y = 80; y < h - 80; y += 95) {
      const sidePool = getRegionAssets(y);
      if (nextRandom() > 0.35) {
        const treeLeft = sidePool.trees[Math.floor(nextRandom() * sidePool.trees.length)];
        this.createRealSprite(treeLeft, 45 + (nextRandom() * 20 - 10), y + (nextRandom() * 25 - 12), 65, 82, this.foliageLayer);
      }
      if (nextRandom() > 0.35) {
        const treeRight = sidePool.trees[Math.floor(nextRandom() * sidePool.trees.length)];
        this.createRealSprite(treeRight, w - 45 + (nextRandom() * 20 - 10), y + (nextRandom() * 25 - 12), 65, 82, this.foliageLayer);
      }
    }

    // B. Organic Foliage and Rock Accents in Landscape Channels between Tracks
    for (let track = 0; track < 40; track++) {
      const trackY = h - 160 - track * 155;
      const gapY = trackY - 78;
      const reg = getRegionAssets(gapY);

      // 3 to 5 natural feature spots per landscape channel
      const numSpots = 3 + Math.floor(nextRandom() * 3);
      for (let s = 0; s < numSpots; s++) {
        const posX = 160 + nextRandom() * (w - 320);
        const posY = gapY + (nextRandom() * 36 - 18);

        if (this.isAreaFree(posX, posY, 32)) {
          const tree = reg.trees[Math.floor(nextRandom() * reg.trees.length)];
          this.createRealSprite(tree, posX, posY, 58, 72, this.foliageLayer);
          this.markZoneOccupied(posX, posY, 30);
        } else if (this.isAreaFree(posX, posY, 20)) {
          if (nextRandom() > reg.rockChance) {
            const bush = reg.flora[Math.floor(nextRandom() * reg.flora.length)];
            this.createRealSprite(bush, posX, posY, 36, 32, this.foliageLayer);
          } else {
            const rock = rockAssets[Math.floor(nextRandom() * rockAssets.length)];
            this.createRealSprite(rock, posX, posY, 38, 32, this.foliageLayer);
          }
          this.markZoneOccupied(posX, posY, 18);
        }
      }
    }
  }

  // Create real sprite helper with error handling
  private createRealSprite(
    assetPath: string,
    x: number,
    y: number,
    width: number,
    height: number,
    parent: Container
  ): Sprite | null {
    try {
      const tex = Texture.from(assetPath);
      const sprite = new Sprite(tex);
      sprite.anchor.set(0.5);
      sprite.position.set(x, y);
      sprite.width = width;
      sprite.height = height;
      parent.addChild(sprite);
      return sprite;
    } catch {
      return null;
    }
  }

  // ==============================================================
  // 4. Subtle Environmental Animations
  // ==============================================================
  private initEnvironmentalAnimations(w: number, h: number): void {
    // 1. Water Ripples on river bends
    const rippleSpots = [
      { x: w * 0.28, y: h * 0.42 },
      { x: w * 0.60, y: h * 0.38 },
      { x: 110, y: 220 } // waterfall splash pool
    ];

    rippleSpots.forEach((spot, idx) => {
      const ripple = this.createRealSprite('/assets/game/jungle/animations/ripple_01.png', spot.x, spot.y, 36, 18, this.animationLayer);
      if (ripple) {
        ripple.alpha = 0.5;
        gsap.to(ripple.scale, {
          x: 1.6,
          y: 1.6,
          duration: 1.8 + idx * 0.3,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut'
        });
        gsap.to(ripple, {
          alpha: 0.15,
          duration: 1.8 + idx * 0.3,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut'
        });
      }
    });

    // 2. Animated Butterflies fluttering across scenic jungle clearings
    const butterflyColors = [0x38bdf8, 0xfacc15, 0xf43f5e];
    for (let i = 0; i < 4; i++) {
      const bfContainer = new Container();
      const wingLeft = new Graphics();
      const wingRight = new Graphics();

      wingLeft.ellipse(-5, 0, 6, 4);
      wingLeft.fill({ color: butterflyColors[i % butterflyColors.length] });

      wingRight.ellipse(5, 0, 6, 4);
      wingRight.fill({ color: butterflyColors[i % butterflyColors.length] });

      bfContainer.addChild(wingLeft);
      bfContainer.addChild(wingRight);

      const startX = 200 + i * (w * 0.22);
      const startY = 160 + i * (h * 0.2);
      bfContainer.position.set(startX, startY);
      this.animationLayer.addChild(bfContainer);

      // Wing flutter
      gsap.to(wingLeft.scale, { x: 0.2, duration: 0.12, repeat: -1, yoyo: true, ease: 'sine.inOut' });
      gsap.to(wingRight.scale, { x: 0.2, duration: 0.12, repeat: -1, yoyo: true, ease: 'sine.inOut' });

      // Gentle curved flight path
      gsap.to(bfContainer.position, {
        x: `+=${80 * (i % 2 === 0 ? 1 : -1)}`,
        y: `+=${45}`,
        duration: 4.5 + i,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });
    }

    // 3. Waterfall Mist overlay
    const mist = this.createRealSprite('/assets/game/jungle/animations/mist_01.png', 110, 215, 90, 45, this.animationLayer);
    if (mist) {
      mist.alpha = 0.45;
      gsap.to(mist.scale, {
        x: 1.25,
        y: 1.2,
        duration: 2.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });
    }
  }

  public destroy(): void {
    if (this.animationTicker) {
      cancelAnimationFrame(this.animationTicker);
    }
    this.rootContainer.destroy({ children: true });
  }
}
