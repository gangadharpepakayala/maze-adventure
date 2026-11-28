import { Player } from '../models/player.model';

export class TurnManager {
  public static getNextPlayerIndex(currentIndex: number, players: Player[]): number {
    if (players.length === 0) return 0;
    let nextIndex = (currentIndex + 1) % players.length;

    // Skip players who have already won if applicable
    let attempts = 0;
    while (players[nextIndex].hasWon && attempts < players.length) {
      nextIndex = (nextIndex + 1) % players.length;
      attempts++;
    }

    return nextIndex;
  }
}
