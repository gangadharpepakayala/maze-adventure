import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameEngine } from '../../engine/game-engine';
import { SettingsModalComponent } from '../settings-modal/settings-modal.component';

@Component({
  selector: 'app-lobby',
  standalone: true,
  imports: [CommonModule, SettingsModalComponent],
  template: `
    <div class="lobby-container">
      <!-- Ambient jungle particles -->
      <div class="foliage-layer">
        <div class="leaf leaf-1">🍃</div>
        <div class="leaf leaf-2">🌿</div>
        <div class="leaf leaf-3">🍂</div>
        <div class="leaf leaf-4">🍃</div>
        <div class="leaf leaf-5">🌿</div>
      </div>

      <!-- Sun rays / mist overlay -->
      <div class="jungle-mist"></div>

      <!-- Center Card Content -->
      <main class="lobby-content">
        <!-- Jungle Badge / Logo -->
        <div class="title-badge">
          <div class="badge-icon">🏛️</div>
          <span class="badge-subtitle">EPIC 1000-STEP EXPEDITION ROAD</span>
        </div>

        <h1 class="game-title">
          <span class="title-gold">ROAD TO 1000</span>
          <span class="title-green">THE JUNGLE ADVENTURE</span>
        </h1>

        <p class="game-tagline">
          Embark on an epic 1,000-step continuous journey along the winding jungle road across five wilderness regions to the ancient Sun Temple.
        </p>

        <!-- Feature Pills -->
        <div class="feature-pills">
          <span class="pill">🎲 2 to 4 Players</span>
          <span class="pill">🗺️ 1000 Stone Steps</span>
          <span class="pill">🌴 5 Wild Regions</span>
          <span class="pill">🏆 Sun Temple Finish</span>
        </div>

        <!-- Action Buttons -->
        <div class="action-group">
          <button class="btn-start" (click)="onStartGame()">
            <span class="btn-icon">▶</span>
            <span class="btn-text">START GAME</span>
          </button>

          @if (hasSavedGame()) {
            <button class="btn-resume" (click)="onResumeGame()">
              <span class="btn-icon">↻</span>
              <span class="btn-text">RESUME SAVED GAME</span>
            </button>
          }

          <button class="btn-settings" (click)="showSettings.set(true)">
            <span class="btn-icon">⚙️</span>
            <span class="btn-text">HOW TO PLAY & SETTINGS</span>
          </button>
        </div>
      </main>

      <!-- Settings / Rules Modal -->
      @if (showSettings()) {
        <app-settings-modal (closeEvent)="showSettings.set(false)"></app-settings-modal>
      }
    </div>
  `,
  styles: [`
    .lobby-container {
      position: relative;
      width: 100%;
      height: 100vh;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      background: radial-gradient(circle at 50% 35%, #234c26 0%, #112914 65%, #08170b 100%);
      font-family: 'Outfit', sans-serif;
      color: #fff;
    }

    .jungle-mist {
      position: absolute;
      inset: 0;
      background: radial-gradient(ellipse at 50% 20%, rgba(134, 239, 172, 0.12) 0%, transparent 60%);
      pointer-events: none;
    }

    /* Floating jungle leaves animation */
    .foliage-layer {
      position: absolute;
      inset: 0;
      pointer-events: none;
      overflow: hidden;

      .leaf {
        position: absolute;
        font-size: 1.8rem;
        opacity: 0.35;
        animation: floatLeaf 14s infinite linear;
      }
      .leaf-1 { top: -10%; left: 15%; animation-duration: 16s; animation-delay: 0s; }
      .leaf-2 { top: -10%; left: 45%; animation-duration: 19s; animation-delay: 4s; font-size: 2.2rem; }
      .leaf-3 { top: -10%; left: 75%; animation-duration: 15s; animation-delay: 2s; }
      .leaf-4 { top: -10%; left: 88%; animation-duration: 21s; animation-delay: 7s; }
      .leaf-5 { top: -10%; left: 30%; animation-duration: 18s; animation-delay: 9s; }
    }

    @keyframes floatLeaf {
      0% { transform: translateY(0vh) rotate(0deg) translateX(0); }
      50% { transform: translateY(55vh) rotate(180deg) translateX(40px); }
      100% { transform: translateY(115vh) rotate(360deg) translateX(-30px); }
    }

    .lobby-content {
      position: relative;
      z-index: 10;
      text-align: center;
      max-width: 680px;
      padding: 36px 30px;
      background: rgba(14, 38, 18, 0.75);
      border: 2px solid rgba(74, 222, 128, 0.35);
      border-radius: 28px;
      box-shadow: 0 25px 60px rgba(0, 0, 0, 0.65), 0 0 50px rgba(34, 197, 94, 0.15);
      backdrop-filter: blur(12px);
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .title-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: rgba(234, 179, 8, 0.15);
      border: 1px solid #eab308;
      padding: 6px 16px;
      border-radius: 20px;
      margin-bottom: 16px;

      .badge-icon { font-size: 1.1rem; }
      .badge-subtitle {
        font-family: 'Cinzel', serif;
        font-size: 0.8rem;
        font-weight: 700;
        letter-spacing: 2px;
        color: #fef08a;
      }
    }

    .game-title {
      font-family: 'Cinzel', serif;
      font-size: 3.4rem;
      margin: 0 0 14px 0;
      line-height: 1.05;
      text-shadow: 0 4px 15px rgba(0, 0, 0, 0.7);

      .title-gold {
        display: block;
        color: #facc15;
        letter-spacing: 4px;
        background: linear-gradient(180deg, #fef08a 0%, #eab308 60%, #ca8a04 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }
      .title-green {
        display: block;
        color: #86efac;
        font-size: 2.5rem;
        letter-spacing: 6px;
        background: linear-gradient(180deg, #bbf7d0 0%, #4ade80 50%, #22c55e 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }
    }

    .game-tagline {
      color: #cbd5e1;
      font-size: 1.05rem;
      line-height: 1.5;
      margin: 0 0 20px 0;
      max-width: 540px;
    }

    .feature-pills {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 10px;
      margin-bottom: 30px;

      .pill {
        background: rgba(255, 255, 255, 0.07);
        border: 1px solid rgba(134, 239, 172, 0.25);
        padding: 5px 14px;
        border-radius: 14px;
        font-size: 0.85rem;
        color: #d1fae5;
      }
    }

    .action-group {
      display: flex;
      flex-direction: column;
      gap: 14px;
      width: 100%;
      max-width: 360px;
    }

    .btn-start {
      background: linear-gradient(135deg, #22c55e 0%, #16a34a 50%, #15803d 100%);
      border: 2px solid #86efac;
      color: #fff;
      padding: 16px 28px;
      font-size: 1.3rem;
      font-family: 'Cinzel', serif;
      font-weight: 700;
      letter-spacing: 2px;
      border-radius: 16px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      box-shadow: 0 8px 25px rgba(34, 197, 94, 0.45);
      transition: all 0.25s ease;
      animation: pulseBtn 2.2s infinite ease-in-out;

      &:hover {
        transform: translateY(-2px) scale(1.02);
        box-shadow: 0 12px 30px rgba(34, 197, 94, 0.6);
        background: linear-gradient(135deg, #4ade80 0%, #22c55e 50%, #16a34a 100%);
      }
    }

    .btn-resume {
      background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%);
      border: 1px solid #7dd3fc;
      color: #fff;
      padding: 12px 20px;
      font-size: 1rem;
      font-weight: 600;
      border-radius: 12px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      transition: all 0.2s;
      &:hover { transform: translateY(-1px); background: #0284c7; }
    }

    .btn-settings {
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.2);
      color: #e2e8f0;
      padding: 12px 20px;
      font-size: 0.95rem;
      font-weight: 600;
      border-radius: 12px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      transition: all 0.2s;
      &:hover { background: rgba(255, 255, 255, 0.16); color: #fff; }
    }

    @keyframes pulseBtn {
      0%, 100% { box-shadow: 0 8px 25px rgba(34, 197, 94, 0.45); }
      50% { box-shadow: 0 10px 35px rgba(74, 222, 128, 0.7); }
    }
  `]
})
export class LobbyComponent implements OnInit {
  public showSettings = signal<boolean>(false);
  public hasSavedGame = signal<boolean>(false);

  constructor(private engine: GameEngine) {}

  ngOnInit(): void {
    this.hasSavedGame.set(this.engine.hasSavedGame());
  }

  public onStartGame(): void {
    this.engine.goToPlayerSelection();
  }

  public onResumeGame(): void {
    this.engine.resumeGame();
  }
}
