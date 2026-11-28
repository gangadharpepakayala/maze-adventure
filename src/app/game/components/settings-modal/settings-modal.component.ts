import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GameEngine } from '../../engine/game-engine';
import { GameSettings } from '../../models/game.model';

import { SoundManager } from '../../audio/sound-manager';

@Component({
  selector: 'app-settings-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal-backdrop" (click)="close()">
      <div class="modal-card" (click)="$event.stopPropagation()">
        <header class="modal-header">
          <h2>🌿 Jungle Expedition Guide & Settings</h2>
          <button class="close-btn" (click)="close()">✕</button>
        </header>

        <div class="modal-body">
          <!-- Game Settings -->
          <section class="section">
            <h3>⚙️ Preferences</h3>
            <div class="setting-row">
              <label>
                <input type="checkbox" [(ngModel)]="localSettings.soundEnabled" (change)="applySettings()" />
                <span>Sound Effects (SFX & Synthesizer)</span>
              </label>
            </div>

            <div class="setting-row">
              <label>
                <input type="checkbox" [(ngModel)]="ambientAudioEnabled" (change)="toggleAmbience()" />
                <span>Ambient Jungle Nature Soundscape (Birds, Wind & River Stream)</span>
              </label>
            </div>

            <div class="setting-row">
              <label>
                <input type="checkbox" [(ngModel)]="localSettings.fastMode" (change)="applySettings()" />
                <span>Fast Movement Speed (Quick Hops)</span>
              </label>
            </div>

            <div class="setting-row">
              <label>
                <input type="checkbox" [(ngModel)]="localSettings.autoCamera" (change)="applySettings()" />
                <span>Auto Camera Tracking (Follow Active Pawn)</span>
              </label>
            </div>
          </section>

          <!-- Five Wilderness Regions -->
          <section class="section">
            <h3>🗺️ Five Wilderness Regions</h3>
            <div class="tiles-legend">
              <div class="legend-item advantage">
                <span class="icon">🌴</span>
                <div><strong>Steps 1–200:</strong> Tropical Forest — Dense canopy, palm groves & exotic orchids.</div>
              </div>
              <div class="legend-item advantage">
                <span class="icon">🌊</span>
                <div><strong>Steps 201–400:</strong> River Rapids — Cascading waterfalls, riverbanks & wooden bridges.</div>
              </div>
              <div class="legend-item advantage">
                <span class="icon">🏛️</span>
                <div><strong>Steps 401–600:</strong> Ancient Ruins — Overgrown temples, stone pillars & hidden caves.</div>
              </div>
              <div class="legend-item advantage">
                <span class="icon">⛰️</span>
                <div><strong>Steps 601–800:</strong> Mountain Forest — Rocky pathways, crags & rope bridges.</div>
              </div>
              <div class="legend-item advantage">
                <span class="icon">👑</span>
                <div><strong>Steps 801–1000:</strong> Sun Temple Sanctuary — Golden road & majestic Step 1000 finish!</div>
              </div>
            </div>
          </section>

          <!-- Rules & Special Tiles Reference -->
          <section class="section">
            <h3>📜 Special Tiles Reference</h3>
            <div class="tiles-legend">
              <div class="legend-item advantage">
                <span class="icon">🚲</span>
                <div>
                  <strong>Bicycle:</strong> Moves player forward +12 to +20 steps!
                </div>
              </div>
              <div class="legend-item advantage">
                <span class="icon">✈️</span>
                <div>
                  <strong>Aeroplane:</strong> Long-distance flight +45 to +75 steps!
                </div>
              </div>
              <div class="legend-item advantage">
                <span class="icon">🐎</span>
                <div>
                  <strong>Horse:</strong> Gallop forward +22 to +35 steps!
                </div>
              </div>
              <div class="legend-item advantage">
                <span class="icon">🌀</span>
                <div>
                  <strong>Teleportation:</strong> Mystic warp forward +30 to +50 steps!
                </div>
              </div>
              <div class="legend-item advantage">
                <span class="icon">🚴</span>
                <div>
                  <strong>Cycle:</strong> Quick trail sprint forward +6 to +12 steps!
                </div>
              </div>
              <div class="legend-item setback">
                <span class="icon">🪤</span>
                <div>
                  <strong>Hidden Trap:</strong> Snaps shut, stumble back -10 to -20 steps!
                </div>
              </div>
              <div class="legend-item setback">
                <span class="icon">🏜️</span>
                <div>
                  <strong>Quicksand:</strong> Slump into mud, slide back -15 to -28 steps!
                </div>
              </div>
              <div class="legend-item setback">
                <span class="icon">🌉</span>
                <div>
                  <strong>Broken Bridge:</strong> Gorge collapse, drop back -18 to -35 steps!
                </div>
              </div>
              <div class="legend-item setback">
                <span class="icon">🐍</span>
                <div>
                  <strong>Giant Viper:</strong> Snake strike, flee back -8 to -18 steps!
                </div>
              </div>
              <div class="legend-item skull">
                <span class="icon">💀</span>
                <div>
                  <strong>Ancient Danger Skull:</strong> Exactly ONE on the entire board! Banishes player all the way back to <em>Step 1</em>!
                </div>
              </div>
            </div>
          </section>

          <!-- Victory Condition -->
          <section class="section rules">
            <h3>🏆 Rules & Victory</h3>
            <ul>
              <li>The board contains <strong>exactly 1000 numbered tiles</strong> in a serpentine jungle path.</li>
              <li>First player to land on <strong>Step 1000</strong> wins!</li>
              <li><strong>Exact Dice Roll Required:</strong> If your roll exceeds the remaining steps to 1000, your pawn stays in place until your next turn.</li>
              <li>Multiple pawns on the same tile are automatically arranged neatly so all tokens remain clearly visible.</li>
            </ul>
          </section>
        </div>

        <footer class="modal-footer">
          <button class="action-btn" (click)="close()">Done</button>
        </footer>
      </div>
    </div>
  `,
  styles: [`
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(8, 28, 12, 0.78);
      backdrop-filter: blur(6px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      animation: fadeIn 0.2s ease-out;
    }

    .modal-card {
      background: #14351b;
      border: 2px solid #4ade80;
      box-shadow: 0 20px 45px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.15);
      border-radius: 18px;
      width: 90%;
      max-width: 620px;
      max-height: 85vh;
      display: flex;
      flex-direction: column;
      color: #e2f4dd;
      overflow: hidden;
    }

    .modal-header {
      padding: 16px 22px;
      background: rgba(0, 0, 0, 0.25);
      border-bottom: 1px solid rgba(74, 222, 128, 0.3);
      display: flex;
      justify-content: space-between;
      align-items: center;

      h2 {
        font-family: 'Cinzel', serif;
        font-size: 1.25rem;
        color: #facc15;
        margin: 0;
      }

      .close-btn {
        background: transparent;
        border: none;
        color: #94a3b8;
        font-size: 1.3rem;
        cursor: pointer;
        padding: 4px 8px;
        border-radius: 6px;
        transition: 0.2s;
        &:hover { color: #fff; background: rgba(255, 255, 255, 0.1); }
      }
    }

    .modal-body {
      padding: 18px 24px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    .section {
      background: rgba(0, 0, 0, 0.2);
      border-radius: 12px;
      padding: 14px 16px;
      border: 1px solid rgba(74, 222, 128, 0.15);

      h3 {
        margin: 0 0 10px 0;
        font-size: 1rem;
        color: #86efac;
      }
    }

    .setting-row {
      margin: 8px 0;
      label {
        display: flex;
        align-items: center;
        gap: 10px;
        cursor: pointer;
        font-size: 0.95rem;

        input[type="checkbox"] {
          width: 18px;
          height: 18px;
          accent-color: #22c55e;
          cursor: pointer;
        }
      }
    }

    .tiles-legend {
      display: grid;
      grid-template-columns: 1fr;
      gap: 8px;
    }

    .legend-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 6px 10px;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.04);
      font-size: 0.88rem;

      .icon {
        font-size: 1.3rem;
        width: 32px;
        text-align: center;
      }

      &.advantage { border-left: 3px solid #34d399; }
      &.setback { border-left: 3px solid #f87171; }
      &.skull { border-left: 3px solid #ef4444; background: rgba(239, 68, 68, 0.12); }
    }

    .rules ul {
      margin: 0;
      padding-left: 18px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 0.88rem;
      color: #cbd5e1;
    }

    .modal-footer {
      padding: 12px 22px;
      background: rgba(0, 0, 0, 0.25);
      border-top: 1px solid rgba(74, 222, 128, 0.3);
      display: flex;
      justify-content: flex-end;

      .action-btn {
        background: linear-gradient(135deg, #22c55e, #15803d);
        border: 1px solid #86efac;
        color: #fff;
        padding: 8px 24px;
        font-size: 0.95rem;
        font-weight: bold;
        border-radius: 8px;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        transition: 0.2s;
        &:hover { transform: translateY(-1px); box-shadow: 0 6px 16px rgba(34, 197, 94, 0.4); }
      }
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: scale(0.96); }
      to { opacity: 1; transform: scale(1); }
    }
  `]
})
export class SettingsModalComponent {
  @Output() closeEvent = new EventEmitter<void>();

  public localSettings: GameSettings;
  public ambientAudioEnabled: boolean = false;

  constructor(private engine: GameEngine, private soundManager: SoundManager) {
    this.localSettings = { ...this.engine.settings() };
    this.ambientAudioEnabled = this.soundManager.isAmbienceActive;
  }

  public toggleAmbience(): void {
    if (this.ambientAudioEnabled) {
      this.soundManager.startAmbience();
    } else {
      this.soundManager.stopAmbience();
    }
  }

  public applySettings(): void {
    this.engine.saveSettings(this.localSettings);
  }

  public close(): void {
    this.applySettings();
    this.closeEvent.emit();
  }
}
