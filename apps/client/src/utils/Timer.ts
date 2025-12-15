import { Assets, Container, Sprite } from "pixi.js";
import { makeNumberSprite } from "./Assets";
import { SCREEN_WIDTH } from "../../../server/src/game/consts";


export default class Timer {
    container = new Container();
    number = new Container();
    label: Sprite;

    constructor() {
        this.label = new Sprite(Assets.get("time"));
        this.container.addChild(this.label);
    }

    update(value: number) {
        if (this.container.children.includes(this.number)) {
            this.container.removeChild(this.number);
        }

        this.number = makeNumberSprite(value);
        this.number.scale = 1.5;

        this.number.position.set(
            (this.container.width / 2) - (this.number.width / 2),
            10
        );

        this.container.position.set(
            (SCREEN_WIDTH / 2) - (this.container.width / 2),
            20
        );
    
        this.container.addChild(this.number);
    }
}
