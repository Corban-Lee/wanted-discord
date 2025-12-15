import { Schema, ArraySchema, type, MapSchema } from "@colyseus/schema";

import Actor from "./Actor";
import Wave from "./Wave";


export default class Level extends Schema {
    @type("string") layout: string = "";
    @type("string") wantedId: string = "";
    @type("string") wantedType: string = "";
    @type([Actor]) actors: ArraySchema<Actor> = new ArraySchema<Actor>();
    @type("boolean") bouncing: boolean = false;  // only used on moving levels
    @type("boolean") complete: boolean = false;
    @type({ map: Wave }) waveMap = new MapSchema<Wave>();
}