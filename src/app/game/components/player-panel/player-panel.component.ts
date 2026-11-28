import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Player } from '../../models/player.model';

@Component({
  selector: 'app-player-panel',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (player) {
      <div 
        class="player-pill-card"
        [class.active-turn]="player.isActive"
        [style.--player-color]="player.colorHex"
        [style.--player-accent]="player.accentHex"
        [style.--player-ring]="player.ringHex">
        
        <!-- 3D Pawn Token Circle -->
        <div class="pawn-avatar-circle" [style.background]="player.colorHex">
          <div class="pawn-mini">
            <div class="mini-head" [style.background]="player.colorHex">
              <div class="mini-specular"></div>
            </div>
            <div class="mini-collar" [style.background]="player.accentHex"></div>
            <div class="mini-body" [style.background]="player.colorHex"></div>
            <div class="mini-base" [style.background]="player.accentHex"></div>
          </div>
        </div>

        <!-- Info Block -->
        <div class="pill-info-block">
          <div class="pill-header">
            <span class="player-name">{{ player.name }}</span>
            @if (player.isActive) {
              <span class="active-dot" [style.background]="player.ringHex"></span>
            }
          </div>

          <div class="step-line">
            <span class="step-label">Step:</span>
            <span class="step-val">{{ player.currentStep }}</span>
            <span class="step-total">/1000</span>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    /* Glossy Pill Card matching user reference image */
    .player-pill-card {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 6px 18px 6px 6px;
      border-radius: 40px;
      background: linear-gradient(135deg, var(--player-color) 0%, rgba(10, 20, 15, 0.92) 100%);
      border: 2px solid rgba(255, 255, 255, 0.35);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5), inset 0 1px 2px rgba(255, 255, 255, 0.4);
      backdrop-filter: blur(10px);
      color: #fff;
      font-family: 'Outfit', sans-serif;
      transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      position: relative;
      min-width: 175px;

      &.active-turn {
        border-color: #fef08a;
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.6), 0 0 22px var(--player-color);
        transform: scale(1.06);
        background: linear-gradient(135deg, var(--player-color) 0%, rgba(15, 30, 20, 0.96) 100%);
      }
    }

    /* 3D Pawn Avatar Orb */
    .pawn-avatar-circle {
      width: 46px;
      height: 46px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: inset 0 -3px 6px rgba(0, 0, 0, 0.4), 0 4px 10px rgba(0, 0, 0, 0.35);
      border: 2px solid rgba(255, 255, 255, 0.4);
      flex-shrink: 0;
    }

    .pawn-mini {
      position: relative;
      width: 22px;
      height: 38px;
      display: flex;
      flex-direction: column;
      align-items: center;

      .mini-head {
        width: 15px;
        height: 15px;
        border-radius: 50%;
        position: relative;
        box-shadow: inset -1px -2px 3px rgba(0, 0, 0, 0.45), inset 1px 1px 2px rgba(255, 255, 255, 0.6);
      }

      .mini-specular {
        position: absolute;
        top: 2px;
        left: 3px;
        width: 4px;
        height: 4px;
        background: #fff;
        border-radius: 50%;
      }

      .mini-collar {
        width: 11px;
        height: 3.5px;
        border-radius: 2px;
        margin-top: -2px;
      }

      .mini-body {
        width: 15px;
        height: 13px;
        clip-path: polygon(25% 0%, 75% 0%, 100% 100%, 0% 100%);
        margin-top: -1px;
      }

      .mini-base {
        width: 22px;
        height: 7px;
        border-radius: 4px;
        margin-top: -2px;
      }
    }

    .pill-info-block {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .pill-header {
      display: flex;
      align-items: center;
      gap: 6px;

      .player-name {
        font-weight: 700;
        font-size: 0.95rem;
        color: #f8fafc;
        white-space: nowrap;
      }

      .active-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        box-shadow: 0 0 8px currentColor;
        animation: activePulse 1s infinite alternate;
      }
    }

    .step-line {
      display: flex;
      align-items: baseline;
      gap: 4px;

      .step-label {
        font-size: 0.8rem;
        color: #cbd5e1;
      }

      .step-val {
        font-family: 'Cinzel', serif;
        font-size: 1.25rem;
        font-weight: 800;
        color: #facc15;
      }

      .step-total {
        font-size: 0.75rem;
        color: #94a3b8;
      }
    }

    @keyframes activePulse {
      from { transform: scale(0.8); opacity: 0.5; }
      to { transform: scale(1.3); opacity: 1; }
    }

    @media (max-width: 768px) {
      .player-pill-card {
        min-width: 118px;
        padding: 4px 10px 4px 4px;
        gap: 7px;
        border-width: 1.5px;

        &.active-turn {
          transform: scale(1.03);
        }
      }

      .pawn-avatar-circle {
        width: 34px;
        height: 34px;
      }

      .pawn-mini {
        transform: scale(0.75);
      }

      .pill-header .player-name {
        font-size: 0.78rem;
      }

      .step-line {
        gap: 2px;

        .step-label {
          font-size: 0.68rem;
        }

        .step-val {
          font-size: 0.95rem;
        }

        .step-total {
          font-size: 0.65rem;
        }
      }
    }
  `]
})
export class PlayerPanelComponent {
  @Input() player: Player | null = null;
}
