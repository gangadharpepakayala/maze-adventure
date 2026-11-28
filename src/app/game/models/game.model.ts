import { Player } from './player.model';
import { Tile } from './tile.model';

export type GameScreen = 'lobby' | 'player-selection' | 'playing' | 'victory';

export interface GameSettings {
  soundEnabled: boolean;
  musicVolume: number;
  fastMode: boolean;
  autoCamera: boolean;
}

export interface GameHistoryEntry {
  turn: number;
  playerId: number;
  playerName: string;
  playerColor: string;
  roll: number;
  fromStep: number;
  toStep: number;
  specialAction?: string;
  specialType?: string;
  timestamp: string;
}

export interface SpecialTileEvent {
  tile: Tile;
  player: Player;
  message: string;
  targetStep: number;
  deltaSteps: number;
  category: 'advantage' | 'setback' | 'skull';
}

export interface GameState {
  status: GameScreen;
  playerCount: number;
  players: Player[];
  activePlayerIndex: number;
  isRolling: boolean;
  isMoving: boolean;
  lastDiceRoll: number | null;
  turnNumber: number;
  winner: Player | null;
  activeSpecialEvent: SpecialTileEvent | null;
  history: GameHistoryEntry[];
  settings: GameSettings;
}
