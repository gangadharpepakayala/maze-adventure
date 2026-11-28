export type PlayerColorKey = 'green' | 'blue' | 'orange' | 'purple';

export interface PlayerStats {
  totalRolls: number;
  advantageCount: number;
  setbackCount: number;
  skullHits: number;
  tilesTraversed: number;
  highestRoll: number;
}

export interface Player {
  id: number;
  name: string;
  colorKey: PlayerColorKey;
  colorHex: string;
  accentHex: string;
  ringHex: string;
  currentStep: number;
  previousStep: number;
  isActive: boolean;
  hasWon: boolean;
  stats: PlayerStats;
}

export const PLAYER_PRESETS: Record<PlayerColorKey, { name: string; colorHex: string; accentHex: string; ringHex: string }> = {
  green: {
    name: 'Explorer Jade',
    colorHex: '#10b981',
    accentHex: '#059669',
    ringHex: '#34d399'
  },
  blue: {
    name: 'Captain Azure',
    colorHex: '#3b82f6',
    accentHex: '#1d4ed8',
    ringHex: '#60a5fa'
  },
  orange: {
    name: 'Ranger Amber',
    colorHex: '#f97316',
    accentHex: '#c2410c',
    ringHex: '#fb923c'
  },
  purple: {
    name: 'Mystic Violet',
    colorHex: '#a855f7',
    accentHex: '#7e22ce',
    ringHex: '#c084fc'
  }
};
