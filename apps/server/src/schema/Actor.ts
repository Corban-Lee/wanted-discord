import { Schema, type } from "@colyseus/schema";


export default class Actor extends Schema {
    @type("string") id: string;
    @type("string") type: string;
    @type("number") x: number = 0;
    @type("number") y: number = 0;
    @type("number") vx?: number;
    @type("number") vy?: number;
    @type("number") layer: number = 0;
}