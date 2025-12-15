// import { RightChoiceState } from "../states/rightchoice";
// import { WrongChoiceState } from "../states/wrongchoice";
import TimeoutState from "../states/Timeout";
import DrumrollState from "../states/Drumroll";
import PlayingState from "../states/Playing";
import MenuState from "../states/Menu";
import { WantedGame } from "../main";


export abstract class GameState {
    static id: string;

    abstract enter(): void;
    abstract exit(): void;
    abstract update(): void;
}

export type GameStateConstructor = {
  new (game: WantedGame): GameState;
  id: string;
};

export {
    DrumrollState,
    PlayingState,
    // RightChoiceState,
    // WrongChoiceState,
    TimeoutState,
    MenuState,
};

export const stateRegistry: (new (game: WantedGame) => GameState)[] = [
    DrumrollState,
    PlayingState,
    // RightChoiceState,
    // WrongChoiceState,
    TimeoutState,
    MenuState,
];