import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GameEngine } from '../../engine/game-engine';
import { PlayerColorKey, PLAYER_PRESETS } from '../../models/player.model';

@Component({
  selector: 'app-player-selection',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="selection-container">
      <main class="selection-card">
        <header class="header">
          <div class="top-nav-bar">
            <button class="btn-back" (click)="onBack()">← Back to Lobby</button>
          </div>
          <h2 class="title">Choose Expedition Party</h2>
          <p class="subtitle">Select the number of adventurers for the 1000-step jungle adventure road</p>
        </header>

        <!-- Player Count Selector (2, 3, 4) -->
        <section class="count-selector">
          <span class="count-label">Party Size:</span>
          <div class="count-pills">
            <button 
              class="count-btn" 
              [class.active]="selectedCount() === 2"
              (click)="selectCount(2)">
              2 Players
            </button>
            <button 
              class="count-btn" 
              [class.active]="selectedCount() === 3"
              (click)="selectCount(3)">
              3 Players
            </button>
            <button 
              class="count-btn" 
              [class.active]="selectedCount() === 4"
              (click)="selectCount(4)">
              4 Players
            </button>
          </div>
        </section>

        <!-- Player Cards Grid -->
        <section class="players-grid">
          @for (p of availablePlayers; track p.id; let idx = $index) {
            <div 
              class="player-card" 
              [class.selected]="idx < selectedCount()"
              [class.inactive]="idx >= selectedCount()"
              [style.--player-color]="p.colorHex"
              [style.--player-accent]="p.accentHex">
              
              <div class="card-badge">Player {{ p.id }}</div>

              <!-- 3D Pawn Preview -->
              <div class="pawn-preview-box">
                <div class="pawn-3d-token" [style.background]="p.colorHex">
                  <div class="pawn-head" [style.background]="p.colorHex">
                    <div class="pawn-specular"></div>
                  </div>
                  <div class="pawn-collar" [style.background]="p.accentHex"></div>
                  <div class="pawn-body" [style.background]="p.colorHex"></div>
                  <div class="pawn-base" [style.background]="p.accentHex"></div>
                  <div class="pawn-shadow"></div>
                </div>
              </div>

              <!-- Player Color Title -->
              <div class="player-color-tag" [style.color]="p.colorHex">
                {{ p.colorName }}
              </div>

              <!-- Name Input -->
              <div class="name-field">
                <input 
                  type="text" 
                  [(ngModel)]="playerNames[idx]" 
                  [disabled]="idx >= selectedCount()"
                  placeholder="Player {{ p.id }}" 
                  maxlength="16" />
              </div>

              <div class="status-indicator">
                @if (idx < selectedCount()) {
                  <span class="ready-badge">✓ Ready to Explore</span>
                } @else {
                  <span class="unseated-badge">Unseated</span>
                }
              </div>
            </div>
          }
        </section>

        <!-- CTA Start Playing -->
        <footer class="footer">
          <div class="summary-text">
            Exploring with <strong>{{ selectedCount() }} Adventurers</strong>
          </div>
          <button class="btn-start-playing" (click)="onStartPlaying()">
            <span class="btn-icon">⚡</span>
            <span>START PLAYING</span>
          </button>
        </footer>
      </main>
    </div>
  `,
  styles: [`
    .selection-container {
      width: 100%;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: radial-gradient(circle at 50% 30%, #1a3c1e 0%, #0d2212 65%, #051207 100%);
      font-family: 'Outfit', sans-serif;
      padding: 24px 16px;
      color: #fff;
      box-sizing: border-box;
    }

    .selection-card {
      width: 100%;
      max-width: 920px;
      background: rgba(18, 44, 23, 0.85);
      border: 2px solid rgba(74, 222, 128, 0.4);
      border-radius: 24px;
      padding: 32px 36px;
      box-shadow: 0 25px 60px rgba(0, 0, 0, 0.7);
      backdrop-filter: blur(12px);
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .header {
      text-align: center;

      .top-nav-bar {
        display: flex;
        justify-content: flex-start;
        margin-bottom: 8px;
      }

      .btn-back {
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.2);
        color: #e2e8f0;
        padding: 6px 14px;
        border-radius: 8px;
        font-size: 0.85rem;
        cursor: pointer;
        transition: 0.2s;
        &:hover { background: rgba(255, 255, 255, 0.18); color: #fff; }
      }

      .title {
        font-family: 'Cinzel', serif;
        font-size: 2rem;
        color: #facc15;
        margin: 0 0 6px 0;
        letter-spacing: 2px;
      }
      .subtitle {
        color: #94a3b8;
        font-size: 0.95rem;
        margin: 0;
      }
    }

    .count-selector {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 16px;
      background: rgba(0, 0, 0, 0.25);
      padding: 12px 20px;
      border-radius: 14px;
      border: 1px solid rgba(74, 222, 128, 0.2);

      .count-label {
        font-weight: 600;
        color: #86efac;
        font-size: 1rem;
      }

      .count-pills {
        display: flex;
        gap: 10px;

        .count-btn {
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: #cbd5e1;
          padding: 8px 18px;
          border-radius: 10px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;

          &:hover {
            background: rgba(255, 255, 255, 0.15);
            color: #fff;
          }

          &.active {
            background: linear-gradient(135deg, #22c55e, #16a34a);
            border-color: #86efac;
            color: #fff;
            box-shadow: 0 4px 15px rgba(34, 197, 94, 0.4);
          }
        }
      }
    }

    .players-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 18px;

      @media (max-width: 768px) {
        grid-template-columns: repeat(2, 1fr);
      }
      @media (max-width: 480px) {
        grid-template-columns: 1fr;
      }
    }

    .player-card {
      background: rgba(0, 0, 0, 0.35);
      border: 2px solid rgba(255, 255, 255, 0.12);
      border-radius: 16px;
      padding: 18px 14px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      transition: all 0.25s ease;
      position: relative;

      &.selected {
        border-color: var(--player-color);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4), 0 0 16px var(--player-color);
        background: rgba(0, 0, 0, 0.45);
      }

      &.inactive {
        opacity: 0.4;
        filter: grayscale(0.7);
      }

      .card-badge {
        font-size: 0.8rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 1px;
        color: #94a3b8;
      }

      .pawn-preview-box {
        height: 80px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      /* 3D Pawn CSS token */
      .pawn-3d-token {
        position: relative;
        width: 38px;
        height: 60px;
        display: flex;
        flex-direction: column;
        align-items: center;

        .pawn-head {
          width: 26px;
          height: 26px;
          border-radius: 50%;
          position: relative;
          box-shadow: inset -2px -3px 5px rgba(0, 0, 0, 0.45), inset 2px 2px 4px rgba(255, 255, 255, 0.5);
          z-index: 3;
        }

        .pawn-specular {
          position: absolute;
          top: 4px;
          left: 5px;
          width: 7px;
          height: 7px;
          background: rgba(255, 255, 255, 0.85);
          border-radius: 50%;
        }

        .pawn-collar {
          width: 18px;
          height: 6px;
          border-radius: 3px;
          margin-top: -3px;
          z-index: 2;
          box-shadow: 0 1px 3px rgba(0,0,0,0.3);
        }

        .pawn-body {
          width: 24px;
          height: 20px;
          clip-path: polygon(25% 0%, 75% 0%, 100% 100%, 0% 100%);
          margin-top: -1px;
          z-index: 1;
          box-shadow: inset -2px -2px 4px rgba(0,0,0,0.4);
        }

        .pawn-base {
          width: 36px;
          height: 12px;
          border-radius: 6px;
          margin-top: -2px;
          box-shadow: inset 0 -2px 4px rgba(0,0,0,0.4);
        }

        .pawn-shadow {
          position: absolute;
          bottom: -6px;
          width: 44px;
          height: 10px;
          background: rgba(0, 0, 0, 0.45);
          border-radius: 50%;
          filter: blur(2px);
          z-index: 0;
        }
      }

      .player-color-tag {
        font-weight: 700;
        font-size: 0.95rem;
        letter-spacing: 1px;
      }

      .name-field {
        width: 100%;

        input {
          width: 100%;
          background: rgba(0, 0, 0, 0.4);
          border: 1px solid rgba(255, 255, 255, 0.25);
          border-radius: 8px;
          color: #fff;
          font-family: inherit;
          font-size: 0.9rem;
          padding: 8px 10px;
          text-align: center;
          box-sizing: border-box;

          &:focus {
            outline: none;
            border-color: var(--player-color);
            background: rgba(0, 0, 0, 0.6);
          }

          &:disabled {
            background: rgba(255, 255, 255, 0.05);
            border-color: transparent;
            color: #64748b;
          }
        }
      }

      .status-indicator {
        font-size: 0.8rem;
        .ready-badge { color: #86efac; font-weight: 600; }
        .unseated-badge { color: #64748b; }
      }
    }

    .footer {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 14px;
      margin-top: 10px;

      .summary-text {
        font-size: 1.05rem;
        color: #e2f4dd;
        strong { color: #facc15; }
      }

      .btn-start-playing {
        background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
        border: 2px solid #fde047;
        color: #1a1a1a;
        padding: 14px 44px;
        font-family: 'Cinzel', serif;
        font-size: 1.25rem;
        font-weight: 800;
        letter-spacing: 2px;
        border-radius: 14px;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 12px;
        box-shadow: 0 8px 25px rgba(245, 158, 11, 0.5);
        transition: all 0.25s ease;

        &:hover {
          transform: translateY(-2px) scale(1.03);
          box-shadow: 0 12px 30px rgba(245, 158, 11, 0.7);
          background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
        }
      }
    }
  `]
})
export class PlayerSelectionComponent {
  public selectedCount = signal<number>(2);

  public availablePlayers = [
    { id: 1, colorKey: 'green' as PlayerColorKey, colorName: 'Green Explorer', colorHex: '#10b981', accentHex: '#047857' },
    { id: 2, colorKey: 'blue' as PlayerColorKey, colorName: 'Blue Captain', colorHex: '#3b82f6', accentHex: '#1d4ed8' },
    { id: 3, colorKey: 'orange' as PlayerColorKey, colorName: 'Orange Ranger', colorHex: '#f97316', accentHex: '#c2410c' },
    { id: 4, colorKey: 'purple' as PlayerColorKey, colorName: 'Purple Mystic', colorHex: '#a855f7', accentHex: '#7e22ce' }
  ];

  public playerNames: string[] = ['Player 1', 'Player 2', 'Player 3', 'Player 4'];

  constructor(private engine: GameEngine) {}

  public selectCount(count: number): void {
    this.selectedCount.set(count);
  }

  public onBack(): void {
    this.engine.goToLobby();
  }

  public onStartPlaying(): void {
    const names = this.playerNames.slice(0, this.selectedCount());
    this.engine.startGame(this.selectedCount(), names);
  }
}
