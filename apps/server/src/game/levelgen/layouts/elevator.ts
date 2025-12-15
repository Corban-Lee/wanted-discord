import Actor from "../../../schema/Actor";
import gridGen from "./grid";


/* Defined column indexes where the actor will move upwards instead of downwards. */
const UPWARDS_COLUMNS = new Set([0, 5, 6]);
const SPEED = 1.5


export default (actors: Actor[], columns: number): Actor[] => {
    gridGen(actors, columns);

    actors.forEach((actor, index) => {
        const column = index % columns;
        actor.vy = UPWARDS_COLUMNS.has(column) ? -SPEED : SPEED;
    });

    return actors;
}