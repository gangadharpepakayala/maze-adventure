import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import confetti from 'canvas-confetti';
import { GameEngine } from '../../engine/game-engine';

@Component({
  selector: 'app-victory-screen',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (engine.winner(); as winner) {
      <div class="victory-backdrop">
        <main class="victory-card">
          <!-- Confetti emitter anchor -->
          <div class="trophy-glow"></div>
          
          <div class="trophy-icon">🏆</div>
          <span class="victory-subtitle">EXPEDITION CONQUERED!</span>
          
          <h1 class="winner-title">
            <span class="winner-name" [style.color]="winner.colorHex">{{ winner.name }}</span>
            <span class="winner-tag">WINS THE ROAD TO 1000!</span>
          </h1>

          <!-- Winner 3D Pawn Showcase -->
          <div class="winner-pawn-box">
            <div class="pawn-3d-token" [style.background]="winner.colorHex">
              <div class="pawn-head" [style.background]="winner.colorHex">
                <div class="pawn-specular"></div>
              </div>
              <div class="pawn-collar" [style.background]="winner.accentHex"></div>
              <div class="pawn-body" [style.background]="winner.colorHex"></div>
              <div class="pawn-base" [style.background]="winner.accentHex"></div>
              <div class="pawn-shadow"></div>
            </div>
            <div class="laurel-wreath">👑</div>
          </div>

          <!-- Stats Grid -->
          <section class="stats-summary">
            <div class="stat-box">
              <span class="stat-num">{{ winner.stats.totalRolls }}</span>
              <span class="stat-label">Total Rolls</span>
            </div>
            <div class="stat-box">
              <span class="stat-num">{{ winner.stats.advantageCount }}</span>
              <span class="stat-label">Advantage Boosts</span>
            </div>
            <div class="stat-box">
              <span class="stat-num">{{ winner.stats.setbackCount }}</span>
              <span class="stat-label">Traps Tripped</span>
            </div>
            <div class="stat-box">
              <span class="stat-num">{{ winner.stats.highestRoll }}</span>
              <span class="stat-label">Best Roll</span>
            </div>
          </section>

          <!-- Action Buttons -->
          <footer class="action-footer">
            <button class="btn-play-again" (click)="onPlayAgain()">
              <span>🔄</span> PLAY AGAIN
            </button>
            <button class="btn-lobby" (click)="onLobby()">
              <span>🏠</span> MAIN LOBBY
            </button>
          </footer>
        </main>
      </div>
    }
  `,
  styles: [`
    .victory-backdrop {
      position: fixed;
      inset: 0;
      background: radial-gradient(circle at 50% 40%, rgba(13, 40, 20, 0.92) 0%, rgba(5, 18, 9, 0.98) 100%);
      backdrop-filter: blur(10px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 2000;
      animation: victoryFade 0.4s ease-out;
      font-family: 'Outfit', sans-serif;
      color: #fff;
      padding: 16px;
    }

    .victory-card {
      width: 100%;
      max-width: 580px;
      background: rgba(18, 48, 25, 0.9);
      border: 3px solid #facc15;
      border-radius: 28px;
      padding: 36px 32px;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      box-shadow: 0 25px 70px rgba(0, 0, 0, 0.75), 0 0 60px rgba(250, 204, 21, 0.3);
      position: relative;
    }

    .trophy-glow {
      position: absolute;
      top: -30px;
      width: 140px;
      height: 140px;
      background: radial-gradient(circle, rgba(250, 204, 21, 0.4) 0%, transparent 70%);
      pointer-events: none;
    }

    .trophy-icon {
      font-size: 4rem;
      animation: trophyBob 1.8s ease-in-out infinite alternate;
    }

    .victory-subtitle {
      font-family: 'Cinzel', serif;
      font-size: 0.85rem;
      font-weight: 700;
      letter-spacing: 3px;
      color: #fef08a;
      margin-top: 6px;
    }

    .winner-title {
      margin: 12px 0 20px 0;
      line-height: 1.15;
      .winner-name {
        display: block;
        font-family: 'Cinzel', serif;
        font-size: 2.6rem;
        font-weight: 800;
        text-shadow: 0 3px 15px rgba(0, 0, 0, 0.5);
      }
      .winner-tag {
        display: block;
        font-size: 1.25rem;
        color: #86efac;
        letter-spacing: 2px;
        font-weight: 600;
      }
    }

    .winner-pawn-box {
      position: relative;
      margin-bottom: 24px;
      display: flex;
      flex-direction: column;
      align-items: center;

      .laurel-wreath {
        position: absolute;
        top: -24px;
        font-size: 2.2rem;
        animation: crownFloat 1.5s ease-in-out infinite alternate;
      }

      .pawn-3d-token {
        position: relative;
        width: 44px;
        height: 70px;
        display: flex;
        flex-direction: column;
        align-items: center;

        .pawn-head {
          width: 30px;
          height: 30px;
          border-radius: 50%;
          position: relative;
          box-shadow: inset -2px -3px 5px rgba(0, 0, 0, 0.45), inset 2px 2px 4px rgba(255, 255, 255, 0.5);
          z-index: 3;
        }

        .pawn-specular {
          position: absolute;
          top: 4px;
          left: 6px;
          width: 8px;
          height: 8px;
          background: rgba(255, 255, 255, 0.85);
          border-radius: 50%;
        }

        .pawn-collar {
          width: 22px;
          height: 7px;
          border-radius: 3px;
          margin-top: -3px;
          z-index: 2;
        }

        .pawn-body {
          width: 28px;
          height: 24px;
          clip-path: polygon(25% 0%, 75% 0%, 100% 100%, 0% 100%);
          margin-top: -1px;
          z-index: 1;
        }

        .pawn-base {
          width: 42px;
          height: 14px;
          border-radius: 7px;
          margin-top: -2px;
        }

        .pawn-shadow {
          position: absolute;
          bottom: -8px;
          width: 52px;
          height: 12px;
          background: rgba(0, 0, 0, 0.45);
          border-radius: 50%;
          filter: blur(3px);
          z-index: 0;
        }
      }
    }

    .stats-summary {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      width: 100%;
      background: rgba(0, 0, 0, 0.35);
      border: 1px solid rgba(74, 222, 128, 0.25);
      border-radius: 16px;
      padding: 16px 12px;
      margin-bottom: 28px;

      @media (max-width: 480px) {
        grid-template-columns: repeat(2, 1fr);
      }

      .stat-box {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .stat-num {
        font-family: 'Cinzel', serif;
        font-size: 1.6rem;
        font-weight: 800;
        color: #facc15;
      }

      .stat-label {
        font-size: 0.75rem;
        color: #cbd5e1;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }
    }

    .action-footer {
      display: flex;
      gap: 14px;
      width: 100%;
      justify-content: center;

      button {
        padding: 12px 26px;
        border-radius: 12px;
        font-size: 1rem;
        font-weight: 700;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 8px;
        transition: all 0.2s ease;
      }

      .btn-play-again {
        background: linear-gradient(135deg, #22c55e, #15803d);
        border: 2px solid #86efac;
        color: #fff;
        box-shadow: 0 6px 20px rgba(34, 197, 94, 0.4);
        &:hover { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(34, 197, 94, 0.6); }
      }

      .btn-lobby {
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.25);
        color: #e2e8f0;
        &:hover { background: rgba(255, 255, 255, 0.2); color: #fff; }
      }
    }

    @keyframes victoryFade {
      from { opacity: 0; transform: scale(0.95); }
      to { opacity: 1; transform: scale(1); }
    }

    @keyframes trophyBob {
      from { transform: translateY(0); }
      to { transform: translateY(-8px); }
    }

    @keyframes crownFloat {
      from { transform: translateY(0) rotate(-4deg); }
      to { transform: translateY(-5px) rotate(4deg); }
    }
  `]
})
export class VictoryScreenComponent implements OnInit, OnDestroy {
  private confettiInterval: number | null = null;

  constructor(public engine: GameEngine) {}

  ngOnInit(): void {
    this.launchConfetti();
  }

  ngOnDestroy(): void {
    if (this.confettiInterval) {
      clearInterval(this.confettiInterval);
    }
  }

  private launchConfetti(): void {
    try {
      // First big burst
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 }
      });

      // Periodic celebratory fireworks
      let count = 0;
      this.confettiInterval = window.setInterval(() => {
        confetti({
          particleCount: 50,
          angle: 60,
          spread: 55,
          origin: { x: 0 }
        });
        confetti({
          particleCount: 50,
          angle: 120,
          spread: 55,
          origin: { x: 1 }
        });
        count++;
        if (count > 6 && this.confettiInterval) {
          clearInterval(this.confettiInterval);
        }
      }, 1000);
    } catch {
      // Confetti fallback
    }
  }

  public onPlayAgain(): void {
    this.engine.restartGame();
  }

  public onLobby(): void {
    this.engine.goToLobby();
  }
}
