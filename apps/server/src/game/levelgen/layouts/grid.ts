import { SCREEN_HEIGHT, SCREEN_WIDTH } from "../../consts";
import Actor from "../../../schema/Actor";


export default (actors: Actor[], columns: number, padding: number = 32): Actor[] => {
    const rows = Math.ceil(actors.length / columns);

    const offsetX = (SCREEN_WIDTH / 2) - (columns * padding / 2) + (padding / 2);
    const offsetY = (SCREEN_HEIGHT / 2) - (rows * padding / 2) + (padding / 2);

    let index = 0;

    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < columns; col++) {
            if (index >= actors.length) { break; }

            actors[index].x = offsetX + col * padding;
            actors[index].y = offsetY + row * padding;

            index ++;
        }
    }

    return actors;
}
