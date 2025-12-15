import Actor from "../../../schema/Actor";
import { getRandomInt } from "../helpers";
import gridGen from "./grid";


const SCATTER_RANGE = 5;     // offset in pixels
const SCATTER_PADDING = 20;  // padding in pixels
const LAYER_RANGE = 5;

export default (actors: Actor[], columns: number): Actor[] => {
    gridGen(actors, columns, SCATTER_PADDING);

    for (const actor of actors) {
        actor.x += getRandomInt(-SCATTER_RANGE, SCATTER_RANGE);
        actor.y += getRandomInt(-SCATTER_RANGE, SCATTER_RANGE);
        actor.layer = getRandomInt(0, LAYER_RANGE);
    }

    return actors;
}
