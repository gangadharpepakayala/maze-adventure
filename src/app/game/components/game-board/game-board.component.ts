import {
  Component,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnDestroy,
  effect,
  signal
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameEngine } from '../../engine/game-engine';
import { BoardRenderer } from '../../rendering/board-renderer';
import { SoundManager } from '../../audio/sound-manager';
import { PlayerPanelComponent } from '../player-panel/player-panel.component';
import { TurnBannerComponent } from '../turn-banner/turn-banner.component';
import { DiceControlComponent } from '../dice-control/dice-control.component';
import { SettingsModalComponent } from '../settings-modal/settings-modal.component';

@Component({
  selector: 'app-game-board',
  standalone: true,
  imports: [
    CommonModule,
    PlayerPanelComponent,
    TurnBannerComponent,
    DiceControlComponent,
    SettingsModalComponent
  ],
  template: `
    <div class="game-board-layout">
      <!-- 1. Central PixiJS Canvas Viewport -->
      <div #pixiContainer class="pixi-canvas-container"></div>

      <!-- 2. TOP AREA (Reference Image Layout) -->
      <header class="top-overlay-area">
        <!-- Top-Left: Player 1 Panel -->
        <div class="corner-box top-left">
          @if (getPlayerById(1); as p1) {
            <app-player-panel [player]="p1"></app-player-panel>
          }
        </div>

        <!-- Top-Center: Jungle Leaf Turn Banner -->
        <div class="center-box top-center">
          <app-turn-banner></app-turn-banner>
        </div>

        <!-- Top-Right: Player 2 Panel & Settings Gear -->
        <div class="corner-box top-right">
          @if (getPlayerById(2); as p2) {
            <app-player-panel [player]="p2"></app-player-panel>
          }
          <button class="settings-gear-btn" (click)="showSettings.set(true)" title="Game Settings & Guide">
            ⚙️
          </button>
        </div>
      </header>

      <!-- 3. FLOATING BOARD NAVIGATION & CAMERA CONTROLS -->
      <aside class="board-nav-controls">
        <button class="nav-btn" (click)="zoomIn()" title="Zoom In (+)">
          <span>+</span>
        </button>
        <button class="nav-btn" (click)="zoomOut()" title="Zoom Out (-)">
          <span>−</span>
        </button>
        <button class="nav-btn" (click)="fitToScreen()" title="Fit Whole Board to Screen">
          <span>⛶</span>
        </button>
        <button class="nav-btn" (click)="focusActivePawn()" title="Center on Active Pawn">
          <span>🎯</span>
        </button>
        <div class="nav-divider"></div>
        <button 
          class="nav-btn" 
          [class.active]="engine.settings().fastMode"
          (click)="toggleSpeed()" 
          title="Toggle Fast / Normal Animation Speed">
          <span>{{ engine.settings().fastMode ? '⚡' : '🐢' }}</span>
        </button>
        <button 
          class="nav-btn" 
          (click)="toggleSound()" 
          title="Toggle Sound SFX">
          <span>{{ engine.settings().soundEnabled ? '🔊' : '🔇' }}</span>
        </button>
        <button 
          class="nav-btn" 
          [class.active]="showTilesInfo()"
          (click)="showTilesInfo.set(!showTilesInfo())" 
          title="Special Tiles & Boosts Info Guide">
          <span>ℹ️</span>
        </button>
        <button class="nav-btn" (click)="engine.goToLobby()" title="Return to Lobby">
          <span>🏠</span>
        </button>
      </aside>

      <!-- 4. BOTTOM AREA (Clean Layout matching user request) -->
      <footer class="bottom-overlay-area">
        <div class="bottom-main-row">
          <!-- Bottom-Left: Player 4 Panel (if 4 players) -->
          <div class="corner-box bottom-left">
            @if (getPlayerById(4); as p4) {
              <app-player-panel [player]="p4"></app-player-panel>
            }
          </div>

          <!-- Bottom-Center: 3D Dice & Roll Dice Button -->
          <div class="center-box bottom-center">
            <app-dice-control></app-dice-control>
          </div>

          <!-- Bottom-Right: Player 3 Panel (if 3 or 4 players) -->
          <div class="corner-box bottom-right">
            @if (getPlayerById(3); as p3) {
              <app-player-panel [player]="p3"></app-player-panel>
            }
          </div>
        </div>
      </footer>

      <!-- 5. Settings / Rules Modal -->
      @if (showSettings()) {
        <app-settings-modal (closeEvent)="showSettings.set(false)"></app-settings-modal>
      }

      <!-- 6. Special Tiles Guide Modal (Toggled from Right Navigation ℹ️ button) -->
      @if (showTilesInfo()) {
        <div class="info-modal-backdrop" (click)="showTilesInfo.set(false)">
          <div class="info-modal-card" (click)="$event.stopPropagation()">
            <div class="info-modal-header">
              <div class="header-title">
                <span class="header-icon">📜</span>
                <div>
                  <h3 class="title-text">Special Tiles & Hazards</h3>
                  <span class="subtitle-text">Jungle Trail Expedition Guide</span>
                </div>
              </div>
              <button class="modal-close-btn" (click)="showTilesInfo.set(false)" title="Close Guide">✕</button>
            </div>

            <div class="info-grid">
              <!-- Horse -->
              <div class="info-item boost">
                <div class="item-header">
                  <span class="item-icon">🐴</span>
                  <div class="item-meta">
                    <span class="item-title">Horse</span>
                    <span class="item-badge boost-badge">Boost</span>
                  </div>
                </div>
                <p class="item-desc">Swift jungle steed gallops forward rapidly across the trail.</p>
                <span class="item-stat">+10 to +18 Steps</span>
              </div>

              <!-- Bicycle -->
              <div class="info-item boost">
                <div class="item-header">
                  <span class="item-icon">🚲</span>
                  <div class="item-meta">
                    <span class="item-title">Bicycle</span>
                    <span class="item-badge boost-badge">Boost</span>
                  </div>
                </div>
                <p class="item-desc">Speedy pedal sprint gliding past rough roots and rocks.</p>
                <span class="item-stat">+8 to +15 Steps</span>
              </div>

              <!-- Aeroplane -->
              <div class="info-item boost">
                <div class="item-header">
                  <span class="item-icon">✈️</span>
                  <div class="item-meta">
                    <span class="item-title">Aeroplane</span>
                    <span class="item-badge boost-badge">Boost</span>
                  </div>
                </div>
                <p class="item-desc">High-altitude expedition flight over canopy and winding rivers.</p>
                <span class="item-stat">+20 to +30 Steps</span>
              </div>

              <!-- Teleport -->
              <div class="info-item boost">
                <div class="item-header">
                  <span class="item-icon">🌀</span>
                  <div class="item-meta">
                    <span class="item-title">Teleport</span>
                    <span class="item-badge boost-badge">Boost</span>
                  </div>
                </div>
                <p class="item-desc">Mystical cosmic wormhole warping you ahead through dimensions.</p>
                <span class="item-stat">+25 to +35 Steps</span>
              </div>

              <!-- Trap -->
              <div class="info-item setback">
                <div class="item-header">
                  <span class="item-icon">🪤</span>
                  <div class="item-meta">
                    <span class="item-title">Snare Trap</span>
                    <span class="item-badge setback-badge">Setback</span>
                  </div>
                </div>
                <p class="item-desc">Iron jaws snap shut! Struggle free and lose precious ground.</p>
                <span class="item-stat">-6 to -14 Steps</span>
              </div>

              <!-- Quicksand -->
              <div class="info-item setback">
                <div class="item-header">
                  <span class="item-icon">🏜️</span>
                  <div class="item-meta">
                    <span class="item-title">Quicksand</span>
                    <span class="item-badge setback-badge">Setback</span>
                  </div>
                </div>
                <p class="item-desc">Swirling mud sinkhole pulls you backwards into the swamp.</p>
                <span class="item-stat">-10 to -20 Steps</span>
              </div>

              <!-- Broken Bridge -->
              <div class="info-item setback">
                <div class="item-header">
                  <span class="item-icon">🌉</span>
                  <div class="item-meta">
                    <span class="item-title">Broken Bridge</span>
                    <span class="item-badge setback-badge">Setback</span>
                  </div>
                </div>
                <p class="item-desc">Rotten timber planks collapse! Plunge down the riverbank.</p>
                <span class="item-stat">-15 to -25 Steps</span>
              </div>

              <!-- Skull -->
              <div class="info-item skull">
                <div class="item-header">
                  <span class="item-icon">💀</span>
                  <div class="item-meta">
                    <span class="item-title">Cursed Skull</span>
                    <span class="item-badge skull-badge">Ancient Curse</span>
                  </div>
                </div>
                <p class="item-desc">Ancient jungle wraith curse! Sent directly back to Step 1 Basecamp!</p>
                <span class="item-stat">Back to Step 1</span>
              </div>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .game-board-layout {
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
      height: 100dvh;
      overflow: hidden;
      background: #467a3f; /* Deep lush jungle frame */
      user-select: none;
      -webkit-user-select: none;
    }

    /* PixiJS Central Canvas Viewport */
    .pixi-canvas-container {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      cursor: grab;
      touch-action: none;
      z-index: 1;

      &:active {
        cursor: grabbing;
      }
    }

    /* Fixed Top & Bottom Overlays */
    .top-overlay-area,
    .bottom-overlay-area {
      position: fixed;
      left: 0;
      right: 0;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding: 16px 22px;
      pointer-events: none;
      z-index: 100;
      box-sizing: border-box;
    }

    .top-overlay-area {
      top: 0;
      padding: max(12px, env(safe-area-inset-top)) 22px 8px;
      gap: 10px;
    }

    .bottom-overlay-area {
      bottom: 0;
      padding: 0 22px max(18px, env(safe-area-inset-bottom));
      z-index: 120;
    }

    .bottom-main-row {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }

    /* Special Tiles Info Guide Modal (Opened via ℹ️ Button) */
    .info-modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.72);
      backdrop-filter: blur(8px);
      z-index: 250;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      animation: fadeInBackdrop 0.25s ease-out;
    }

    @keyframes fadeInBackdrop {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    .info-modal-card {
      width: 100%;
      max-width: 780px;
      max-height: 88vh;
      overflow-y: auto;
      background: linear-gradient(180deg, #163820 0%, #0d2315 100%);
      border: 2px solid #22c55e;
      border-radius: 24px;
      padding: 24px 28px;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.8), 0 0 30px rgba(34, 197, 94, 0.25);
      color: #fff;
      font-family: 'Outfit', sans-serif;
      animation: popInModal 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }

    @keyframes popInModal {
      from { opacity: 0; transform: scale(0.92) translateY(16px); }
      to { opacity: 1; transform: scale(1) translateY(0); }
    }

    .info-modal-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid rgba(255, 255, 255, 0.15);
      padding-bottom: 14px;
      margin-bottom: 18px;

      .header-title {
        display: flex;
        align-items: center;
        gap: 12px;

        .header-icon {
          font-size: 1.8rem;
        }

        .title-text {
          margin: 0;
          font-size: 1.35rem;
          font-weight: 800;
          color: #fef08a;
          letter-spacing: 0.5px;
        }

        .subtitle-text {
          font-size: 0.82rem;
          color: #86efac;
          font-weight: 600;
        }
      }

      .modal-close-btn {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.2);
        color: #fff;
        font-size: 1.1rem;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s;

        &:hover {
          background: #ef4444;
          border-color: #f87171;
          transform: rotate(90deg);
        }
      }
    }

    .info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 14px;
    }

    .info-item {
      background: rgba(255, 255, 255, 0.05);
      border: 1.5px solid rgba(255, 255, 255, 0.12);
      border-radius: 16px;
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      transition: all 0.2s ease;

      &:hover {
        transform: translateY(-2px);
      }

      &.boost {
        border-color: rgba(74, 222, 128, 0.5);
        background: linear-gradient(135deg, rgba(34, 197, 94, 0.12) 0%, rgba(14, 38, 20, 0.6) 100%);
        &:hover {
          box-shadow: 0 4px 16px rgba(74, 222, 128, 0.25);
        }
      }

      &.setback {
        border-color: rgba(248, 113, 113, 0.5);
        background: linear-gradient(135deg, rgba(239, 68, 68, 0.12) 0%, rgba(38, 14, 14, 0.6) 100%);
        &:hover {
          box-shadow: 0 4px 16px rgba(248, 113, 113, 0.25);
        }
      }

      &.skull {
        border-color: rgba(192, 132, 252, 0.6);
        background: linear-gradient(135deg, rgba(147, 51, 234, 0.18) 0%, rgba(28, 10, 38, 0.7) 100%);
        &:hover {
          box-shadow: 0 4px 18px rgba(192, 132, 252, 0.35);
        }
      }

      .item-header {
        display: flex;
        align-items: center;
        gap: 10px;

        .item-icon {
          font-size: 1.5rem;
          filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.4));
        }

        .item-meta {
          display: flex;
          align-items: center;
          gap: 8px;
          flex: 1;
        }

        .item-title {
          font-size: 0.98rem;
          font-weight: 800;
          color: #ffffff;
        }

        .item-badge {
          font-size: 0.7rem;
          font-weight: 700;
          padding: 2px 8px;
          border-radius: 8px;
          text-transform: uppercase;
          letter-spacing: 0.5px;

          &.boost-badge {
            background: rgba(34, 197, 94, 0.25);
            color: #4ade80;
            border: 1px solid rgba(74, 222, 128, 0.4);
          }

          &.setback-badge {
            background: rgba(239, 68, 68, 0.25);
            color: #f87171;
            border: 1px solid rgba(248, 113, 113, 0.4);
          }

          &.skull-badge {
            background: rgba(168, 85, 247, 0.3);
            color: #c084fc;
            border: 1px solid rgba(192, 132, 252, 0.4);
          }
        }
      }

      .item-desc {
        margin: 0;
        font-size: 0.82rem;
        color: #d1fae5;
        line-height: 1.35;
      }

      .item-stat {
        font-size: 0.82rem;
        font-weight: 700;
        color: #fde047;
        margin-top: 2px;
      }
    }

    .corner-box {
      pointer-events: auto;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .top-left { order: 1; }
    .top-center { order: 2; flex: 1; display: flex; justify-content: center; }
    .top-right { order: 3; display: flex; justify-content: flex-end; }

    .bottom-left { order: 1; }
    .bottom-center { order: 2; flex: 1; display: flex; justify-content: center; }
    .bottom-right { order: 3; display: flex; justify-content: flex-end; }

    .settings-gear-btn {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: linear-gradient(135deg, #10b981 0%, #047857 100%);
      border: 2px solid #6ee7b7;
      color: #fff;
      font-size: 1.25rem;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.45);
      transition: all 0.2s;

      &:hover {
        transform: rotate(45deg) scale(1.08);
        box-shadow: 0 6px 18px rgba(16, 185, 129, 0.6);
      }
    }

    /* Floating Navigation Controls (Right Edge) */
    .board-nav-controls {
      position: fixed;
      right: max(14px, env(safe-area-inset-right));
      top: 50%;
      transform: translateY(-50%);
      display: flex;
      flex-direction: column;
      gap: 8px;
      background: rgba(14, 38, 20, 0.92);
      border: 1.5px solid rgba(74, 222, 128, 0.4);
      border-radius: 16px;
      padding: 10px 6px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6);
      backdrop-filter: blur(10px);
      z-index: 110;
      pointer-events: auto;

      .nav-divider {
        height: 1px;
        background: rgba(255, 255, 255, 0.2);
        margin: 2px 4px;
      }

      .nav-btn {
        width: 38px;
        height: 38px;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 10px;
        color: #e2f4dd;
        font-size: 1.15rem;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s;

        &:hover {
          background: rgba(74, 222, 128, 0.3);
          color: #fff;
          transform: scale(1.1);
        }

        &.active {
          background: #22c55e;
          color: #fff;
        }
      }
    }

    /* Mobile & Compact Screen Responsiveness */
    @media (max-width: 768px) {
      .top-overlay-area {
        padding: max(8px, env(safe-area-inset-top)) 10px 6px;
        gap: 6px;
        flex-wrap: wrap;
        align-items: center;
      }

      .top-left {
        order: 1;
      }

      .top-right {
        order: 2;
        gap: 6px;
      }

      .top-center {
        order: 3;
        flex: 1 0 100%;
        margin-top: 2px;
      }

      .bottom-overlay-area {
        padding: 0 10px max(12px, env(safe-area-inset-bottom));
      }

      .settings-gear-btn {
        width: 36px;
        height: 36px;
        font-size: 1.05rem;
      }

      .board-nav-controls {
        right: max(8px, env(safe-area-inset-right));
        padding: 6px 4px;
        gap: 5px;
        border-radius: 12px;

        .nav-btn {
          width: 32px;
          height: 32px;
          font-size: 0.95rem;
          border-radius: 8px;
        }
      }
    }
  `]
})
export class GameBoardComponent implements AfterViewInit, OnDestroy {
  @ViewChild('pixiContainer', { static: true }) pixiContainerRef!: ElementRef<HTMLDivElement>;

  public showSettings = signal<boolean>(false);
  public showTilesInfo = signal<boolean>(false);
  private boardRenderer: BoardRenderer | null = null;

  constructor(public engine: GameEngine, private soundManager: SoundManager) {
    // Reactive sync: When players change, update PixiJS pawns
    effect(() => {
      const players = this.engine.players();
      const tiles = this.engine.boardTiles();
      if (this.boardRenderer && players.length > 0) {
        this.boardRenderer.updatePawns(players, tiles, true);

        // Auto camera tracking
        if (this.engine.settings().autoCamera) {
          const activeIdx = this.engine.activePlayerIndex();
          this.boardRenderer.focusOnActivePlayer(players, activeIdx, tiles);
        }
      }
    });
  }

  async ngAfterViewInit(): Promise<void> {
    const el = this.pixiContainerRef.nativeElement;
    const tiles = this.engine.boardTiles();

    this.boardRenderer = new BoardRenderer();
    await this.boardRenderer.init(el, tiles);

    // Initial pawns setup
    const players = this.engine.players();
    this.boardRenderer.pawnRenderer.initPawns(players, tiles);

    // Focus camera on active pawn right away (especially important for zoomed-in mobile view)
    if (this.engine.settings().autoCamera && players.length > 0) {
      this.boardRenderer.focusOnActivePlayer(players, this.engine.activePlayerIndex(), tiles);
    }

    // Register the special tile animation dispatcher in game engine!
    this.engine.specialTileAnimationHandler = async (player, startTile, targetTile, type) => {
      const isFast = this.engine.settings().fastMode;
      if (this.boardRenderer) {
        await this.boardRenderer.playSpecialTileAnimation(
          player.id,
          startTile,
          targetTile,
          type,
          this.soundManager,
          isFast
        );
      }
    };

    // Initial camera focus on Step 1 Basecamp where the adventure begins
    setTimeout(() => {
      this.boardRenderer?.focusOnActivePlayer(players, 0, tiles);
    }, 120);
  }

  public getPlayerById(id: number) {
    return this.engine.players().find(p => p.id === id) || null;
  }

  public zoomIn(): void {
    this.boardRenderer?.cameraController?.zoomIn();
  }

  public zoomOut(): void {
    this.boardRenderer?.cameraController?.zoomOut();
  }

  public fitToScreen(): void {
    this.boardRenderer?.cameraController?.fitToScreen(true);
  }

  public focusActivePawn(): void {
    const players = this.engine.players();
    const activeIdx = this.engine.activePlayerIndex();
    const tiles = this.engine.boardTiles();
    this.boardRenderer?.focusOnActivePlayer(players, activeIdx, tiles);
  }

  public toggleSpeed(): void {
    const current = this.engine.settings();
    this.engine.saveSettings({
      ...current,
      fastMode: !current.fastMode
    });
  }

  public toggleSound(): void {
    const current = this.engine.settings();
    const nextState = !current.soundEnabled;
    this.engine.saveSettings({
      ...current,
      soundEnabled: nextState
    });
    if (nextState) {
      this.soundManager.startAmbience();
    } else {
      this.soundManager.stopAmbience();
    }
  }

  ngOnDestroy(): void {
    this.boardRenderer?.destroy();
  }
}
