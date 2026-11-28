export type SpecialTileType =
  | 'normal'
  | 'bicycle'
  | 'aeroplane'
  | 'horse'
  | 'teleportation'
  | 'cycle'
  | 'trap'
  | 'quicksand'
  | 'broken-bridge'
  | 'jungle-obstacle'
  | 'danger-skull';

export type TileCategory = 'normal' | 'advantage' | 'setback' | 'skull' | 'start' | 'finish';

export interface Tile {
  step: number;               // 1 to 1000
  gridX: number;              // 0 to COLS - 1
  gridY: number;              // 0 to ROWS - 1
  worldX: number;             // Center x in world pixels
  worldY: number;             // Center y in world pixels
  rotation?: number;          // Road tangent angle in radians
  type: SpecialTileType;
  category: TileCategory;
  isSpecial: boolean;
  isStart: boolean;
  isFinish: boolean;
  targetStep: number;         // Predefined destination step (if special)
  deltaSteps: number;         // Step offset (e.g. +20, -15, or -step for skull)
  title: string;
  description: string;
  icon: string;
  badgeColor: string;
  accentColor: string;
}

export interface SpecialTileConfig {
  type: SpecialTileType;
  category: TileCategory;
  title: string;
  minOffset: number;
  maxOffset: number;
  icon: string;
  badgeColor: string;
  accentColor: string;
  descriptionTemplate: string;
}

export const SPECIAL_TILE_CONFIGS: Record<SpecialTileType, SpecialTileConfig> = {
  'normal': {
    type: 'normal',
    category: 'normal',
    title: 'Pathway',
    minOffset: 0,
    maxOffset: 0,
    icon: '',
    badgeColor: '#e2f4dd',
    accentColor: '#4ade80',
    descriptionTemplate: 'Step {step}'
  },
  'bicycle': {
    type: 'bicycle',
    category: 'advantage',
    title: 'Jungle Bicycle',
    minOffset: 12,
    maxOffset: 20,
    icon: '🚲',
    badgeColor: '#10b981',
    accentColor: '#34d399',
    descriptionTemplate: 'Bicycle Boost! Pedaled forward {offset} steps!'
  },
  'aeroplane': {
    type: 'aeroplane',
    category: 'advantage',
    title: 'Canopy Plane',
    minOffset: 45,
    maxOffset: 75,
    icon: '✈️',
    badgeColor: '#0ea5e9',
    accentColor: '#38bdf8',
    descriptionTemplate: 'Jungle Flight! Soared forward {offset} steps!'
  },
  'horse': {
    type: 'horse',
    category: 'advantage',
    title: 'Wild Stallion',
    minOffset: 22,
    maxOffset: 35,
    icon: '🐎',
    badgeColor: '#f59e0b',
    accentColor: '#fbbf24',
    descriptionTemplate: 'Stallion Gallop! Dashed forward {offset} steps!'
  },
  'teleportation': {
    type: 'teleportation',
    category: 'advantage',
    title: 'Ancient Portal',
    minOffset: 30,
    maxOffset: 50,
    icon: '🌀',
    badgeColor: '#8b5cf6',
    accentColor: '#a78bfa',
    descriptionTemplate: 'Mystic Teleport! Warped forward {offset} steps!'
  },
  'cycle': {
    type: 'cycle',
    category: 'advantage',
    title: 'Trail Cycle',
    minOffset: 6,
    maxOffset: 12,
    icon: '🚴',
    badgeColor: '#14b8a6',
    accentColor: '#2dd4bf',
    descriptionTemplate: 'Cycle Sprint! Spun ahead {offset} steps!'
  },
  'trap': {
    type: 'trap',
    category: 'setback',
    title: 'Hidden Spike Trap',
    minOffset: -10,
    maxOffset: -20,
    icon: '🪤',
    badgeColor: '#ef4444',
    accentColor: '#f87171',
    descriptionTemplate: 'Spike Trap Snapped! Knocked back {offset} steps!'
  },
  'quicksand': {
    type: 'quicksand',
    category: 'setback',
    title: 'Quicksand Bog',
    minOffset: -15,
    maxOffset: -28,
    icon: '🏜️',
    badgeColor: '#d97706',
    accentColor: '#f59e0b',
    descriptionTemplate: 'Sinking Quicksand! Slid back {offset} steps!'
  },
  'broken-bridge': {
    type: 'broken-bridge',
    category: 'setback',
    title: 'Broken Rope Bridge',
    minOffset: -18,
    maxOffset: -35,
    icon: '🌉',
    badgeColor: '#b45309',
    accentColor: '#d97706',
    descriptionTemplate: 'Bridge Collapsed! Fallen back {offset} steps!'
  },
  'jungle-obstacle': {
    type: 'jungle-obstacle',
    category: 'setback',
    title: 'Giant Jungle Viper',
    minOffset: -8,
    maxOffset: -18,
    icon: '🐍',
    badgeColor: '#dc2626',
    accentColor: '#ef4444',
    descriptionTemplate: 'Viper Strike! Scurried backward {offset} steps!'
  },
  'danger-skull': {
    type: 'danger-skull',
    category: 'skull',
    title: 'Ancient Curse Skull',
    minOffset: 0,
    maxOffset: 0,
    icon: '💀',
    badgeColor: '#7f1d1d',
    accentColor: '#b91c1c',
    descriptionTemplate: 'CURSE OF THE ANCIENT SKULL! Sent all the way back to Step 1!'
  }
};
