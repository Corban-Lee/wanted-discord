import { Schema, type } from "@colyseus/schema";

export default class Wave extends Schema {
  @type("number") x: number;
  @type("number") y: number;
  @type("number") amp: number;
}
