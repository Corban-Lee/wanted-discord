import { logger } from "@colyseus/core";
import { MapSchema } from "@colyseus/schema";
import Actor from "../../../schema/Actor";
import { ActorType } from "../options";
import scatterGen from "./scatter";
import Wave from "../../../schema/Wave";


const RANDOM_VELOCITY = 0.5;

const applyRandomVelocity = (actors: Actor[]): Actor[] => {
    for (const actor of actors) {
        actor.vx = Math.random() > 0.5 ? RANDOM_VELOCITY : -RANDOM_VELOCITY;
        actor.vy = Math.random() > 0.5 ? RANDOM_VELOCITY : -RANDOM_VELOCITY;
    }

    return actors;
}

type VelocityAndWave = {
    velocity: {
        x: number,
        y: number
    },
    waveDirection: {
        x: number,
        y: number
    },
    waveAmplitude: number
};

const usedDirections = new Set<number>();
const definedDirections: VelocityAndWave[] = [];
const idVelocityMap = new Map<ActorType, VelocityAndWave>();

const addSlantToVelocity = (vectors: VelocityAndWave, strength: number = 0.2): VelocityAndWave => {
    vectors.velocity.x += (Math.random() - 0.5) * strength;
    vectors.velocity.y += (Math.random() - 0.5) * strength;
    return vectors;
}

const SPEED = 0.5;
const WAVE_AMPLITUDE = 35;

const setupTypeBasedVelocities = (waving: boolean) => {
    idVelocityMap.clear();
    usedDirections.clear();
    definedDirections.length = 0;

    // Create some predefined directions for actors to move in
    // 'dx' and 'dy' represent directions on a grid (-1, 0, 1).

    for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {

            // Skip when both direction axis are 0
            // because '0' means "don't move on this axis".
            if (dx === 0 && dy === 0) { continue; }

            // Skip diagonal layouts when waving is enabled
            if (waving && dx !== 0 && dy !== 0) { continue; }

            const length = Math.hypot(dx, dy);
            const normalised = {
                x: dx / length,
                y: dy / length
            };

            const velocity = {
                x: normalised.x * SPEED,
                y: normalised.y * SPEED
            };

            const waveDirection = { x: 0, y: 0 };
            const waveAmplitude = WAVE_AMPLITUDE;

            if (waving) {
                // Perpendicular angles for wave calculation
                const perp = { x: -velocity.y, y: velocity.x };
                const perpLength = Math.hypot(perp.x, perp.y);

                waveDirection.x = perp.x / perpLength;
                waveDirection.y = perp.y / perpLength;
            }


            definedDirections.push({
                velocity,
                waveDirection: waveDirection,
                waveAmplitude: waveAmplitude
            });
        }
    }
}

const updateWaveMap = (waveMap: MapSchema<Wave>, type: ActorType, vectors: VelocityAndWave) => {
    const waveVector = new Wave();

    waveVector.x = vectors.waveDirection.x;
    waveVector.y = vectors.waveDirection.y;
    waveVector.amp = vectors.waveAmplitude;

    waveMap.set(type, waveVector);
}

const getTypeBasedVelocity = (actor: Actor, waveMap: MapSchema<Wave>, wantedType: ActorType): VelocityAndWave => {
    let velocity = idVelocityMap.get(actor.type as ActorType);
    if (velocity) { return velocity; }

    // 50% chance for the wanted actor to choose a random direction
    if (actor.type === wantedType && Math.random() > 0.5) {
        const direction = definedDirections[Math.floor(
            Math.random() * definedDirections.length
        )];

        velocity = addSlantToVelocity(direction);
        idVelocityMap.set(actor.type, velocity);
        updateWaveMap(waveMap, actor.type as ActorType, velocity);
        return velocity;
    }

    let directionIndex: number;

    do {
        directionIndex = Math.floor(Math.random() * definedDirections.length);
    } while (usedDirections.has(directionIndex));

    usedDirections.add(directionIndex);
    velocity = addSlantToVelocity(definedDirections[directionIndex]);
    idVelocityMap.set(actor.type as ActorType, velocity);

    updateWaveMap(waveMap, actor.type as ActorType, velocity);

    return velocity;
}

const applyTypeBasedVelocity = (actors: Actor[], wantedType: ActorType, waving: boolean, waveMap: MapSchema<Wave>): Actor[] => {
    setupTypeBasedVelocities(waving);

    for (const actor of actors) {
        const vectors = getTypeBasedVelocity(actor, waveMap, wantedType);

        actor.vx = vectors.velocity.x;
        actor.vy = vectors.velocity.y;
    }

    return actors;
}

export default (actors: Actor[], columns: number, bouncing: boolean, waving: boolean, waveMap: MapSchema<Wave>, wantedType: ActorType): Actor[] => {
    if (bouncing && waving) {
        logger.warn("'bouncing' and 'waving' are both true, only 'bouncing' can take effect");
    }

    scatterGen(actors, columns);

    // If the actors are bouncing from screen edges; they can move randomly,
    // otherwise they should all move in the same direction as actors of the
    // same type.

    if (bouncing) { applyRandomVelocity(actors);                        }
    else          { applyTypeBasedVelocity(actors, wantedType, waving, waveMap); }

    return actors;
}
