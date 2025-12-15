import { Schema, type } from "@colyseus/schema";
import Vec2 from "./Vec2";

export default class Player extends Schema {
    @type("string") username: string = "";
    @type("number") score: number = 0;
    @type("boolean") drumrollReady: boolean = false;
    @type(Vec2) lastClickPosition: Vec2;
}