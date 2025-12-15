import { logger } from "@colyseus/core";
import { ArraySchema, MapSchema } from "@colyseus/schema";
import { ActorType, LevelGenOptions, LevelLayout } from "./options";
import { makeActorsFromTypes, pickRandom } from "./helpers";

import Level from "../../schema/Level";

import gridGen from "./layouts/grid";
import elevatorGen from "./layouts/elevator";
import cutoffGen from "./layouts/cutoff";
import scatterGen from "./layouts/scatter";
import movingGen from "./layouts/moving";
import { punchHolesInCrowd } from "./difficulty";
import Wave from "../../schema/Wave";


export function generateLevel(levelNo: number, options: LevelGenOptions): Level {
    logger.debug(`Generating Level ${options}`);

    const types: ActorType[] = options.types ?? [
        ActorType.MARIO,
        ActorType.LUIGI,
        ActorType.WARIO,
        ActorType.YOSHI
    ];

    const areActorsUnique = options.areActorsUnique ?? false;

    if (areActorsUnique && options.count > types.length) {
        logger.warn([
            `Level Gen 'areActorsUnique' is true, but 'count' (${options.count})`,
            `exceeds the number of available types (${types.length}).`,
            "\nLevel generation will continue, but might not produce expected results."
        ].join(" "));
    }

    const count = areActorsUnique
        ? Math.min(options.count, types.length)
        : options.count;

    const wantedType = options.forceWantedType ?? pickRandom(types);
    const unwantedTypes = types.filter(type => type !== wantedType);

    let actorTypes: ActorType[] = [
        wantedType,
        ...(
            areActorsUnique
                ? unwantedTypes.slice(0, count - 1)
                : Array.from({ length: count - 1 }, () => pickRandom(unwantedTypes))
        )
    ];

    const actors = makeActorsFromTypes(actorTypes);

    const waveMap = new MapSchema<Wave>();

    switch (options.layout) {
        case LevelLayout.GRID:
            gridGen(actors, options.columns!);
            break;

        case LevelLayout.ELEVATOR:
            elevatorGen(actors, options.columns!);
            break;

        case LevelLayout.CUTOFF:
            cutoffGen(actors);
            break;

        case LevelLayout.SCATTER:
            scatterGen(actors, options.columns!);
            break;

        case LevelLayout.MOVING:
            movingGen(actors, options.columns!, options.bouncing, options.waving, waveMap, wantedType);
            break;

        default:
            throw new Error(`Unknown layout '${options.layout}'`);
    }

    // I know for sure that the wanted actor exists, because I hard coded
    // its ID into the array of actors to be generated. This is safe. 
    const wantedActor = actors.find(actor => actor.type === wantedType);
    wantedActor.layer = levelNo < 4 ? 5 : 0;

    if (options.layout === LevelLayout.SCATTER || options.layout === LevelLayout.MOVING) {
        punchHolesInCrowd(levelNo, actors, wantedActor.type as ActorType);
    }

    const level = new Level();
    level.layout = options.layout;
    level.wantedId = wantedActor.id;
    level.wantedType = wantedType;
    level.actors = new ArraySchema(...actors);
    level.bouncing = options.bouncing ?? false;
    level.waveMap = waveMap;
    level.complete = false;

    logger.debug(`Made Level ${options.layout} ${wantedType} ${actors.length} ${options.bouncing} ${JSON.stringify(waveMap)}`);

    return level;
}
