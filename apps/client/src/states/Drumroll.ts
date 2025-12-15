import { Assets, Container, Graphics, Sprite } from "pixi.js";
import { WantedGame } from "../main";
import { GameState } from "../utils/States";
import { sound } from "@pixi/sound";
import { SCREEN_WIDTH, SCREEN_HEIGHT } from "@server/game/consts";
import { makeNumberSprite } from "../utils/Assets";
import { Easing, Tween } from "@tweenjs/tween.js";


const SPOTLIGHT_RADIUS = 64;
const DARK_OVERLAY_ALPHA = 0.95;


export default class DrumrollState implements GameState {
    private static id = "drumroll";

    private spotlightMaskL!: Graphics;
    private spotlightMaskR!: Graphics;
    private maxSpotlightOffset = (SCREEN_WIDTH / 2) + SPOTLIGHT_RADIUS + 20;
    private spotlightMaxPasses = 0;

    constructor (private game: WantedGame) {}

    enter() {
        // Backgrounds
        const topBg = new Sprite(Assets.get("wanted_bg"));
        const btmBg = new Graphics()
            .rect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT)
            .fill({ color: "#000000" });

        this.game.topScreen.addChild(topBg);
        this.game.bottomScreen.addChild(btmBg);

        // Wanted actor
        const wantedType = this.game.mState?.level.wantedType;
        const wantedSprite = new Sprite(Assets.get(`${wantedType}_wanted`));
        wantedSprite.position.set(
            (SCREEN_WIDTH / 2) - (wantedSprite.width / 2),
            (SCREEN_HEIGHT / 2) - (wantedSprite.height / 2) - 8
        );

        this.game.topScreen.addChild(wantedSprite);

        // Spotlights
        const darkOverlay = new Graphics()
            .rect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT)
            .fill({ color: 0x000000, alpha: DARK_OVERLAY_ALPHA });

        this.spotlightMaskL = new Graphics()
            .circle(
                SCREEN_WIDTH / 2,
                SCREEN_HEIGHT / 2,
                SPOTLIGHT_RADIUS
            )
            .fill(0xffffff);

        this.spotlightMaskR = new Graphics()
            .circle(
                SCREEN_WIDTH / 2,
                SCREEN_HEIGHT / 2,
                SPOTLIGHT_RADIUS
            )
            .fill(0xffffff);

        const spotlightContainer = new Container();
        spotlightContainer.addChild(this.spotlightMaskL, this.spotlightMaskR);

        darkOverlay.setMask({
            mask: spotlightContainer,
            inverse: true
        });

        this.game.topScreen.addChild(darkOverlay, spotlightContainer);

        this.spotlightMaxPasses = this.game.mState!.levelNo % 5 === 0 ? 2 : 0;

        // Display level
        const levelContainer = new Container();
        const levelSprite = new Sprite(Assets.get("level"));
        const levelNoSprite = makeNumberSprite(this.game.mState!.levelNo + 1);

        levelNoSprite.position.x = levelSprite.width + 15;
        levelContainer.addChild(levelSprite, levelNoSprite);

        levelContainer.position.set(
            (SCREEN_WIDTH / 2) - (levelContainer.width / 2),
            SCREEN_HEIGHT - 30
        )

        this.game.topScreen.addChild(levelContainer);

        this.startSpotlightTween();

        sound.play("drumroll");
    }

    exit() {
        this.game.topScreen.removeChildren(1);
        this.game.bottomScreen.removeChildren(1);

        sound.stop("drumroll");
        sound.play("drumroll_end");
    }

    update() {}

    private startSpotlightTween() {
        const max = this.maxSpotlightOffset;
        const duration = this.spotlightMaxPasses > 1 ? 840 : 825;

        this.spotlightMaskL.x = max;
        this.spotlightMaskR.x = -max;

        new Tween(this.spotlightMaskL, this.game.tween)
            .to({ x: 0 }, duration)
            .easing(Easing.Sinusoidal.InOut)
            .yoyo(this.spotlightMaxPasses > 1)
            .repeat(this.spotlightMaxPasses)
            .start();

        new Tween(this.spotlightMaskR, this.game.tween)
            .to({ x: 0 }, duration)
            .easing(Easing.Sinusoidal.InOut)
            .yoyo(this.spotlightMaxPasses > 1)
            .repeat(this.spotlightMaxPasses)
            .onComplete(() => {
                this.game.multiplayer.sendDrumrollReady();
            })
            .start();
    }
}