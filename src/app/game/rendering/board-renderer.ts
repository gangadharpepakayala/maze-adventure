import { Application, Container, Graphics, Text, TextStyle } from 'pixi.js';
import { Tile, SpecialTileType } from '../models/tile.model';
import { Player } from '../models/player.model';
import { CameraController } from './camera-controller';
import { PawnRenderer } from './pawn-renderer';
import { EffectsManager } from './effects-manager';
import { SceneryManager } from './scenery-manager';
import { SoundManager } from '../audio/sound-manager';
import { BoardConfig, DEFAULT_BOARD_CONFIG } from '../engine/board-generator';

export class BoardRenderer {
  public app: Application | null = null;
  public worldContainer: Container;
  public cameraController: CameraController | null = null;
  public pawnRenderer: PawnRenderer;
  public effectsManager: EffectsManager;
  public sceneryManager: SceneryManager;

  private config: BoardConfig;
  private tilesLayer: Container;
  private pathLayer: Graphics;
  private sceneryLayer: Graphics;
  private backgroundLayer: Graphics;
  private landmarksLayer: Graphics;

  public worldWidth: number = 0;
  public worldHeight: number = 0;

  constructor(config: Partial<BoardConfig> = {}) {
    this.config = { ...DEFAULT_BOARD_CONFIG, ...config };
    this.worldContainer = new Container();
    this.worldContainer.label = 'world';

    this.backgroundLayer = new Graphics();
    this.sceneryLayer = new Graphics();
    this.pathLayer = new Graphics();
    this.landmarksLayer = new Graphics();
    this.tilesLayer = new Container();
    this.tilesLayer.label = 'tiles-layer';

    this.pawnRenderer = new PawnRenderer();
    this.effectsManager = new EffectsManager();
    this.sceneryManager = new SceneryManager();

    // Visual stacking order:
    // 1. Base terrain background
    // 2. Vector terrain features (cliffs/riverbeds)
    // 3. Real downloaded jungle sprites (trees, palms, bushes, rocks, bridges, ruins)
    // 4. Landmarks & path ribbon
    // 5. 1000 numbered tiles (ALWAYS on top, numbers 100% visible)
    // 6. Player pawns
    // 7. Dynamic effects overlay
    this.worldContainer.addChild(this.backgroundLayer);
    this.worldContainer.addChild(this.sceneryLayer);
    this.worldContainer.addChild(this.landmarksLayer);
    this.worldContainer.addChild(this.sceneryManager.rootContainer);
    this.worldContainer.addChild(this.pathLayer);
    this.worldContainer.addChild(this.tilesLayer);
    this.worldContainer.addChild(this.pawnRenderer.rootContainer);
    this.worldContainer.addChild(this.effectsManager.rootContainer);
  }

  public async init(containerElement: HTMLElement, tiles: Tile[]): Promise<void> {
    const { paddingY, tileHeight } = this.config;
    let maxY = -Infinity;
    tiles.forEach(t => {
      maxY = Math.max(maxY, t.worldY);
    });
    this.worldWidth = 1200;
    this.worldHeight = Math.ceil(maxY + paddingY + tileHeight + 40);

    this.app = new Application();
    await this.app.init({
      resizeTo: containerElement,
      backgroundColor: 0x1f3c1a, // Deep lush tropical jungle perimeter
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true
    });

    containerElement.appendChild(this.app.canvas);
    this.app.stage.addChild(this.worldContainer);

    this.cameraController = new CameraController(
      this.worldContainer,
      this.app.canvas,
      { worldWidth: this.worldWidth, worldHeight: this.worldHeight }
    );

    // Build the complete immersive jungle board
    this.renderJungleTerrain();
    this.renderWaterwaysAndWaterfall();
    this.renderBridgesAndLandmarks(tiles);

    // Build real downloaded game assets scenery (trees, palms, bushes, rocks, bridges, ruins, ambient animations)
    await this.sceneryManager.buildJungleScenery(tiles, this.worldWidth, this.worldHeight);

    this.renderPath(tiles);
    this.renderVegetationAndFlora();
    this.renderTiles(tiles);

    // Initial fit to screen
    this.cameraController.fitToScreen(false);

    window.addEventListener('resize', () => {
      if (this.app && this.cameraController) {
        if (this.cameraController.isMobileDevice()) {
          this.cameraController.reclampCurrentView();
        } else {
          this.cameraController.fitToScreen(true);
        }
      }
    });
  }

  // ==============================================================
  // 1. Five Distinct Jungle Wilderness Environments (Steps 1 to 1000)
  // ==============================================================
  private renderJungleTerrain(): void {
    const bg = this.backgroundLayer;
    const w = this.worldWidth;
    const h = this.worldHeight;

    // 1. Board Outer Perimeter Border Frame
    bg.roundRect(8, 8, w - 16, h - 16, 36);
    bg.fill({ color: 0x182c16 }); // Deep ancient jungle frame
    bg.stroke({ width: 8, color: 0x0f1c0d });

    // 2. FIVE ENVIRONMENTAL REGIONS (Bottom to Top Journey: Steps 1 to 1000)
    // Region 5: Sun Temple Sanctuary (Y: 16 to 1400 | Steps 801–1000)
    bg.rect(16, 16, w - 32, 1384);
    bg.fill({ color: 0x854d0e }); // Golden sun temple earthen courtyards
    // Ceremonial golden stone courtyards & sunburst clearings
    bg.circle(w * 0.5, 380, 260);
    bg.fill({ color: 0xb45309, alpha: 0.6 });
    bg.circle(w * 0.5, 380, 180);
    bg.fill({ color: 0xd97706, alpha: 0.5 });
    bg.circle(w * 0.25, 600, 190);
    bg.fill({ color: 0x92400e, alpha: 0.5 });
    bg.circle(w * 0.75, 600, 190);
    bg.fill({ color: 0x92400e, alpha: 0.5 });

    // Distant mountain silhouette against golden morning sky at the summit
    bg.poly([
      16, 16,
      w - 16, 16,
      w - 16, 120,
      w * 0.85, 65,
      w * 0.70, 130,
      w * 0.55, 55,
      w * 0.40, 120,
      w * 0.25, 45,
      16, 130
    ]);
    bg.fill({ color: 0x334155, alpha: 0.85 }); // Misty mountain peaks

    // Region 4: Mountain Forest & Rocky Ridges (Y: 1400 to 2750 | Steps 601–800)
    bg.rect(16, 1400, w - 32, 1350);
    bg.fill({ color: 0x3f3f46 }); // Highland mountain slate & crags
    // Plateau rock outcrops
    bg.ellipse(w * 0.3, 1800, 320, 110);
    bg.fill({ color: 0x52525b, alpha: 0.7 });
    bg.ellipse(w * 0.75, 2200, 280, 100);
    bg.fill({ color: 0x475569, alpha: 0.65 });
    bg.ellipse(w * 0.5, 2500, 300, 95);
    bg.fill({ color: 0x52525b, alpha: 0.6 });

    // Region 3: Deep Ancient Rainforest & Overgrown Ruins (Y: 2750 to 4150 | Steps 401–600)
    bg.rect(16, 2750, w - 32, 1400);
    bg.fill({ color: 0x224a27 }); // Deep mysterious rainforest canopy
    // Ancient mossy stone foundations & dark jungle clearings
    bg.ellipse(w * 0.5, 3300, 340, 120);
    bg.fill({ color: 0x2f6336, alpha: 0.75 });
    bg.ellipse(w * 0.22, 3700, 260, 95);
    bg.fill({ color: 0x1f4722, alpha: 0.8 });
    bg.ellipse(w * 0.8, 3850, 270, 100);
    bg.fill({ color: 0x2a5930, alpha: 0.75 });

    // Region 2: Riverbank Wetlands & Waterside Greenery (Y: 4150 to 5350 | Steps 201–400)
    bg.rect(16, 4150, w - 32, 1200);
    bg.fill({ color: 0x2d6a36 }); // River wetlands
    // Wetland water moss & silt meadows
    bg.ellipse(w * 0.4, 4500, 320, 105);
    bg.fill({ color: 0x3a7842, alpha: 0.7 });
    bg.ellipse(w * 0.78, 4800, 280, 95);
    bg.fill({ color: 0x448a4c, alpha: 0.65 });
    bg.ellipse(w * 0.2, 5100, 250, 90);
    bg.fill({ color: 0x34703b, alpha: 0.75 });

    // Region 1: Tropical Forest Meadow & Basecamp (Y: 5350 to h - 16 | Steps 1–200)
    bg.rect(16, 5350, w - 32, h - 5350 - 16);
    bg.fill({ color: 0x3e7e34 }); // Fresh lush tropical turf
    // Sunlit flowering clearings
    bg.ellipse(w * 0.3, 5600, 300, 100);
    bg.fill({ color: 0x4ca03e, alpha: 0.5 });
    bg.ellipse(w * 0.75, 5800, 310, 105);
    bg.fill({ color: 0x54af45, alpha: 0.45 });
    bg.ellipse(w * 0.5, 6050, 320, 110);
    bg.fill({ color: 0x438e37, alpha: 0.55 });

    // 3. Multi-layer Organic Turf Clearings & Shading
    const turfClearings = [
      { x: w * 0.25, y: 700, rx: 160, ry: 60, c: 0x9a5b14 },
      { x: w * 0.72, y: 1100, rx: 180, ry: 65, c: 0x9a5b14 },
      { x: w * 0.35, y: 1600, rx: 190, ry: 70, c: 0x475569 },
      { x: w * 0.65, y: 2000, rx: 180, ry: 65, c: 0x52525b },
      { x: w * 0.3, y: 3100, rx: 200, ry: 75, c: 0x27542c },
      { x: w * 0.7, y: 3500, rx: 210, ry: 80, c: 0x27542c },
      { x: w * 0.38, y: 4400, rx: 190, ry: 70, c: 0x387d44 },
      { x: w * 0.68, y: 4700, rx: 200, ry: 75, c: 0x387d44 },
      { x: w * 0.32, y: 5500, rx: 220, ry: 80, c: 0x48963b },
      { x: w * 0.68, y: 5900, rx: 220, ry: 80, c: 0x48963b }
    ];
    turfClearings.forEach(tc => {
      bg.ellipse(tc.x, tc.y, tc.rx, tc.ry);
      bg.fill({ color: tc.c, alpha: 0.35 });
    });
  }

  // ==============================================================
  // 2. Cascading Mountain Waterfalls & Winding Rivers
  // ==============================================================
  private renderWaterwaysAndWaterfall(): void {
    const sc = this.sceneryLayer;
    const w = this.worldWidth;
    const h = this.worldHeight;

    // --- 🌊 RIVERS RUN ACROSS EVERY 4 TRACKS (Leaving lush jungle in between) ---
    // The road has 40 tracks (Y: from ~6205 at Track 0 to ~160 at Track 39).
    // River 1: between Track 1 & 2 (Y ≈ 5972)
    // River 2: between Track 5 & 6 (Y ≈ 5352)
    // River 3: between Track 9 & 10 (Y ≈ 4732)
    // River 4: between Track 13 & 14 (Y ≈ 4112)
    // River 5: between Track 17 & 18 (Y ≈ 3492)
    // River 6: between Track 21 & 22 (Y ≈ 2872)
    // River 7: between Track 25 & 26 (Y ≈ 2252)
    // River 8: between Track 29 & 30 (Y ≈ 1632)
    // River 9: between Track 33 & 34 (Y ≈ 1012)
    // River 10: between Track 37 & 38 (Y ≈ 392)
    const riverGaps = [
      { y: 5972, waveAmp: 16 }, // River 1
      { y: 5352, waveAmp: 15 }, // River 2
      { y: 4732, waveAmp: 18 }, // River 3
      { y: 4112, waveAmp: 14 }, // River 4
      { y: 3492, waveAmp: 17 }, // River 5
      { y: 2872, waveAmp: 15 }, // River 6
      { y: 2252, waveAmp: 19 }, // River 7
      { y: 1632, waveAmp: 14 }, // River 8
      { y: 1012, waveAmp: 16 }, // River 9
      { y: 392,  waveAmp: 14 }  // River 10
    ];

    riverGaps.forEach((rg, idx) => {
      const ry = rg.y;
      const amp = rg.waveAmp;
      const dir = idx % 2 === 0 ? 1 : -1;

      // 1. Riverbed Sandy Bank / Moist Earth Margins
      sc.moveTo(10, ry + dir * 6);
      sc.bezierCurveTo(w * 0.28, ry - amp * dir, w * 0.70, ry + amp * dir, w - 10, ry - dir * 4);
      sc.stroke({ width: 56, color: 0x3d2b18, alpha: 0.65, cap: 'round' });

      // 2. Deep Sapphire River Bed
      sc.moveTo(10, ry + dir * 6);
      sc.bezierCurveTo(w * 0.28, ry - amp * dir, w * 0.70, ry + amp * dir, w - 10, ry - dir * 4);
      sc.stroke({ width: 42, color: 0x0284c7, cap: 'round' });

      // 3. Rushing Turquoise Water Current
      sc.moveTo(10, ry + dir * 6);
      sc.bezierCurveTo(w * 0.28, ry - amp * dir, w * 0.70, ry + amp * dir, w - 10, ry - dir * 4);
      sc.stroke({ width: 28, color: 0x38bdf8, cap: 'round' });

      // 4. Sparkling White Foam Ripple Highlights
      sc.moveTo(10, ry + dir * 6);
      sc.bezierCurveTo(w * 0.28, ry - amp * dir, w * 0.70, ry + amp * dir, w - 10, ry - dir * 4);
      sc.stroke({ width: 7, color: 0xf0fdfa, alpha: 0.85, cap: 'round' });

      // Riverbank decorative pebbles
      for (let px = 60; px < w - 60; px += 140) {
        const offY = ((px * 17) % 18) - 9;
        sc.ellipse(px, ry + offY + 22, 5, 3);
        sc.fill({ color: 0x78716c });
        sc.ellipse(px + 45, ry - offY - 22, 6, 3.5);
        sc.fill({ color: 0xa8a29e });
      }
    });

    // --- 🏞️ DRAMATIC CASCADING WATERFALLS ---
    const waterfalls = [
      { x: 90, y: 5930, height: 95 },  // Basecamp Highland Waterfall (Panel 1)
      { x: w - 90, y: 4680, height: 100 }, // Wetland Falls (Right side)
      { x: 90, y: 2210, height: 110 }, // Mountain Ravine Falls
      { x: w - 90, y: 960, height: 95 }   // Sun Temple Falls
    ];

    waterfalls.forEach(wf => {
      // Rocky cliff terrace
      sc.roundRect(wf.x - 55, wf.y - wf.height * 0.5, 110, wf.height, 14);
      sc.fill({ color: 0x334155 });
      sc.stroke({ width: 4, color: 0x1e293b });

      // Upper rock ledge
      sc.roundRect(wf.x - 45, wf.y - wf.height * 0.5 + 4, 90, 24, 8);
      sc.fill({ color: 0x475569 });

      // Cascading water streams down cliff
      sc.roundRect(wf.x - 30, wf.y - wf.height * 0.45, 60, wf.height * 0.8, 6);
      sc.fill({ color: 0x38bdf8 });
      sc.roundRect(wf.x - 18, wf.y - wf.height * 0.45, 36, wf.height * 0.8, 4);
      sc.fill({ color: 0xf0f9ff });

      // Waterfall mist & foaming splash pool at base
      sc.ellipse(wf.x, wf.y + wf.height * 0.45, 52, 22);
      sc.fill({ color: 0x0284c7 });
      sc.ellipse(wf.x, wf.y + wf.height * 0.45, 40, 16);
      sc.fill({ color: 0x38bdf8 });
      sc.ellipse(wf.x, wf.y + wf.height * 0.45, 26, 10);
      sc.fill({ color: 0xffffff, alpha: 0.85 });
    });
  }

  // ==============================================================
  // 3. Landmarks: Mayan Pyramid, Skull Cave, Bridges, START & FINISH
  // ==============================================================
  private renderBridgesAndLandmarks(tiles: Tile[]): void {
    const lm = this.landmarksLayer;
    const w = this.worldWidth;

    const tile1 = tiles[0] || { worldX: 200, worldY: 6205 };
    const tile1000 = tiles[tiles.length - 1] || { worldX: 200, worldY: 160 };

    // --- 🏕️ STEP 1 START BASECAMP SIGNPOST (Right beside Step 1) ---
    const startSignX = 90;
    const startSignY = tile1.worldY;

    // Two sturdy wooden log posts
    lm.rect(startSignX - 22, startSignY - 28, 8, 48);
    lm.fill({ color: 0x451a03 });
    lm.rect(startSignX + 14, startSignY - 28, 8, 48);
    lm.fill({ color: 0x451a03 });

    // Carved Wooden Signboard
    lm.roundRect(startSignX - 38, startSignY - 26, 76, 28, 6);
    lm.fill({ color: 0x78350f });
    lm.stroke({ width: 3, color: 0x451a03 });

    // Wood Grain Planks
    lm.rect(startSignX - 35, startSignY - 14, 70, 2);
    lm.fill({ color: 0x451a03, alpha: 0.6 });

    // Red Adventure Pennant Flag on Flagpole
    lm.rect(startSignX + 16, startSignY - 55, 4, 28);
    lm.fill({ color: 0xd97706 });
    lm.poly([
      startSignX + 20, startSignY - 55,
      startSignX + 46, startSignY - 43,
      startSignX + 20, startSignY - 31
    ]);
    lm.fill({ color: 0xef4444 }); // Bold red flag

    // Engraved "START" Text
    const startSignStyle = new TextStyle({
      fontFamily: 'Outfit, Segoe UI, sans-serif',
      fontSize: 14,
      fontWeight: 'bold',
      fill: 0xfef08a,
      stroke: { color: 0x451a03, width: 2 },
      align: 'center'
    });
    const startLabel = new Text({ text: 'START', style: startSignStyle });
    startLabel.anchor.set(0.5);
    startLabel.position.set(startSignX, startSignY - 12);
    this.landmarksLayer.addChild(startLabel);

    // --- 📜 "Road to 1000 - The Jungle Adventure" Carved Wooden Plaque (matching reference panel 1) ---
    const plaqueX = 92;
    const plaqueY = 6125;
    lm.roundRect(plaqueX - 70, plaqueY - 20, 140, 40, 8);
    lm.fill({ color: 0x78350f });
    lm.stroke({ width: 3, color: 0x451a03 });
    lm.rect(plaqueX - 65, plaqueY - 1, 130, 2);
    lm.fill({ color: 0x451a03, alpha: 0.5 });

    const roadTitleStyle = new TextStyle({
      fontFamily: 'Cinzel, Outfit, serif',
      fontSize: 11,
      fontWeight: 'bold',
      fill: 0xfef08a,
      stroke: { color: 0x451a03, width: 2 },
      align: 'center'
    });
    const roadTitle = new Text({ text: 'Road to 1000', style: roadTitleStyle });
    roadTitle.anchor.set(0.5);
    roadTitle.position.set(plaqueX, plaqueY - 7);
    this.landmarksLayer.addChild(roadTitle);

    const roadSubStyle = new TextStyle({
      fontFamily: 'Outfit, sans-serif',
      fontSize: 8.5,
      fontWeight: '600',
      fill: 0xffffff,
      align: 'center'
    });
    const roadSub = new Text({ text: 'The Jungle Adventure', style: roadSubStyle });
    roadSub.anchor.set(0.5);
    roadSub.position.set(plaqueX, plaqueY + 7);
    this.landmarksLayer.addChild(roadSub);

    // --- 🏛️👑 STEP 1000: THE HIDDEN GOLDEN SANCTUARY OF EL DORADO OVERFLOWING WITH GOLD ---
    const sanctuaryX = tile1000.worldX; // 200
    const sanctuaryY = tile1000.worldY - 20;

    // 1. Radiant Golden Sunburst Aura & Light Beams streaming from the sanctuary
    lm.circle(sanctuaryX, sanctuaryY - 35, 95);
    lm.fill({ color: 0xfef08a, alpha: 0.22 });
    lm.circle(sanctuaryX, sanctuaryY - 35, 70);
    lm.fill({ color: 0xfde047, alpha: 0.35 });
    lm.circle(sanctuaryX, sanctuaryY - 35, 48);
    lm.fill({ color: 0xfacc15, alpha: 0.45 });

    // 2. Palace Ground Shadow
    lm.ellipse(sanctuaryX, sanctuaryY + 45, 130, 32);
    lm.fill({ color: 0x000000, alpha: 0.35 });

    // 3. Multi-tier Carved Golden Temple Base Terraces
    // Terrace Tier 1
    lm.roundRect(sanctuaryX - 110, sanctuaryY + 15, 220, 24, 6);
    lm.fill({ color: 0xb45309 });
    lm.stroke({ width: 2, color: 0x78350f });

    // Terrace Tier 2
    lm.roundRect(sanctuaryX - 95, sanctuaryY - 2, 190, 22, 5);
    lm.fill({ color: 0xd97706 });
    lm.stroke({ width: 2, color: 0x92400e });

    // Terrace Tier 3 (Main Hall Platform)
    lm.roundRect(sanctuaryX - 80, sanctuaryY - 18, 160, 20, 4);
    lm.fill({ color: 0xf59e0b });
    lm.stroke({ width: 1.5, color: 0xb45309 });

    // 4. Grand Golden Colonnade & Palace Sanctuary Hall
    lm.roundRect(sanctuaryX - 70, sanctuaryY - 65, 140, 50, 4);
    lm.fill({ color: 0xfbbf24 });
    lm.stroke({ width: 2.5, color: 0xb45309 });

    // 4 Solid Golden Carved Totem Pillars
    [-58, -20, 20, 58].forEach(px => {
      lm.rect(sanctuaryX + px - 7, sanctuaryY - 65, 14, 48);
      lm.fill({ color: 0xfde047 });
      lm.stroke({ width: 1.5, color: 0xd97706 });

      // Pillar capital and base
      lm.rect(sanctuaryX + px - 9, sanctuaryY - 68, 18, 5);
      lm.fill({ color: 0xfef08a });
      lm.rect(sanctuaryX + px - 9, sanctuaryY - 20, 18, 5);
      lm.fill({ color: 0xd97706 });
    });

    // 5. Blazing Golden Treasury Vault Entrance (Center Doorway)
    lm.roundRect(sanctuaryX - 22, sanctuaryY - 58, 44, 40, 6);
    lm.fill({ color: 0x451a03 });
    // Golden interior light glow
    lm.roundRect(sanctuaryX - 18, sanctuaryY - 54, 36, 36, 4);
    lm.fill({ color: 0xffedd5 });
    lm.roundRect(sanctuaryX - 12, sanctuaryY - 48, 24, 30, 3);
    lm.fill({ color: 0xfde047 });

    // 6. Stepped Golden Temple Roof with Solar Crest
    lm.poly([
      sanctuaryX - 75, sanctuaryY - 65,
      sanctuaryX + 75, sanctuaryY - 65,
      sanctuaryX + 50, sanctuaryY - 95,
      sanctuaryX - 50, sanctuaryY - 95
    ]);
    lm.fill({ color: 0xfacc15 });
    lm.stroke({ width: 2.5, color: 0x92400e });

    // Sun Disc Altar Crest
    lm.circle(sanctuaryX, sanctuaryY - 104, 16);
    lm.fill({ color: 0xfef08a });
    lm.stroke({ width: 3, color: 0xb45309 });
    // Sun rays disc
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      lm.moveTo(sanctuaryX + Math.cos(a) * 16, sanctuaryY - 104 + Math.sin(a) * 16);
      lm.lineTo(sanctuaryX + Math.cos(a) * 23, sanctuaryY - 104 + Math.sin(a) * 23);
      lm.stroke({ width: 2.5, color: 0xfde047 });
    }

    // 7. HEAPS & MOUNTAINS OF GLITTERING GOLD, COINS & TREASURE CHESTS!
    // Left Treasure Chest (spilling gold coins)
    lm.roundRect(sanctuaryX - 105, sanctuaryY + 6, 26, 18, 3);
    lm.fill({ color: 0x78350f });
    lm.stroke({ width: 1.5, color: 0xfacc15 });
    lm.circle(sanctuaryX - 92, sanctuaryY + 15, 2.5);
    lm.fill({ color: 0xfde047 });

    // Right Treasure Chest (overflowing with diamonds and gold)
    lm.roundRect(sanctuaryX + 80, sanctuaryY + 6, 26, 18, 3);
    lm.fill({ color: 0x78350f });
    lm.stroke({ width: 1.5, color: 0xfacc15 });
    lm.circle(sanctuaryX + 93, sanctuaryY + 15, 2.5);
    lm.fill({ color: 0xfde047 });

    // Mounds of glistening gold coins all along the courtyard base!
    const goldPiles = [
      { x: sanctuaryX - 85, y: sanctuaryY + 22, count: 14 },
      { x: sanctuaryX - 50, y: sanctuaryY + 24, count: 18 },
      { x: sanctuaryX - 20, y: sanctuaryY + 25, count: 20 },
      { x: sanctuaryX + 15, y: sanctuaryY + 25, count: 20 },
      { x: sanctuaryX + 48, y: sanctuaryY + 24, count: 18 },
      { x: sanctuaryX + 80, y: sanctuaryY + 22, count: 14 }
    ];

    goldPiles.forEach(p => {
      // Golden mound base
      lm.ellipse(p.x, p.y, 16, 7);
      lm.fill({ color: 0xca8a04 });

      for (let c = 0; c < p.count; c++) {
        const cx = p.x + ((c * 7) % 24) - 12;
        const cy = p.y - ((c * 4) % 12);
        lm.circle(cx, cy, 3.5);
        lm.fill({ color: c % 3 === 0 ? 0xfef08a : c % 3 === 1 ? 0xfde047 : 0xfacc15 });
        lm.stroke({ width: 0.6, color: 0xb45309 });
      }
    });

    // 8. Triumphal Golden Plaque & Trophy
    const finishPlaqueY = sanctuaryY + 44;
    lm.roundRect(sanctuaryX - 58, finishPlaqueY - 12, 116, 24, 6);
    lm.fill({ color: 0xd97706 });
    lm.stroke({ width: 2.5, color: 0x92400e });

    const finishSignStyle = new TextStyle({
      fontFamily: 'Cinzel, Outfit, serif',
      fontSize: 12,
      fontWeight: '800',
      fill: 0xffffff,
      stroke: { color: 0x78350f, width: 2.5 },
      align: 'center'
    });
    const finishLabel = new Text({ text: '1000 FINISH', style: finishSignStyle });
    finishLabel.anchor.set(0.5);
    finishLabel.position.set(sanctuaryX, finishPlaqueY);
    this.landmarksLayer.addChild(finishLabel);

    // Golden Trophy Cup
    const trophyStyle = new TextStyle({ fontSize: 28, align: 'center' });
    const trophyText = new Text({ text: '🏆', style: trophyStyle });
    trophyText.anchor.set(0.5);
    trophyText.position.set(sanctuaryX, sanctuaryY - 130);
    this.landmarksLayer.addChild(trophyText);

    // --- 🌉 10 WOODEN FOOTBRIDGES ACROSS THE RIVERS ---
    const bridgeConfigs = [
      { x: 520, y: 5972 },
      { x: 680, y: 5352 },
      { x: 440, y: 4732 },
      { x: 740, y: 4112 },
      { x: 500, y: 3492 },
      { x: 660, y: 2872 },
      { x: 420, y: 2252 },
      { x: 720, y: 1632 },
      { x: 480, y: 1012 },
      { x: 640, y: 392 }
    ];

    bridgeConfigs.forEach(b => {
      // Bridge Timber Shadow spanning vertically over river
      lm.rect(b.x - 26, b.y - 36, 52, 72);
      lm.fill({ color: 0x000000, alpha: 0.35 });

      // Longitudinal Support Beams spanning North to South across river
      lm.rect(b.x - 22, b.y - 36, 5, 72);
      lm.fill({ color: 0x451a03 });
      lm.rect(b.x + 17, b.y - 36, 5, 72);
      lm.fill({ color: 0x451a03 });

      // Horizontal Wooden Cross-Planks
      for (let p = -32; p <= 32; p += 8) {
        lm.rect(b.x - 23, b.y + p, 46, 6);
        lm.fill({ color: Math.abs(p) % 16 === 0 ? 0x92400e : 0x78350f });
        // Nail heads
        lm.circle(b.x - 18, b.y + p + 3, 1);
        lm.fill({ color: 0x27170a });
        lm.circle(b.x + 18, b.y + p + 3, 1);
        lm.fill({ color: 0x27170a });
      }

      // Twisted Rope Handrails spanning vertically
      lm.moveTo(b.x - 22, b.y - 36);
      lm.lineTo(b.x - 22, b.y + 36);
      lm.stroke({ width: 3.5, color: 0xd97706 });

      lm.moveTo(b.x + 22, b.y - 36);
      lm.lineTo(b.x + 22, b.y + 36);
      lm.stroke({ width: 3.5, color: 0xd97706 });

      // Vertical Support Posts anchored in riverbanks
      [-32, 0, 32].forEach(py => {
        lm.rect(b.x - 25, b.y + py - 2, 6, 4);
        lm.fill({ color: 0x451a03 });
        lm.rect(b.x + 19, b.y + py - 2, 6, 4);
        lm.fill({ color: 0x451a03 });
      });
    });

    // --- 🏛️ CENTRAL MAYAN GOLDEN PYRAMID (Region 3 clearing, Y ≈ 3560) ---
    const pyramidX = 600;
    const pyramidY = 3560;

    // Pyramid base shadow
    lm.ellipse(pyramidX, pyramidY + 80, 160, 40);
    lm.fill({ color: 0x000000, alpha: 0.3 });

    // Tier 1 (Base Tier)
    lm.poly([
      pyramidX - 120, pyramidY + 70,
      pyramidX + 120, pyramidY + 70,
      pyramidX + 95, pyramidY + 30,
      pyramidX - 95, pyramidY + 30
    ]);
    lm.fill({ color: 0xd97706 });
    lm.stroke({ width: 3, color: 0xb45309 });

    // Tier 2
    lm.poly([
      pyramidX - 90, pyramidY + 30,
      pyramidX + 90, pyramidY + 30,
      pyramidX + 68, pyramidY - 10,
      pyramidX - 68, pyramidY - 10
    ]);
    lm.fill({ color: 0xf59e0b });
    lm.stroke({ width: 2.5, color: 0xb45309 });

    // Tier 3
    lm.poly([
      pyramidX - 62, pyramidY - 10,
      pyramidX + 62, pyramidY - 10,
      pyramidX + 42, pyramidY - 45,
      pyramidX - 42, pyramidY - 45
    ]);
    lm.fill({ color: 0xfbbf24 });
    lm.stroke({ width: 2, color: 0xd97706 });

    // Top Shrine with Sun Altar
    lm.roundRect(pyramidX - 35, pyramidY - 72, 70, 28, 4);
    lm.fill({ color: 0xfde047 });
    lm.stroke({ width: 2.5, color: 0xb45309 });

    // Central Stone Staircase
    lm.poly([
      pyramidX - 22, pyramidY + 70,
      pyramidX + 22, pyramidY + 70,
      pyramidX + 14, pyramidY - 45,
      pyramidX - 14, pyramidY - 45
    ]);
    lm.fill({ color: 0xca8a04 });
    lm.stroke({ width: 1.5, color: 0x92400e });

    // Glowing Golden Entrance Arch
    lm.ellipse(pyramidX, pyramidY + 48, 14, 18);
    lm.fill({ color: 0xffedd5 });
    lm.ellipse(pyramidX, pyramidY + 48, 9, 13);
    lm.fill({ color: 0xfacc15 });

    // Central Sun Disc Glyph
    lm.circle(pyramidX, pyramidY - 28, 11);
    lm.fill({ color: 0xfacc15 });
    lm.stroke({ width: 2, color: 0xb45309 });

    // --- 💀 ANCIENT CURSED SKULL CAVERN (Near Step 888, Y ≈ 1760) ---
    const skullX = 660;
    const skullY = 1760;

    // Rock cavern frame
    lm.ellipse(skullX, skullY, 60, 50);
    lm.fill({ color: 0x374151 });
    lm.stroke({ width: 4.5, color: 0x1f2937 });

    // Mystical glowing cosmic purple portal
    lm.ellipse(skullX, skullY + 6, 36, 32);
    lm.fill({ color: 0x581c87 });
    lm.ellipse(skullX, skullY + 6, 24, 22);
    lm.fill({ color: 0x9333ea });

    // White Skull Face
    lm.circle(skullX, skullY - 2, 15);
    lm.fill({ color: 0xf8fafc });
    lm.rect(skullX - 9, skullY + 7, 18, 10);
    lm.fill({ color: 0xf8fafc });

    // Glowing Crimson Eyes
    lm.circle(skullX - 5, skullY - 2, 4);
    lm.circle(skullX + 5, skullY - 2, 4);
    lm.fill({ color: 0xef4444 });
  }

  // ==============================================================
  // 4. Dense Tropical Foliage, Palms & Exotic Flowers on BOTH SIDES of Path
  // ==============================================================
  private renderVegetationAndFlora(): void {
    const fl = this.sceneryLayer;
    const w = this.worldWidth;
    const h = this.worldHeight;

    // A. DENSE JUNGLE PERIMETER BORDERS (Left margin: 10-180px, Right margin: 1020-1190px)
    // Towering ancient jungle canopy framing the entire board
    for (let py = 120; py < h - 100; py += 65) {
      // Left border trees & palms
      const leftTreeX = 35 + ((py * 37) % 95);
      const leftTreeY = py;
      this.drawLushCanopyTree(fl, leftTreeX, leftTreeY, 26, py % 2 === 0);
      if (py % 130 === 0) {
        this.drawCoconutPalm(fl, leftTreeX + 45, leftTreeY + 20, 30);
      }
      this.drawJungleFern(fl, leftTreeX + 25, leftTreeY + 15);

      // Right border trees & palms
      const rightTreeX = w - 135 + ((py * 53) % 95);
      const rightTreeY = py + 30;
      this.drawLushCanopyTree(fl, rightTreeX, rightTreeY, 26, py % 2 !== 0);
      if (py % 130 === 65) {
        this.drawCoconutPalm(fl, rightTreeX - 45, rightTreeY + 20, 30);
      }
      this.drawJungleFern(fl, rightTreeX - 25, rightTreeY + 15);
    }

    // B. DENSE OBJECTS & VEGETATION ON BOTH SIDES OF EVERY PATH & IN GAPS
    for (let track = 0; track < 40; track++) {
      const trackY = h - 160 - track * 155;
      const gapY = trackY - 78;

      // 1. NORTH SIDE OF THE PATH (Directly above the stone road: Y ≈ trackY - 36 to -48)
      for (let sx = 205; sx <= 995; sx += 55) {
        const itemType = (Math.floor(sx / 55) + track * 3) % 6;
        const ny = trackY - 36 - ((sx * 7) % 12);
        const fColor = ((sx + track * 31) % 3 === 0) ? 0xef4444 : ((sx % 2 === 0) ? 0xf59e0b : 0xec4899);

        switch (itemType) {
          case 0:
            this.drawCoconutPalm(fl, sx, ny, 25);
            break;
          case 1:
            this.drawLushCanopyTree(fl, sx, ny, 20, track % 2 === 0);
            break;
          case 2:
            this.drawFlowerCluster(fl, sx, ny + 8, fColor);
            break;
          case 3:
            this.drawAncientTotem(fl, sx, ny + 4);
            break;
          case 4:
            this.drawMossyBoulder(fl, sx, ny + 6, 14);
            break;
          case 5:
            this.drawJungleFern(fl, sx, ny + 6);
            break;
        }
      }

      // 2. SOUTH SIDE OF THE PATH (Directly below the stone road: Y ≈ trackY + 36 to +48)
      for (let sx = 230; sx <= 970; sx += 55) {
        const itemType = (Math.floor(sx / 55) + track * 5) % 6;
        const sy = trackY + 36 + ((sx * 11) % 12);
        const fColor = ((sx + track * 17) % 3 === 0) ? 0x38bdf8 : ((sx % 2 === 0) ? 0xa855f7 : 0xf43f5e);

        switch (itemType) {
          case 0:
            this.drawFlowerCluster(fl, sx, sy - 6, fColor);
            break;
          case 1:
            this.drawMossyBoulder(fl, sx, sy - 4, 13);
            break;
          case 2:
            this.drawTribalMarker(fl, sx, sy - 2);
            break;
          case 3:
            this.drawCoconutPalm(fl, sx, sy + 4, 24);
            break;
          case 4:
            this.drawAncientRelic(fl, sx, sy - 2);
            break;
          case 5:
            this.drawJungleFern(fl, sx, sy - 4);
            break;
        }
      }

      // 3. CENTRAL LANDSCAPE CORRIDORS BETWEEN TRACKS (Y ≈ gapY)
      const gapPoints = [240, 340, 440, 540, 640, 740, 840, 940];
      gapPoints.forEach((gx, idx) => {
        const cType = (idx + track * 2) % 4;
        const gy = gapY + ((gx * 13) % 16) - 8;

        if (cType === 0) {
          this.drawCoconutPalm(fl, gx, gy, 28);
        } else if (cType === 1) {
          this.drawLushCanopyTree(fl, gx, gy, 24, track % 3 === 0);
        } else if (cType === 2) {
          const fCol = idx % 2 === 0 ? 0xf59e0b : 0xec4899;
          this.drawFlowerCluster(fl, gx, gy, fCol);
          this.drawMossyBoulder(fl, gx + 22, gy + 4, 12);
        } else {
          this.drawJungleFern(fl, gx, gy);
          this.drawAncientTotem(fl, gx + 20, gy - 2);
        }
      });

      // 4. AROUND 180° CURVES (Encircling Left and Right Loops)
      // Left U-turn curve (X: 70 to 180)
      if (track % 2 === 1) {
        this.drawCoconutPalm(fl, 95, gapY, 30);
        this.drawLushCanopyTree(fl, 135, gapY - 20, 24, true);
        this.drawFlowerCluster(fl, 115, gapY + 22, 0xef4444);
        this.drawAncientTotem(fl, 80, gapY + 15);
      }
      // Right U-turn curve (X: 1020 to 1130)
      if (track % 2 === 0) {
        this.drawCoconutPalm(fl, w - 95, gapY, 30);
        this.drawLushCanopyTree(fl, w - 135, gapY - 20, 24, false);
        this.drawFlowerCluster(fl, w - 115, gapY + 22, 0x38bdf8);
        this.drawAncientTotem(fl, w - 80, gapY + 15);
      }
    }
  }

  private drawCoconutPalm(fl: Graphics, x: number, y: number, size: number): void {
    // Drop shadow
    fl.ellipse(x + 6, y + size, size * 1.1, size * 0.4);
    fl.fill({ color: 0x000000, alpha: 0.28 });

    // Curved Trunk
    fl.moveTo(x, y + size);
    fl.bezierCurveTo(x + 6, y + 8, x + 12, y - 6, x + 14, y - 20);
    fl.stroke({ width: 7, color: 0x78350f });

    // 8 Sprawling Tropical Fronds
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const fx = x + 14 + Math.cos(angle) * (size * 1.35);
      const fy = y - 20 + Math.sin(angle) * (size * 1.05);

      fl.moveTo(x + 14, y - 20);
      fl.bezierCurveTo(
        x + 14 + Math.cos(angle) * (size * 0.7),
        y - 20 + Math.sin(angle) * (size * 0.7) - 12,
        fx, fy - 8,
        fx, fy
      );
      fl.stroke({ width: i % 2 === 0 ? 5.5 : 4, color: i % 2 === 0 ? 0x15803d : 0x22c55e });
    }

    // Coconuts
    fl.circle(x + 12, y - 18, 3.5);
    fl.circle(x + 16, y - 18, 3.5);
    fl.circle(x + 14, y - 15, 3.5);
    fl.fill({ color: 0x451a03 });
  }

  private drawLushCanopyTree(fl: Graphics, x: number, y: number, r: number, alt: boolean): void {
    // Shadow
    fl.ellipse(x + 6, y + r * 0.8, r * 1.2, r * 0.45);
    fl.fill({ color: 0x000000, alpha: 0.25 });

    // Trunk
    fl.rect(x - 5, y - 4, 10, r * 0.85);
    fl.fill({ color: 0x5c3814 });

    // Triple overlapping lush foliage puffs
    const c1 = alt ? 0x166534 : 0x14532d;
    const c2 = alt ? 0x15803d : 0x166534;
    const c3 = alt ? 0x22c55e : 0x15803d;

    fl.circle(x, y - r * 0.4, r * 1.05);
    fl.fill({ color: c1 });
    fl.circle(x - r * 0.5, y - r * 0.2, r * 0.85);
    fl.fill({ color: c2 });
    fl.circle(x + r * 0.5, y - r * 0.2, r * 0.85);
    fl.fill({ color: c2 });
    fl.circle(x, y - r * 0.7, r * 0.75);
    fl.fill({ color: c3 });
  }

  private drawFlowerCluster(fl: Graphics, x: number, y: number, color: number): void {
    // Foliage base
    fl.circle(x, y, 9);
    fl.fill({ color: 0x15803d });
    // Blossoms
    for (let f = 0; f < 5; f++) {
      const a = (f / 5) * Math.PI * 2;
      fl.circle(x + Math.cos(a) * 6, y + Math.sin(a) * 6, 3.8);
      fl.fill({ color });
    }
    fl.circle(x, y, 2.5);
    fl.fill({ color: 0xffffff });
  }

  private drawMossyBoulder(fl: Graphics, x: number, y: number, r: number): void {
    fl.ellipse(x + 4, y + 4, r * 1.1, r * 0.6);
    fl.fill({ color: 0x000000, alpha: 0.22 });
    fl.ellipse(x, y, r, r * 0.75);
    fl.fill({ color: 0x64748b });
    fl.ellipse(x - 2, y - 2, r * 0.7, r * 0.5);
    fl.fill({ color: 0x94a3b8 });
    fl.circle(x + 3, y - 1, r * 0.28);
    fl.fill({ color: 0x4d7c0f });
  }

  private drawAncientTotem(fl: Graphics, x: number, y: number): void {
    // Shadow
    fl.ellipse(x + 2, y + 8, 12, 5);
    fl.fill({ color: 0x000000, alpha: 0.25 });
    // Carved Mayan Stone Pillar
    fl.roundRect(x - 8, y - 18, 16, 24, 3);
    fl.fill({ color: 0x52525b });
    fl.stroke({ width: 1.5, color: 0x27272a });
    // Carved eye slits and mouth
    fl.rect(x - 5, y - 13, 10, 2.5);
    fl.fill({ color: 0x18181b });
    fl.rect(x - 4, y - 7, 8, 2);
    fl.fill({ color: 0x18181b });
    // Moss patch on top
    fl.circle(x - 3, y - 16, 3);
    fl.fill({ color: 0x4d7c0f });
  }

  private drawJungleFern(fl: Graphics, x: number, y: number): void {
    fl.circle(x, y + 2, 4);
    fl.fill({ color: 0x14532d });
    for (let a = -0.7; a <= 0.7; a += 0.35) {
      fl.moveTo(x, y + 2);
      fl.bezierCurveTo(
        x + Math.sin(a) * 10, y - 6,
        x + Math.sin(a) * 16, y - 12,
        x + Math.sin(a) * 20, y - 10
      );
      fl.stroke({ width: 2.8, color: 0x22c55e });
    }
  }

  private drawTribalMarker(fl: Graphics, x: number, y: number): void {
    fl.ellipse(x + 2, y + 8, 6, 3);
    fl.fill({ color: 0x000000, alpha: 0.25 });
    // Wooden post
    fl.rect(x - 3, y - 14, 6, 20);
    fl.fill({ color: 0x451a03 });
    // Red cloth ribbon
    fl.poly([x + 3, y - 13, x + 15, y - 8, x + 3, y - 3]);
    fl.fill({ color: 0xef4444 });
    fl.stroke({ width: 0.5, color: 0x991b1b });
  }

  private drawAncientRelic(fl: Graphics, x: number, y: number): void {
    fl.ellipse(x + 2, y + 6, 8, 4);
    fl.fill({ color: 0x000000, alpha: 0.25 });
    // Terracotta Urn
    fl.ellipse(x, y - 2, 7, 9);
    fl.fill({ color: 0xb45309 });
    fl.stroke({ width: 1, color: 0x78350f });
    // Rim
    fl.ellipse(x, y - 10, 5, 2);
    fl.fill({ color: 0xd97706 });
    // Fern sprout in urn
    fl.circle(x, y - 12, 3);
    fl.fill({ color: 0x22c55e });
  }

  // ==============================================================
  // 5. Continuous Serpentine Path (Sunken Earthen Trail Bedding)
  // ==============================================================
  private renderPath(tiles: Tile[]): void {
    const pl = this.pathLayer;
    if (tiles.length < 2) return;

    // Draw continuous earthen trench bedding directly beneath the stone blocks
    pl.moveTo(tiles[0].worldX, tiles[0].worldY);
    for (let i = 1; i < tiles.length; i++) {
      pl.lineTo(tiles[i].worldX, tiles[i].worldY);
    }

    // 1. Outer dark jungle earth trench embedding road into terrain
    pl.stroke({ width: 54, color: 0x24180d, alpha: 0.95, cap: 'round', join: 'round' });

    // 2. Packed dirt & gravel bedding
    pl.stroke({ width: 48, color: 0x543c24, alpha: 0.9, cap: 'round', join: 'round' });

    // 3. Sandy mortar layer where stone pavers rest
    pl.stroke({ width: 42, color: 0xa88f68, alpha: 0.8, cap: 'round', join: 'round' });
  }

  // ==============================================================
  // 6. 1000 Natural Stone Pathway Blocks (Winding Ancient Trail)
  // ==============================================================
  private renderTiles(tiles: Tile[]): void {
    const { tileWidth, tileHeight } = this.config;
    const halfW = tileWidth / 2;
    const halfH = tileHeight / 2;

    // Deterministic pseudo-random generator
    const pseudoRand = (n: number) => {
      let h = (n * 1664525 + 1013904223) | 0;
      h = (h ^ (h >>> 16)) * 2246822507;
      return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
    };

    // Deep dark earthy carved typography for sandstone tiles
    const numStyle = new TextStyle({
      fontFamily: 'Outfit, Segoe UI, sans-serif',
      fontSize: 13,
      fontWeight: 'bold',
      fill: 0x221810, // Dark earthy carved stone ink
      align: 'center'
    });

    const specialNumStyle = new TextStyle({
      fontFamily: 'Outfit, Segoe UI, sans-serif',
      fontSize: 11,
      fontWeight: 'bold',
      fill: 0xffffff,
      align: 'center'
    });

    const iconStyle = new TextStyle({
      fontFamily: 'Segoe UI Emoji, Apple Color Emoji, sans-serif',
      fontSize: 18,
      align: 'center'
    });

    const bannerStyle = new TextStyle({
      fontFamily: 'Outfit, Segoe UI, sans-serif',
      fontSize: 10,
      fontWeight: 'bold',
      fill: 0xffffff,
      align: 'center'
    });

    // 6 Natural sandstone, desert limestone and river-rock earthy palettes
    const stonePalettes = [
      { body: 0xeddcc4, sunlit: 0xf9f2e6, shade: 0xc9b596, crack: 0x9e8969 }, // warm sandy beige
      { body: 0xe6d4b8, sunlit: 0xf5e8d4, shade: 0xbeaa88, crack: 0x94805f }, // desert sandstone
      { body: 0xe1cfb0, sunlit: 0xf1e2ca, shade: 0xb7a27e, crack: 0x8e7a57 }, // weathered limestone
      { body: 0xecdcc8, sunlit: 0xf9efe3, shade: 0xc8b598, crack: 0x9f8a6c }, // sunlit travertine
      { body: 0xdccbb0, sunlit: 0xeddcc4, shade: 0xb6a17e, crack: 0x8d7855 }, // ancient river stone
      { body: 0xe8d7bc, sunlit: 0xf7ecdc, shade: 0xc2ad8b, crack: 0x998361 }  // golden sandstone
    ];

    const tilesGraphics = new Graphics();
    this.tilesLayer.addChild(tilesGraphics);

    tiles.forEach(tile => {
      const rot = tile.rotation || 0;
      const cos = Math.cos(rot);
      const sin = Math.sin(rot);

      // Helper to rotate local coordinate around (tile.worldX, tile.worldY)
      const rX = (lx: number, ly: number) => tile.worldX + lx * cos - ly * sin;
      const rY = (lx: number, ly: number) => tile.worldY + lx * sin + ly * cos;

      const r1 = pseudoRand(tile.step * 17);
      const r2 = pseudoRand(tile.step * 31 + 101);
      const r3 = pseudoRand(tile.step * 47 + 203);
      const r4 = pseudoRand(tile.step * 73 + 307);

      // Natural stone block with slight irregular corner chamfers in local space
      const cTL = 2.5 + r1 * 1.5;
      const cTR = 2.5 + r2 * 1.5;
      const cBR = 2.5 + r3 * 1.5;
      const cBL = 2.5 + r4 * 1.5;

      const l0x = -halfW + cTL, l0y = -halfH;
      const l1x = halfW - cTR,  l1y = -halfH;
      const l2x = halfW,        l2y = -halfH + cTR;
      const l3x = halfW,        l3y = halfH - cBR;
      const l4x = halfW - cBR,  l4y = halfH;
      const l5x = -halfW + cBL, l5y = halfH;
      const l6x = -halfW,       l6y = halfH - cBL;
      const l7x = -halfW,       l7y = -halfH + cTL;

      const p0x = rX(l0x, l0y), p0y = rY(l0x, l0y);
      const p1x = rX(l1x, l1y), p1y = rY(l1x, l1y);
      const p2x = rX(l2x, l2y), p2y = rY(l2x, l2y);
      const p3x = rX(l3x, l3y), p3y = rY(l3x, l3y);
      const p4x = rX(l4x, l4y), p4y = rY(l4x, l4y);
      const p5x = rX(l5x, l5y), p5y = rY(l5x, l5y);
      const p6x = rX(l6x, l6y), p6y = rY(l6x, l6y);
      const p7x = rX(l7x, l7y), p7y = rY(l7x, l7y);

      const stonePoly = [p0x, p0y, p1x, p1y, p2x, p2y, p3x, p3y, p4x, p4y, p5x, p5y, p6x, p6y, p7x, p7y];

      // 1. Embedded Soil Seam (Dark earth mortar directly framing each stone block)
      tilesGraphics.poly([
        rX(l0x - 1, l0y - 1), rY(l0x - 1, l0y - 1),
        rX(l1x + 1, l1y - 1), rY(l1x + 1, l1y - 1),
        rX(l2x + 1.5, l2y - 1), rY(l2x + 1.5, l2y - 1),
        rX(l3x + 1.5, l3y + 1), rY(l3x + 1.5, l3y + 1),
        rX(l4x + 1, l4y + 1.5), rY(l4x + 1, l4y + 1.5),
        rX(l5x - 1, l5y + 1.5), rY(l5x - 1, l5y + 1.5),
        rX(l6x - 1.5, l6y + 1), rY(l6x - 1.5, l6y + 1),
        rX(l7x - 1.5, l7y - 1), rY(l7x - 1.5, l7y - 1)
      ]);

      // Determine palette & styling based on tile type and 5 Wilderness Regions
      let bodyColor: number;
      let sunlitColor: number;
      let shadeColor: number;
      let crackColor: number;
      let soilColor = 0x1c1309;
      let textColor = 0x221810;
      let innerGlowColor: number | null = null;

      if (tile.isStart) {
        // Emerald expedition basecamp stone (Step 1)
        bodyColor = 0x15803d;
        sunlitColor = 0x4ade80;
        shadeColor = 0x14532d;
        crackColor = 0x052e16;
        textColor = 0xffffff;
      } else if (tile.isFinish) {
        // Ancient sun temple victory altar (Step 1000)
        bodyColor = 0xd97706;
        sunlitColor = 0xfef08a;
        shadeColor = 0x78350f;
        crackColor = 0x451a03;
        innerGlowColor = 0xfbbf24;
        textColor = 0xffffff;
      } else if (tile.type === 'danger-skull') {
        // Ominous obsidian skull crypt slab
        bodyColor = 0x18181b;
        sunlitColor = 0x71717a;
        shadeColor = 0x09090b;
        crackColor = 0xdc2626;
        innerGlowColor = 0x991b1b;
        textColor = 0xf43f5e;
      } else if (tile.type === 'horse') {
        // Golden stallion inscribed tablet
        bodyColor = 0xd97706;
        sunlitColor = 0xfde68a;
        shadeColor = 0x92400e;
        crackColor = 0x78350f;
        innerGlowColor = 0xf59e0b;
        textColor = 0xffffff;
      } else if (tile.type === 'bicycle' || tile.type === 'cycle') {
        // Sky-blue inscribed tablet
        bodyColor = 0x0284c7;
        sunlitColor = 0xbae6fd;
        shadeColor = 0x0369a1;
        crackColor = 0x075985;
        innerGlowColor = 0x38bdf8;
        textColor = 0xffffff;
      } else if (tile.type === 'aeroplane') {
        // Deep cobalt flight tablet
        bodyColor = 0x1d4ed8;
        sunlitColor = 0xbfdbfe;
        shadeColor = 0x1e3a8a;
        crackColor = 0x172554;
        innerGlowColor = 0x60a5fa;
        textColor = 0xffffff;
      } else if (tile.type === 'teleportation') {
        // Mystical amethyst runic portal stone
        bodyColor = 0x6b21a8;
        sunlitColor = 0xf3e8ff;
        shadeColor = 0x4c1d95;
        crackColor = 0x3b0764;
        innerGlowColor = 0xc084fc;
        textColor = 0xffffff;
      } else if (tile.type === 'trap') {
        // Blood-red danger stone with jagged cracks
        bodyColor = 0x991b1b;
        sunlitColor = 0xfecaca;
        shadeColor = 0x7f1d1d;
        crackColor = 0x450a0a;
        innerGlowColor = 0xef4444;
        textColor = 0xffffff;
      } else if (tile.type === 'quicksand') {
        // Sunken earthen sand swirl stone
        bodyColor = 0x78350f;
        sunlitColor = 0xfde68a;
        shadeColor = 0x451a03;
        crackColor = 0x290e02;
        textColor = 0xfde68a;
      } else if (tile.type === 'broken-bridge') {
        // Weathered timber & stone slab
        bodyColor = 0x5c3814;
        sunlitColor = 0xd97706;
        shadeColor = 0x381f08;
        crackColor = 0x1c0f04;
        textColor = 0xffffff;
      } else if (tile.category === 'setback') {
        bodyColor = 0x881337;
        sunlitColor = 0xfecdd3;
        shadeColor = 0x4c0519;
        crackColor = 0x2e020d;
        textColor = 0xffffff;
      } else {
        // Normal Steps - FIVE REGIONAL STONE STYLES:
        if (tile.step <= 200) {
          // Region 1: Tropical Forest (Warm sandy beige & desert sandstone)
          const pals = [
            { body: 0xeddcc4, sunlit: 0xf9f2e6, shade: 0xc9b596, crack: 0x9e8969 },
            { body: 0xe6d4b8, sunlit: 0xf5e8d4, shade: 0xbeaa88, crack: 0x94805f },
            { body: 0xe1cfb0, sunlit: 0xf1e2ca, shade: 0xb7a27e, crack: 0x8e7a57 }
          ];
          const pal = pals[Math.floor(r1 * pals.length)];
          bodyColor = pal.body;
          sunlitColor = pal.sunlit;
          shadeColor = pal.shade;
          crackColor = pal.crack;
          soilColor = 0x1c1309;
          textColor = 0x221810;
        } else if (tile.step <= 400) {
          // Region 2: River Rapids (River-smoothed weathered sandstone & water stones)
          const pals = [
            { body: 0xdccbb0, sunlit: 0xede4d4, shade: 0xb5a07c, crack: 0x8a7758 },
            { body: 0xd5c4a7, sunlit: 0xebdcc5, shade: 0xae9873, crack: 0x83704e },
            { body: 0xd9cca8, sunlit: 0xeee0c4, shade: 0xb29f79, crack: 0x887553 }
          ];
          const pal = pals[Math.floor(r1 * pals.length)];
          bodyColor = pal.body;
          sunlitColor = pal.sunlit;
          shadeColor = pal.shade;
          crackColor = pal.crack;
          soilColor = 0x1a1812;
          textColor = 0x1f1c16;
        } else if (tile.step <= 600) {
          // Region 3: Ancient Ruins & Caves (Weathered mossy temple flagstones)
          const pals = [
            { body: 0xd0c4b2, sunlit: 0xe5d9c8, shade: 0xa89984, crack: 0x786b58 },
            { body: 0xc8bda8, sunlit: 0xddd0bc, shade: 0xa0917a, crack: 0x70624e },
            { body: 0xd4c8b6, sunlit: 0xe9dccb, shade: 0xac9d88, crack: 0x7d6f5c }
          ];
          const pal = pals[Math.floor(r1 * pals.length)];
          bodyColor = pal.body;
          sunlitColor = pal.sunlit;
          shadeColor = pal.shade;
          crackColor = pal.crack;
          soilColor = 0x161514;
          textColor = 0x1a1817;
        } else if (tile.step <= 800) {
          // Region 4: Mountain Forest & Rocky Ridges (Mountain grey slate & rocky cut stones)
          const pals = [
            { body: 0xc7c9cb, sunlit: 0xe5e7eb, shade: 0x94a3b8, crack: 0x64748b },
            { body: 0xb8bcbe, sunlit: 0xd8dcde, shade: 0x8593a8, crack: 0x55647b },
            { body: 0xd0d3d6, sunlit: 0xeff1f3, shade: 0x9da9bc, crack: 0x6e7b92 }
          ];
          const pal = pals[Math.floor(r1 * pals.length)];
          bodyColor = pal.body;
          sunlitColor = pal.sunlit;
          shadeColor = pal.shade;
          crackColor = pal.crack;
          soilColor = 0x0f172a;
          textColor = 0x0f172a;
        } else {
          // Region 5: Sun Temple Sanctuary (Sacred golden sandstone pavers)
          const pals = [
            { body: 0xf5d485, sunlit: 0xfef3c7, shade: 0xd97706, crack: 0xb45309 },
            { body: 0xebd073, sunlit: 0xfde68a, shade: 0xc46904, crack: 0x9a4405 },
            { body: 0xfae099, sunlit: 0xfffbeb, shade: 0xe48710, crack: 0xba590a }
          ];
          const pal = pals[Math.floor(r1 * pals.length)];
          bodyColor = pal.body;
          sunlitColor = pal.sunlit;
          shadeColor = pal.shade;
          crackColor = pal.crack;
          soilColor = 0x361604;
          textColor = 0x451a03;
        }
      }

      // Fill soil mortar seam framing the stone
      tilesGraphics.fill({ color: soilColor, alpha: 0.65 });

      // 2. Stone Paver Slab Face
      tilesGraphics.poly(stonePoly);
      tilesGraphics.fill({ color: bodyColor });

      // 3. 3D Chiseled Stone Edges (Sunlit top-left, shaded bottom-right facets)
      tilesGraphics.moveTo(p6x, p6y);
      tilesGraphics.lineTo(p7x, p7y);
      tilesGraphics.lineTo(p0x, p0y);
      tilesGraphics.lineTo(p1x, p1y);
      tilesGraphics.lineTo(p2x, p2y);
      tilesGraphics.stroke({ width: 1.5, color: sunlitColor, alpha: 0.85 });

      tilesGraphics.moveTo(p2x, p2y);
      tilesGraphics.lineTo(p3x, p3y);
      tilesGraphics.lineTo(p4x, p4y);
      tilesGraphics.lineTo(p5x, p5y);
      tilesGraphics.lineTo(p6x, p6y);
      tilesGraphics.stroke({ width: 2, color: shadeColor, alpha: 0.9 });

      // 4. Subtle Inscribed Border / Inner Glow for Special Monoliths
      if (innerGlowColor !== null) {
        tilesGraphics.poly([
          rX(l0x + 3, l0y + 3), rY(l0x + 3, l0y + 3),
          rX(l1x - 3, l1y + 3), rY(l1x - 3, l1y + 3),
          rX(l2x - 3, l2y + 3), rY(l2x - 3, l2y + 3),
          rX(l3x - 3, l3y - 3), rY(l3x - 3, l3y - 3),
          rX(l4x - 3, l4y - 3), rY(l4x - 3, l4y - 3),
          rX(l5x + 3, l5y - 3), rY(l5x + 3, l5y - 3),
          rX(l6x + 3, l6y - 3), rY(l6x + 3, l6y - 3),
          rX(l7x + 3, l7y + 3), rY(l7x + 3, l7y + 3)
        ]);
        tilesGraphics.stroke({ width: 1.5, color: innerGlowColor, alpha: 0.75 });
      }

      // 5. Hairline stone cracks across surface on ~30% of pavers
      if (!tile.isSpecial && !tile.isStart && !tile.isFinish && r2 > 0.7) {
        const cStartX = rX(-12 + r3 * 24, -8);
        const cStartY = rY(-12 + r3 * 24, -8);
        const cMidX = rX(-6 + r1 * 12, 2);
        const cMidY = rY(-6 + r1 * 12, 2);
        const cEndX = rX(-10 + r4 * 20, 8);
        const cEndY = rY(-10 + r4 * 20, 8);

        tilesGraphics.moveTo(cStartX, cStartY);
        tilesGraphics.lineTo(cMidX, cMidY);
        tilesGraphics.lineTo(cEndX, cEndY);
        tilesGraphics.stroke({ width: 1, color: crackColor, alpha: 0.45 });
      }

      // 6. Engraved Numbers & Special Glyphs
      if (tile.isStart) {
        const startIcon = new Text({ text: '🏕️', style: iconStyle });
        startIcon.anchor.set(0.5);
        startIcon.position.set(tile.worldX, tile.worldY - 7);
        this.tilesLayer.addChild(startIcon);

        const startTxt = new Text({ text: 'START', style: bannerStyle });
        startTxt.anchor.set(0.5);
        startTxt.position.set(tile.worldX, tile.worldY + 11);
        this.tilesLayer.addChild(startTxt);
      } else if (tile.isFinish) {
        const finishIcon = new Text({ text: '🏆', style: iconStyle });
        finishIcon.anchor.set(0.5);
        finishIcon.position.set(tile.worldX, tile.worldY - 7);
        this.tilesLayer.addChild(finishIcon);

        const finishTxt = new Text({ text: '1000', style: bannerStyle });
        finishTxt.anchor.set(0.5);
        finishTxt.position.set(tile.worldX, tile.worldY + 11);
        this.tilesLayer.addChild(finishTxt);
      } else if (tile.isSpecial) {
        const icon = new Text({ text: tile.icon, style: iconStyle });
        icon.anchor.set(0.5);
        icon.position.set(tile.worldX, tile.worldY - 6);
        this.tilesLayer.addChild(icon);

        const stepText = new Text({ text: `${tile.step}`, style: specialNumStyle });
        stepText.anchor.set(0.5);
        stepText.position.set(tile.worldX, tile.worldY + 11);
        this.tilesLayer.addChild(stepText);
      } else {
        // Normal Stone Tile: Crisp, dark engraved step number, ALWAYS kept upright for legibility
        const stepNumStyle = new TextStyle({
          fontFamily: 'Outfit, Segoe UI, sans-serif',
          fontSize: 13,
          fontWeight: '800',
          fill: textColor,
          align: 'center'
        });
        const stepText = new Text({ text: `${tile.step}`, style: stepNumStyle });
        stepText.anchor.set(0.5);
        stepText.position.set(tile.worldX, tile.worldY);
        stepText.rotation = 0; // Strictly upright on all straightaways and 180° turns
        this.tilesLayer.addChild(stepText);
      }
    });
  }

  // ==============================================================
  // 7. Dynamic Special Tile Animation Dispatcher
  // ==============================================================
  public async playSpecialTileAnimation(
    playerId: number,
    startTile: Tile,
    targetTile: Tile,
    type: SpecialTileType,
    soundManager: SoundManager,
    isFast: boolean
  ): Promise<void> {
    const pawnContainer = this.pawnRenderer.getPawnContainer(playerId);
    if (!pawnContainer) return;

    // Focus camera on start tile before effect
    if (this.cameraController) {
      this.cameraController.focusOnWorldPoint(startTile.worldX, startTile.worldY, 1.45, true);
      await new Promise(r => setTimeout(r, isFast ? 100 : 250));
    }

    switch (type) {
      case 'horse':
        await this.effectsManager.animateHorse(pawnContainer, startTile, targetTile, soundManager, isFast);
        break;
      case 'bicycle':
      case 'cycle':
        await this.effectsManager.animateBicycle(pawnContainer, startTile, targetTile, soundManager, isFast);
        break;
      case 'aeroplane':
        await this.effectsManager.animateAeroplane(pawnContainer, startTile, targetTile, soundManager, isFast);
        break;
      case 'teleportation':
        await this.effectsManager.animateTeleport(pawnContainer, startTile, targetTile, soundManager, this.cameraController, isFast);
        break;
      case 'trap':
        await this.effectsManager.animateTrap(pawnContainer, startTile, targetTile, soundManager, isFast);
        break;
      case 'quicksand':
        await this.effectsManager.animateQuicksand(pawnContainer, startTile, targetTile, soundManager, isFast);
        break;
      case 'broken-bridge':
        await this.effectsManager.animateBrokenBridge(pawnContainer, startTile, targetTile, soundManager, isFast);
        break;
      case 'danger-skull':
        await this.effectsManager.animateSkullCurse(pawnContainer, startTile, targetTile, soundManager, this.cameraController, isFast);
        break;
      default:
        // Default smooth dash
        await this.effectsManager.animateBicycle(pawnContainer, startTile, targetTile, soundManager, isFast);
        break;
    }

    // Follow pawn to destination after effect completes
    if (this.cameraController) {
      this.cameraController.focusOnWorldPoint(targetTile.worldX, targetTile.worldY, 1.0, true);
    }
  }

  public updatePawns(players: Player[], tiles: Tile[], animate: boolean = true): void {
    this.pawnRenderer.updatePawns(players, tiles, animate);
  }

  public focusOnActivePlayer(players: Player[], activePlayerIndex: number, tiles: Tile[]): void {
    const activePlayer = players[activePlayerIndex];
    if (!activePlayer || !this.cameraController) return;

    const tile = tiles[activePlayer.currentStep - 1];
    if (!tile) return;

    const targetZoom = this.cameraController.isMobileDevice() ? 1.55 : 1.0;
    this.cameraController.focusOnWorldPoint(tile.worldX, tile.worldY, targetZoom, true);
  }

  public destroy(): void {
    this.sceneryManager.destroy();
    if (this.app) {
      this.app.destroy(true, { children: true, texture: true });
      this.app = null;
    }
  }
}
