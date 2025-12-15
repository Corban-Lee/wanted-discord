import { Schema, type } from "@colyseus/schema";

export default class Vec2 extends Schema {
  @type("number") x: number;
  @type("number") y: number;
}
