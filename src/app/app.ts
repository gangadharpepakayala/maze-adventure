import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameEngine } from './game/engine/game-engine';
import { LobbyComponent } from './game/components/lobby/lobby.component';
import { PlayerSelectionComponent } from './game/components/player-selection/player-selection.component';
import { GameBoardComponent } from './game/components/game-board/game-board.component';
import { VictoryScreenComponent } from './game/components/victory-screen/victory-screen.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    LobbyComponent,
    PlayerSelectionComponent,
    GameBoardComponent,
    VictoryScreenComponent
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  constructor(public engine: GameEngine) {}
}
