import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameEngine } from '../../engine/game-engine';

@Component({
  selector: 'app-dice-control',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dice-control-row">
      <!-- Direct Clickable 3D Dice (Clean single-element control matching user request) -->
      <div 
        class="dice-viewport" 
        [class.is-rolling]="engine.isRolling()"
        [class.interactive]="engine.canRoll()"
        (click)="onRoll()"
        [attr.title]="engine.canRoll() ? 'Click Dice to Roll!' : (engine.isRolling() ? 'Rolling...' : 'Moving...')">
        
        <div class="dice-cube" [attr.data-face]="displayedValue()">
          <!-- Face 1 (Front) -->
          <div class="face front">
            <span class="pip pip-center"></span>
          </div>
          <!-- Face 6 (Back) -->
          <div class="face back">
            <div class="pip-column"><span class="pip"></span><span class="pip"></span><span class="pip"></span></div>
            <div class="pip-column"><span class="pip"></span><span class="pip"></span><span class="pip"></span></div>
          </div>
          <!-- Face 3 (Right) -->
          <div class="face right">
            <span class="pip pip-top-left"></span>
            <span class="pip pip-center"></span>
            <span class="pip pip-bottom-right"></span>
          </div>
          <!-- Face 4 (Left) -->
          <div class="face left">
            <div class="pip-column"><span class="pip"></span><span class="pip"></span></div>
            <div class="pip-column"><span class="pip"></span><span class="pip"></span></div>
          </div>
          <!-- Face 5 (Top) -->
          <div class="face top">
            <div class="pip-column"><span class="pip"></span><span class="pip"></span></div>
            <span class="pip pip-center"></span>
            <div class="pip-column"><span class="pip"></span><span class="pip"></span></div>
          </div>
          <!-- Face 2 (Bottom) -->
          <div class="face bottom">
            <span class="pip pip-top-left"></span>
            <span class="pip pip-bottom-right"></span>
          </div>
        </div>

        <div class="dice-shadow"></div>

        <!-- Interactive Tap Hint Pill -->
        @if (engine.canRoll()) {
          <div class="dice-tap-pill">
            <span>ROLL</span>
          </div>
        }
      </div>

      <!-- Roll badge if rolled -->
      @if (engine.lastDiceRoll(); as roll) {
        <div class="rolled-indicator">
          <span>+{{ roll }}</span>
        </div>
      }
    </div>
  `,
  styles: [`
    .dice-control-row {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      pointer-events: auto;
      touch-action: manipulation;
      -webkit-tap-highlight-color: transparent;
      font-family: 'Outfit', sans-serif;
      position: relative;
      z-index: 125;
    }

    /* 3D White Dice Cube */
    .dice-viewport {
      width: 66px;
      height: 66px;
      perspective: 420px;
      position: relative;
      cursor: default;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275);

      &.interactive {
        cursor: pointer;

        &:hover {
          transform: translateY(-4px) scale(1.08);
          .dice-shadow {
            transform: scale(0.85);
            opacity: 0.7;
          }
        }

        /* Golden invitation pulse when ready to roll */
        animation: diceReadyPulse 2s infinite ease-in-out;
      }

      &.is-rolling {
        cursor: wait;
        .dice-cube {
          animation: rollAnimation 0.8s ease-in-out infinite;
        }
      }
    }

    @keyframes diceReadyPulse {
      0%, 100% {
        filter: drop-shadow(0 0 8px rgba(250, 204, 21, 0.6));
      }
      50% {
        filter: drop-shadow(0 0 20px rgba(250, 204, 21, 0.95)) drop-shadow(0 0 6px rgba(234, 88, 12, 0.8));
      }
    }

    .dice-shadow {
      position: absolute;
      bottom: -10px;
      left: 8px;
      width: 50px;
      height: 12px;
      background: rgba(0, 0, 0, 0.5);
      border-radius: 50%;
      filter: blur(4px);
      transition: all 0.25s;
    }

    .dice-cube {
      width: 100%;
      height: 100%;
      position: relative;
      transform-style: preserve-3d;
      transition: transform 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275);

      &[data-face="1"] { transform: rotateX(0deg) rotateY(0deg); }
      &[data-face="6"] { transform: rotateX(180deg) rotateY(0deg); }
      &[data-face="3"] { transform: rotateX(0deg) rotateY(-90deg); }
      &[data-face="4"] { transform: rotateX(0deg) rotateY(90deg); }
      &[data-face="5"] { transform: rotateX(-90deg) rotateY(0deg); }
      &[data-face="2"] { transform: rotateX(90deg) rotateY(0deg); }
    }

    .face {
      position: absolute;
      width: 66px;
      height: 66px;
      background: linear-gradient(135deg, #ffffff 0%, #f8fafc 60%, #e2e8f0 100%);
      border: 2.5px solid #cbd5e1;
      border-radius: 14px;
      box-shadow: inset 0 0 10px rgba(0, 0, 0, 0.1), inset 0 2px 2px rgba(255, 255, 255, 0.8);
      display: flex;
      justify-content: space-around;
      align-items: center;
      padding: 7px;
      box-sizing: border-box;

      &.front  { transform: translateZ(33px); }
      &.back   { transform: rotateY(180deg) translateZ(33px); }
      &.right  { transform: rotateY(90deg) translateZ(33px); }
      &.left   { transform: rotateY(-90deg) translateZ(33px); }
      &.top    { transform: rotateX(90deg) translateZ(33px); }
      &.bottom { transform: rotateX(-90deg) translateZ(33px); }
    }

    .pip {
      width: 11px;
      height: 11px;
      background: #1e293b; /* Dark charcoal dots */
      border-radius: 50%;
      box-shadow: inset 0 2px 3px rgba(0, 0, 0, 0.5), 0 1px 1px rgba(255, 255, 255, 0.6);

      &.pip-center {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: #dc2626; /* Crimson center pip */
        width: 14px;
        height: 14px;
      }
      &.pip-top-left {
        position: absolute;
        top: 10px;
        left: 10px;
      }
      &.pip-bottom-right {
        position: absolute;
        bottom: 10px;
        right: 10px;
      }
    }

    .pip-column {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      height: 100%;
    }

    /* Small badge under the dice to invite rolling */
    .dice-tap-pill {
      position: absolute;
      bottom: -14px;
      background: linear-gradient(180deg, #f59e0b 0%, #d97706 100%);
      border: 1.5px solid #fef08a;
      border-radius: 12px;
      padding: 1px 8px;
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.45);
      pointer-events: none;
      animation: bounceHint 1.2s infinite ease-in-out;

      span {
        font-family: 'Cinzel', serif;
        font-size: 0.65rem;
        font-weight: 800;
        letter-spacing: 1px;
        color: #ffffff;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
      }
    }

    @keyframes bounceHint {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-3px); }
    }

    @keyframes rollAnimation {
      0%   { transform: rotateX(0deg) rotateY(0deg) rotateZ(0deg) translateY(0); }
      25%  { transform: rotateX(180deg) rotateY(90deg) rotateZ(45deg) translateY(-24px); }
      50%  { transform: rotateX(360deg) rotateY(180deg) rotateZ(90deg) translateY(-36px); }
      75%  { transform: rotateX(540deg) rotateY(270deg) rotateZ(180deg) translateY(-18px); }
      100% { transform: rotateX(720deg) rotateY(360deg) rotateZ(360deg) translateY(0); }
    }
    .rolled-indicator {
      position: absolute;
      top: -32px;
      background: linear-gradient(135deg, #f59e0b 0%, #ea580c 100%);
      border: 2px solid #fef08a;
      color: #ffffff;
      font-family: 'Cinzel', serif;
      font-size: 1.15rem;
      font-weight: 800;
      padding: 2px 14px;
      border-radius: 20px;
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.6);
      pointer-events: none;
      animation: popUpBadge 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }

    @keyframes popUpBadge {
      0% { transform: scale(0.5) translateY(12px); opacity: 0; }
      100% { transform: scale(1) translateY(0); opacity: 1; }
    }
  `]
})
export class DiceControlComponent {
  public displayedValue = computed<number>(() => {
    return this.engine.lastDiceRoll() || 1;
  });

  constructor(public engine: GameEngine) {}

  public onRoll(): void {
    if (this.engine.canRoll()) {
      this.engine.executeRoll();
    }
  }
}
