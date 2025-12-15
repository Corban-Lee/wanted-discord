import { logger } from "@colyseus/core";
import Actor from "../../schema/Actor";
import { ActorType } from "./options";


/** The maximum number of actors that can be removed from a level. */
const MAX_HOLES = 70;


/** The first level when difficulty scaling applies. */
const DIFFICULTY_START_LEVEL = 10;


/** Don't remove holes on these level numbers */
const SKIP_LEVELS = [0, 1, 2, 5, 9];


/**
 * Get a scaling factor for difficulty based on the current level.
 * 
 * @param level - the level number.
 * @returns a scale factor, as `number`.
 */
const scaleFactor = (level: number): number => {
    return Math.max(0.01, Math.pow(0.9, level));
}


/**
 * Decreases the difficulty by removing excess actors from the level.
 * Less actors are removed on higher levels to simulate progressive
 * difficulty.
 * 
 * @param level - the level number.
 * @param actors - the actors in the level.
 * @param wantedType - the type of the wanted actor.
 * @returns the amount of actors removed, as `number`.
 */
export const punchHolesInCrowd = (level: number, actors: Actor[], wantedType: ActorType): number => {
    if (SKIP_LEVELS.includes(level)) {
        logger.debug(`skipping hole punches for explicitly excluded level ${level}`);
        return 0;
    }

    const scale = level < DIFFICULTY_START_LEVEL ? 1 : scaleFactor(level);

    const holesToPunch = Math.min(
        MAX_HOLES,
        Math.max(1, Math.floor(actors.length * scale))
    );

    logger.debug(`punching ${holesToPunch} holes with difficulty scale: ${scale}`);

    let punchedHoles = 0;

    while (punchedHoles < holesToPunch) {
        const index = Math.floor(Math.random() * actors.length);
        const randomActor = actors[index];

        if (randomActor.type === wantedType) {
            continue;
        }

        actors.splice(index, 1);
        punchedHoles ++;
    }


    return punchedHoles;
}
