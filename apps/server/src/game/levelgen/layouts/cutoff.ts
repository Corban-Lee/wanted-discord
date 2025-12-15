import Actor from "../../../schema/Actor";
import gridGen from "./grid";


export const CUTOFF_COLUMNS = 8;  // cutoff level has a fixed number of columns

export default (actors: Actor[]): Actor[] => {
    if (actors.length > CUTOFF_COLUMNS) {
        throw new Error(`Cannot generate cutoff level with ${actors.length} actors, exceeds limit of 8`);
    }

    gridGen(actors, CUTOFF_COLUMNS);

    for (const actor of actors) {
        actor.y = -4;
    }

    return actors;
}
