import Actor from "../../schema/Actor";
import { ActorType } from "./options";

let uidCounter = 1;
export const uid = () => (uidCounter++).toString();

export function pickRandom<T>(array: T[]): T {
    return array[Math.floor(Math.random() * array.length)];
}

export function shuffle<T>(array: T[]): T[] {
    return array
        .map(item => [Math.random(), item] as const)
        .sort((a, b) => a[0] - b[0])
        .map(([_, item]) => item);
}

export function getRandomInt(min: number, max:number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function makeActorsFromTypes(types: ActorType[]): Actor[] {
    return shuffle(types.map(type => {
        const actor = new Actor();
        actor.type = type;
        actor.id = uid();
        return actor;
    }));
}