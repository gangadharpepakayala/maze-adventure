import { Injectable, signal, computed } from '@angular/core';
import { Player, PlayerColorKey, PLAYER_PRESETS } from '../models/player.model';
import { Tile } from '../models/tile.model';
import { GameScreen, GameSettings, GameState, SpecialTileEvent, GameHistoryEntry } from '../models/game.model';
import { BoardGenerator } from './board-generator';
import { DiceEngine } from './dice-engine';
import { TileActionEngine } from './tile-action-engine';
import { TurnManager } from './turn-manager';
import { SoundManager } from '../audio/sound-manager';

const STORAGE_KEY_SAVE = 'maze_1k_adventure_save';
const STORAGE_KEY_SETTINGS = 'maze_1k_adventure_settings';

@Injectable({
  providedIn: 'root'
})
export class GameEngine {
  private readonly boardGen = new BoardGenerator();

  // Signals for reactive Angular 20 components
  public readonly screen = signal<GameScreen>('lobby');
  public readonly playerCount = signal<number>(2);
  public readonly players = signal<Player[]>([]);
  public readonly activePlayerIndex = signal<number>(0);
  public readonly isRolling = signal<boolean>(false);
  public readonly isMoving = signal<boolean>(false);
  public readonly lastDiceRoll = signal<number | null>(null);
  public readonly consecutiveSixes = signal<number>(0);
  public readonly turnNumber = signal<number>(1);
  public readonly winner = signal<Player | null>(null);
  public readonly activeSpecialEvent = signal<SpecialTileEvent | null>(null);
  public readonly statusMessage = signal<string>('Welcome to Road to 1000 – The Jungle Adventure!');
  public readonly history = signal<GameHistoryEntry[]>([]);
  public readonly settings = signal<GameSettings>({
    soundEnabled: true,
    musicVolume: 0.7,
    fastMode: false,
    autoCamera: true
  });

  // Special tile custom animation handler registered by Board component
  public specialTileAnimationHandler: ((player: Player, startTile: Tile, targetTile: Tile, type: any) => Promise<void>) | null = null;

  // Board tiles reference
  public readonly boardTiles = signal<Tile[]>([]);
  public readonly skullTileStep = signal<number>(888);

  // Computed signals
  public readonly activePlayer = computed<Player | null>(() => {
    const list = this.players();
    const idx = this.activePlayerIndex();
    return list[idx] || null;
  });

  public readonly canRoll = computed<boolean>(() => {
    return this.screen() === 'playing' && !this.isRolling() && !this.isMoving() && this.winner() === null;
  });

  constructor(private soundManager: SoundManager) {
    this.initBoard();
    this.loadSettings();
  }

  private initBoard(): void {
    const { tiles, skullTileStep } = this.boardGen.generateBoard();
    this.boardTiles.set(tiles);
    this.skullTileStep.set(skullTileStep);
  }

  private loadSettings(): void {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SETTINGS);
      if (saved) {
        const parsed = JSON.parse(saved);
        this.settings.set(parsed);
        this.soundManager.setMuted(!parsed.soundEnabled);
        this.soundManager.setVolume(parsed.musicVolume ?? 0.7);
      }
    } catch {
      // LocalStorage fallback
    }
  }

  public saveSettings(newSettings: GameSettings): void {
    this.settings.set(newSettings);
    this.soundManager.setMuted(!newSettings.soundEnabled);
    this.soundManager.setVolume(newSettings.musicVolume);
    try {
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(newSettings));
    } catch {
      // ignore
    }
  }

  // Navigation: Go to Player Selection
  public goToPlayerSelection(): void {
    this.soundManager.playButtonClick();
    this.screen.set('player-selection');
  }

  // Navigation: Back to Lobby
  public goToLobby(): void {
    this.soundManager.playButtonClick();
    this.screen.set('lobby');
  }

  // Setup Players and Start Game
  public startGame(count: number, customNames?: string[]): void {
    this.soundManager.playButtonClick();
    this.playerCount.set(count);

    // Regenerate randomized board for every new game (randomized boosts, setbacks, skull)
    this.initBoard();

    const colors: PlayerColorKey[] = ['green', 'blue', 'orange', 'purple'];
    const newPlayers: Player[] = [];

    for (let i = 0; i < count; i++) {
      const colorKey = colors[i];
      const preset = PLAYER_PRESETS[colorKey];
      const name = customNames && customNames[i]?.trim() ? customNames[i].trim() : `Player ${i + 1}`;

      newPlayers.push({
        id: i + 1,
        name,
        colorKey,
        colorHex: preset.colorHex,
        accentHex: preset.accentHex,
        ringHex: preset.ringHex,
        currentStep: 1,
        previousStep: 1,
        isActive: i === 0,
        hasWon: false,
        stats: {
          totalRolls: 0,
          advantageCount: 0,
          setbackCount: 0,
          skullHits: 0,
          tilesTraversed: 0,
          highestRoll: 0
        }
      });
    }

    this.players.set(newPlayers);
    this.activePlayerIndex.set(0);
    this.isRolling.set(false);
    this.isMoving.set(false);
    this.lastDiceRoll.set(null);
    this.consecutiveSixes.set(0);
    this.turnNumber.set(1);
    this.winner.set(null);
    this.activeSpecialEvent.set(null);
    this.history.set([]);
    this.statusMessage.set(`${newPlayers[0].name}'s Turn - Roll the Dice!`);

    this.screen.set('playing');
    this.saveGame();
  }

  // Roll Dice Action
  public async executeRoll(): Promise<void> {
    if (!this.canRoll()) return;

    const player = this.activePlayer();
    if (!player) return;

    this.isRolling.set(true);
    this.soundManager.playDiceRoll();

    // Dice rolling duration
    await new Promise(resolve => setTimeout(resolve, 800));

    const roll = DiceEngine.rollDice();
    this.lastDiceRoll.set(roll);
    this.isRolling.set(false);

    if (roll === 6) {
      this.consecutiveSixes.set(this.consecutiveSixes() + 1);
    } else {
      this.consecutiveSixes.set(0);
    }

    // Update player stats
    player.stats.totalRolls++;
    if (roll > player.stats.highestRoll) {
      player.stats.highestRoll = roll;
    }

    // Check reachability
    const check = DiceEngine.canReachTarget(player.currentStep, roll, 1000);

    if (check.overshot) {
      this.statusMessage.set(
        `${player.name} rolled a ${roll}! Needs exact ${check.stepsRemaining} to reach 1000. Stays at step ${player.currentStep}.`
      );
      this.soundManager.playSetback();
      await new Promise(resolve => setTimeout(resolve, 1400));
      this.finishTurn(roll);
      return;
    }

    // Pawn movement step-by-step
    await this.movePawnSteps(player, roll);
  }

  // Animate pawn movement tile-by-tile
  private async movePawnSteps(player: Player, steps: number): Promise<void> {
    this.isMoving.set(true);
    const startStep = player.currentStep;
    const endStep = startStep + steps;
    const isFast = this.settings().fastMode;
    const stepDelay = isFast ? 120 : 250;

    for (let s = startStep + 1; s <= endStep; s++) {
      player.currentStep = s;
      player.stats.tilesTraversed++;
      this.players.set([...this.players()]);
      this.soundManager.playPawnStep();
      await new Promise(resolve => setTimeout(resolve, stepDelay));
    }

    this.isMoving.set(false);

    // Record turn history entry
    const historyEntry: GameHistoryEntry = {
      turn: this.turnNumber(),
      playerId: player.id,
      playerName: player.name,
      playerColor: player.colorHex,
      roll: steps,
      fromStep: startStep,
      toStep: player.currentStep,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    // Check Winning condition
    if (player.currentStep === 1000) {
      player.hasWon = true;
      this.winner.set(player);
      this.statusMessage.set(`🏆 VICTORY! ${player.name} has conquered the Road to 1000!`);
      this.soundManager.playVictory();
      this.history.set([historyEntry, ...this.history()]);
      this.screen.set('victory');
      this.clearSavedGame();
      return;
    }

    // Check Landed Tile for Special Tile Events
    const landedTile = this.boardTiles()[player.currentStep - 1];
    const specialEvent = TileActionEngine.evaluateTile(landedTile, player);

    if (specialEvent) {
      this.activeSpecialEvent.set(specialEvent);
      this.statusMessage.set(specialEvent.message);

      if (specialEvent.category === 'advantage') {
        player.stats.advantageCount++;
      } else if (specialEvent.category === 'skull') {
        player.stats.skullHits++;
        player.stats.setbackCount++;
      } else {
        player.stats.setbackCount++;
      }

      historyEntry.specialAction = specialEvent.message;
      historyEntry.specialType = specialEvent.tile.type;

      // Give player a brief moment to see activation badge
      await new Promise(resolve => setTimeout(resolve, isFast ? 500 : 900));

      const startTile = landedTile;
      const targetTile = this.boardTiles()[specialEvent.targetStep - 1];

      // Execute unique visual animation, sounds, and custom movement style
      if (this.specialTileAnimationHandler && targetTile) {
        this.isMoving.set(true);
        await this.specialTileAnimationHandler(player, startTile, targetTile, specialEvent.tile.type);
        this.isMoving.set(false);
      } else {
        await this.teleportPawn(player, specialEvent.targetStep);
      }

      // Update player position to destination
      player.currentStep = specialEvent.targetStep;
      this.players.set([...this.players()]);

      // Brief arrival pause before turn passes
      await new Promise(resolve => setTimeout(resolve, isFast ? 400 : 700));
      this.activeSpecialEvent.set(null);
    }

    this.history.set([historyEntry, ...this.history()]);
    this.finishTurn(steps);
  }

  // Teleport/jump pawn to destination
  private async teleportPawn(player: Player, targetStep: number): Promise<void> {
    this.isMoving.set(true);
    const start = player.currentStep;
    const diff = targetStep - start;
    const isFast = this.settings().fastMode;

    // For large leaps, hop in batches or smooth interpolation
    const hops = Math.min(Math.abs(diff), 8);
    for (let i = 1; i <= hops; i++) {
      const stepVal = Math.round(start + (diff * (i / hops)));
      player.currentStep = Math.max(1, Math.min(1000, stepVal));
      this.players.set([...this.players()]);
      this.soundManager.playPawnStep();
      await new Promise(resolve => setTimeout(resolve, isFast ? 60 : 100));
    }

    player.currentStep = targetStep;
    this.players.set([...this.players()]);
    this.isMoving.set(false);
  }

  // Finish current player turn: grant bonus roll on 6 (up to 2 consecutive 6s; stop on 3rd 6)
  private finishTurn(lastRoll?: number): void {
    const playerList = this.players();
    const currentIdx = this.activePlayerIndex();
    const currentPlayer = playerList[currentIdx];

    if (lastRoll === 6 && currentPlayer && !currentPlayer.hasWon) {
      const sixCount = this.consecutiveSixes();
      if (sixCount < 3) {
        // Extra chance! Keep same player active
        currentPlayer.previousStep = currentPlayer.currentStep;
        this.players.set([...playerList]);
        this.turnNumber.set(this.turnNumber() + 1);

        this.statusMessage.set(
          sixCount === 1
            ? `🎲 ${currentPlayer.name} rolled a 6! Extra chance — Roll again!`
            : `🔥 ${currentPlayer.name} rolled another 6! Final bonus roll!`
        );
        this.saveGame();
        return;
      }

      // 3 consecutive 6s: stop and pass turn without extra chance
      this.consecutiveSixes.set(0);
    } else {
      this.consecutiveSixes.set(0);
    }

    const nextIdx = TurnManager.getNextPlayerIndex(currentIdx, playerList);

    playerList.forEach((p, idx) => {
      p.isActive = idx === nextIdx;
      p.previousStep = p.currentStep;
    });

    this.activePlayerIndex.set(nextIdx);
    this.players.set([...playerList]);
    this.turnNumber.set(this.turnNumber() + 1);

    const nextPlayer = playerList[nextIdx];
    this.statusMessage.set(
      lastRoll === 6
        ? `🛑 Three 6s in a row! No extra roll — ${nextPlayer.name}'s Turn!`
        : `${nextPlayer.name}'s Turn - Roll the Dice!`
    );
    this.saveGame();
  }

  // LocalStorage Persistence
  private saveGame(): void {
    try {
      const stateToSave = {
        playerCount: this.playerCount(),
        players: this.players(),
        activePlayerIndex: this.activePlayerIndex(),
        turnNumber: this.turnNumber(),
        history: this.history().slice(0, 50)
      };
      localStorage.setItem(STORAGE_KEY_SAVE, JSON.stringify(stateToSave));
    } catch {
      // ignore
    }
  }

  public hasSavedGame(): boolean {
    return !!localStorage.getItem(STORAGE_KEY_SAVE);
  }

  public resumeGame(): boolean {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SAVE);
      if (!raw) return false;
      const data = JSON.parse(raw);
      if (data.players && data.players.length > 0) {
        this.playerCount.set(data.playerCount || data.players.length);
        this.players.set(data.players);
        this.activePlayerIndex.set(data.activePlayerIndex || 0);
        this.turnNumber.set(data.turnNumber || 1);
        this.history.set(data.history || []);
        this.winner.set(null);
        this.activeSpecialEvent.set(null);
        const p = data.players[data.activePlayerIndex || 0];
        this.statusMessage.set(`${p?.name || 'Player'}'s Turn - Resumed Game!`);
        this.screen.set('playing');
        return true;
      }
    } catch {
      // ignore
    }
    return false;
  }

  public clearSavedGame(): void {
    try {
      localStorage.removeItem(STORAGE_KEY_SAVE);
    } catch {
      // ignore
    }
  }

  public restartGame(): void {
    this.soundManager.playButtonClick();
    this.startGame(this.playerCount(), this.players().map(p => p.name));
  }
}
