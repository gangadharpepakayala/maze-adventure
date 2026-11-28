import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameEngine } from '../../engine/game-engine';

@Component({
  selector: 'app-turn-banner',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (engine.activePlayer(); as current) {
      <div 
        class="turn-banner-container"
        [style.--banner-color]="current.colorHex"
        [style.--banner-accent]="current.accentHex">
        
        <!-- Vine-Framed Jungle Turn Cartouche (matching reference image) -->
        <div class="jungle-turn-cartouche">
          <span class="leaf-decor left">🌿</span>
          <div class="turn-title-wrap">
            <span class="active-player-name">{{ current.name }}'s Turn</span>
            <span class="turn-subtitle">Turn #{{ engine.turnNumber() }} • {{ engine.statusMessage() }}</span>
          </div>
          <span class="leaf-decor right">🌿</span>
        </div>

        <!-- Special Event Activation Toast -->
        @if (engine.activeSpecialEvent(); as event) {
          <div class="special-alert" [class]="event.category">
            <span class="alert-icon">{{ event.tile.icon }}</span>
            <div class="alert-content">
              <strong class="alert-title">{{ event.tile.title }}</strong>
              <span class="alert-desc">{{ event.message }}</span>
            </div>
          </div>
        }
      </div>
    }
  `,
  styles: [`
    .turn-banner-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      pointer-events: auto;
      font-family: 'Outfit', sans-serif;
    }

    /* Vine / Leaf Framed Jungle Turn Cartouche matching reference image */
    .jungle-turn-cartouche {
      display: flex;
      align-items: center;
      gap: 12px;
      background: linear-gradient(180deg, #1e4d2b 0%, #0d2815 100%);
      border: 3px solid #22c55e;
      border-radius: 26px;
      padding: 6px 24px;
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.6), inset 0 2px 4px rgba(255, 255, 255, 0.25), 0 0 16px rgba(34, 197, 94, 0.4);
      color: #fff;

      .leaf-decor {
        font-size: 1.4rem;
        filter: drop-shadow(0 2px 4px rgba(0,0,0,0.4));
      }

      .turn-title-wrap {
        display: flex;
        flex-direction: column;
        align-items: center;
      }

      .active-player-name {
        font-family: 'Cinzel', serif;
        font-size: 1.35rem;
        font-weight: 800;
        letter-spacing: 1px;
        color: #ffffff;
        text-shadow: 0 2px 8px rgba(0, 0, 0, 0.7);
      }

      .turn-subtitle {
        font-size: 0.76rem;
        color: #86efac;
        font-weight: 600;
        letter-spacing: 0.5px;
      }
    }

    .special-alert {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px 22px;
      border-radius: 16px;
      font-size: 0.95rem;
      font-weight: 600;
      animation: alertSlideIn 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6);

      &.advantage {
        background: linear-gradient(135deg, #059669 0%, #10b981 100%);
        border: 2px solid #34d399;
        color: #fff;
        box-shadow: 0 0 25px rgba(16, 185, 129, 0.6);
      }

      &.setback {
        background: linear-gradient(135deg, #b91c1c 0%, #dc2626 100%);
        border: 2px solid #f87171;
        color: #fff;
        box-shadow: 0 0 25px rgba(220, 38, 38, 0.6);
      }

      &.skull {
        background: linear-gradient(135deg, #450a0a 0%, #7f1d1d 100%);
        border: 3px solid #ef4444;
        color: #fee2e2;
        font-size: 1.05rem;
        box-shadow: 0 0 40px rgba(239, 68, 68, 0.8);
      }

      .alert-icon {
        font-size: 1.8rem;
      }

      .alert-content {
        display: flex;
        flex-direction: column;

        .alert-title {
          font-family: 'Cinzel', serif;
          font-size: 1.1rem;
          color: #fef08a;
          letter-spacing: 1px;
        }

        .alert-desc {
          font-size: 0.88rem;
          color: #f1f5f9;
        }
      }
    }

    @keyframes alertSlideIn {
      0% { transform: translateY(-15px) scale(0.9); opacity: 0; }
      100% { transform: translateY(0) scale(1); opacity: 1; }
    }

    @media (max-width: 768px) {
      .jungle-turn-cartouche {
        padding: 4px 14px;
        gap: 8px;
        border-width: 2px;
        border-radius: 18px;

        .leaf-decor {
          font-size: 1rem;
        }

        .active-player-name {
          font-size: 0.95rem;
        }

        .turn-subtitle {
          font-size: 0.68rem;
        }
      }

      .special-alert {
        padding: 6px 14px;
        gap: 8px;

        .alert-icon {
          font-size: 1.3rem;
        }

        .alert-content {
          .alert-title {
            font-size: 0.9rem;
          }

          .alert-desc {
            font-size: 0.76rem;
          }
        }
      }
    }
  `]
})
export class TurnBannerComponent {
  constructor(public engine: GameEngine) {}
}
