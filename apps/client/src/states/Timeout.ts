import { sound } from "@pixi/sound";
import { Assets, Graphics, Sprite } from "pixi.js";
import { WantedGame } from "../main";
import { GameState } from "../utils/States";
import { SCREEN_WIDTH, SCREEN_HEIGHT } from "@server/game/consts";

export default class TimeoutState implements GameState {
    private static id = "timeout";

    constructor (private game: WantedGame) {}

    enter() {
        const topBg = new Sprite(Assets.get("wanted_bg"));
        const bottomBg = new Graphics()
            .rect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT)
            .fill({ color: "#000000" });

        this.game.topScreen.addChild(topBg);
        this.game.bottomScreen.addChild(bottomBg);

        const wantedType = this.game.mState?.level.wantedType;
        const wantedSprite = new Sprite(Assets.get(`${wantedType}_wanted`));
        wantedSprite.position.set(
            (SCREEN_WIDTH / 2) - (wantedSprite.width / 2),
            (SCREEN_HEIGHT / 2) - (wantedSprite.height / 2) - 8
        );

        this.game.topScreen.addChild(wantedSprite);

        // BUG:
        // on levels where the wanted actor is moving, this
        // will place the actor in its original position, not
        // its mutated position at the moment of timeout.

        for (const actor of this.game.mState!.level.actors.filter(a => a.id === this.game.mState!.level.wantedId)) {
            const sprite = new Sprite(Assets.get(actor.type));

            // The coords of an actor should be the centre of it's sprite
            sprite.position.set(
                actor.x - (sprite.width / 2),
                actor.y - (sprite.height / 2)
            );

            this.game.bottomScreen.addChild(sprite);
        }

        sound.play(`${this.game.mState!.level.wantedType}_timeup`);
    }

    exit() {
        this.game.topScreen.removeChildren(1);
        this.game.bottomScreen.removeChildren(1);
    }

    update() {}
}