import { Assets, Container, FederatedPointerEvent, Graphics, Point, Rectangle, Sprite } from "pixi.js";
import { WantedGame } from "../main";
import { GameState } from "../utils/States";
import Actor from "@server/schema/Actor";
import { SCREEN_WIDTH, SCREEN_HEIGHT } from "@server/game/consts";
import Timer from "../utils/Timer";
import { Easing, Tween } from "@tweenjs/tween.js";


const SPOTLIGHT_RADIUS = 64;
const DARK_OVERLAY_ALPHA = 0.95;


export default class PlayingState implements GameState {
    private static id = "playing";

    private lightsOn = false;
    private darkOverlay!: Graphics;
    private spotlightMask!: Graphics;
    private bottomBg!: Graphics;
    private actorContainer!: Container;
    private actorContainerMask!: Graphics;
    private wantedActor!: Sprite;
    private timer = new Timer();

    private spriteToActor?: Map<Sprite, Actor>;

    constructor (private game: WantedGame) {}

    enter() {
        // Backgrounds
        const topBg = new Sprite(Assets.get("wanted_bg"));
        this.bottomBg = new Graphics()
            .rect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT)
            .fill({ color: "#000000" });

        this.game.topScreen.addChild(topBg);
        this.game.bottomScreen.addChild(this.bottomBg);

        // Wanted sprite
        const wantedType = this.game.mState?.level.wantedType;
        const wantedSprite = new Sprite(Assets.get(`${wantedType}_wanted`));
        wantedSprite.position.set(
            (SCREEN_WIDTH / 2) - (wantedSprite.width / 2),
            (SCREEN_HEIGHT / 2) - (wantedSprite.height / 2) - 8
        );

        this.game.topScreen.addChild(wantedSprite);

        // Spotlight
        this.darkOverlay = new Graphics()
            .rect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT)
            .fill({ color: 0x000000, alpha: DARK_OVERLAY_ALPHA });

        this.spotlightMask = new Graphics()
            .circle(
                SCREEN_WIDTH / 2,
                SCREEN_HEIGHT / 2,
                SPOTLIGHT_RADIUS
            )
            .fill(0xffffff);

        this.darkOverlay.setMask({
            mask: this.spotlightMask,
            inverse: true
        });

        this.game.topScreen.addChild(this.darkOverlay, this.spotlightMask);

        // Timer
        this.timer.update(this.game.timer);
        this.game.topScreen.addChild(this.timer.container);

        // Actors
        this.actorContainer = new Container();
        this.spriteToActor = new Map<Sprite, Actor>();

        if (this.game.mState) {
            for (const actor of this.game.mState.level.actors) {
                this.loadActor(actor);
            }
        }

        // Detect clicks within the bottom screen
        this.actorContainer.eventMode = "static";
        this.actorContainer.hitArea = new Rectangle(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
        this.actorContainer.on("pointertap", event => this.tryDetectActorClick(event));

        // Hide any content overflowing the bottom screen
        this.actorContainerMask = new Graphics()
            .rect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT)
            .fill("#ffffff");

        this.setActorMask(!this.game.debug);

        this.game.bottomScreen.addChild(this.actorContainer, this.actorContainerMask);
    }

    exit() {
        this.game.topScreen.removeChildren(1);
        this.game.bottomScreen.removeChildren(1);
    }

    update() {
        if (this.game.mState.level.complete && !this.lightsOn) {
            this.turnLightsOn();
        }

        this.timer.update(this.game.timer);

        if (!this.actorContainer?.children) {
            return;
        }

        if (!this.game.mState.level.complete) {
            this.updateActors();
        }
    }

    private updateActors() {
        for (const [sprite, actor] of this.spriteToActor?.entries()!) {
            const delta = this.game.pixi.ticker.deltaTime;

            const base: Point = (sprite as any)._basePos;
            base.x += (actor.vx ?? 0) * delta;
            base.y += (actor.vy ?? 0) * delta;

            const wave = (sprite as any)._waveOffset ?? { x: 0, y: 0 };

            // Screen wrapping or bouncing

            const wrapping = !this.game.mState.level.bouncing;

            if (wrapping) {
                const bounds = {
                    top: -sprite.height,
                    bottom: SCREEN_HEIGHT,
                    left: -sprite.width,
                    right: SCREEN_WIDTH
                }

                const width = bounds.right - bounds.left;
                const height = bounds.bottom - bounds.top;
                base.x = ((base.x - bounds.left) % width + width) % width + bounds.left;
                base.y = ((base.y - bounds.top) % height + height) % height + bounds.top;
            } else {
                const bounds = {
                    top: 0,
                    bottom: SCREEN_HEIGHT - sprite.height,
                    left: 0,
                    right: SCREEN_WIDTH - sprite.width
                }

                if (base.x < bounds.left || base.x > bounds.right) {
                    base.x = Math.min(Math.max(base.x, bounds.left), bounds.right);
                    actor.vx = -actor.vx!;
                }

                if (base.y < bounds.top || base.y > bounds.bottom) {
                    base.y = Math.min(Math.max(base.y, bounds.top), bounds.bottom);
                    actor.vy = -actor.vy!;
                }

            }

            // Movement

            sprite.position.set(
                base.x + wave.x,
                base.y + wave.y
            );

            // Hitbox

            sprite.hitArea = new Rectangle(
                sprite.x, sprite.y,
                sprite.width, sprite.height
            )

            // Tracking

            actor.x = sprite.x;
            actor.y = sprite.y;
        }
    }

    private setActorMask(enabled: boolean) {
        this.actorContainer.mask = enabled ? this.actorContainerMask : null;
        this.actorContainerMask.visible = enabled;
    }

    private loadActor(actor: Actor) {
        const sprite = new Sprite(Assets.get(actor.type));

        // The coords of an actor should be the centre of it's sprite
        sprite.position.set(
            actor.x - (sprite.width / 2),
            actor.y - (sprite.height / 2)
        );

        sprite.zIndex = actor.layer;

        sprite.hitArea = new Rectangle(
            sprite.x, sprite.y,
            sprite.width, sprite.height
        )

        if (actor.type === this.game.mState?.level.wantedType) {
            this.wantedActor = sprite;
        }

        (sprite as any)._basePos = new Point(sprite.x, sprite.y);

        this.spriteToActor!.set(sprite, actor);
        this.actorContainer.addChild(sprite);

        // Debug directional arrow
        if (this.game.debug && (actor.vx || actor.vy)) {
            const arrowLength = 12;
            const arrowWidth = 2;
            const arrow = new Graphics()
                .moveTo(0, -arrowLength / 2)
                .lineTo(0, arrowLength / 2 - arrowWidth)
                .lineTo(-arrowWidth, arrowLength / 2 - arrowWidth)
                .lineTo(0, arrowLength / 2)
                .lineTo(arrowWidth, arrowLength / 2 - arrowWidth)
                .lineTo(0, arrowLength / 2 - arrowWidth)
                .stroke({ width: 2, color: "#FF00FF", alpha: 1 });

            arrow.rotation = Math.atan2(actor.vy!, actor.vx!) - Math.PI / 2;

            arrow.position.set(sprite.width / 2, sprite.height / 2);
            sprite.addChild(arrow);
        }

        const wave = this.game.mState.level.waveMap.get(actor.type);

        // Wave animation
        if (wave) {

            // custom anchors for wave movement
            (sprite as any)._waveOffset = new Point(0, 0);
            (sprite as any)._wavePhase = 0;

            const initWave = {
                x: Math.floor(Math.random() * (wave.x - -wave.x + 1)) + -wave.x,
                y: Math.floor(Math.random() * (wave.y - -wave.y + 1)) + -wave.y
            }

            new Tween(initWave, this.game.tween)
                .to({ x:-wave.x, y:-wave.y }, 1500)
                .easing(Easing.Sinusoidal.InOut)
                .onUpdate((obj) => {
                    const sp = (sprite as any);
                    sp._waveOffset.x = obj.x * wave.amp;
                    sp._waveOffset.y = obj.y * wave.amp;
                })
                .repeat(Infinity)
                .yoyo(true)
                .start();
        }
    }

    private tryDetectActorClick(event: FederatedPointerEvent) {
        if (this.game.mState.level.complete) { return; }

        const localPos = event.getLocalPosition(this.game.bottomScreen);

        let clickedActor: Actor | undefined;

        for (const child of this.actorContainer.children) {
            if (
                !child.hitArea?.contains(localPos.x, localPos.y)
                || !(child instanceof Sprite)
            ) {
                continue;
            }

            clickedActor = this.spriteToActor?.get(child);
            if (clickedActor?.type === this.game.mState?.level.wantedType) {
                break;
            }
        }

        if (clickedActor) {
            this.onActorClick(clickedActor);
        }
    }

    private onActorClick(actor: any) {
        this.game.multiplayer.sendMessage("click", { actorId: actor.id });
    }

    private turnLightsOn() {
        this.bottomBg.rect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT).fill({ color: "#FFE742" });
        this.lightsOn = true;

        // Spotlight zoom out
        new Tween({ radius: SPOTLIGHT_RADIUS }, this.game.tween)
            .to({ radius: SPOTLIGHT_RADIUS * 3 }, 900)
            .easing(Easing.Linear.InOut)
            .onUpdate((obj) => {
                this.spotlightMask
                    .clear()
                    .circle(
                        SCREEN_WIDTH / 2,
                        SCREEN_HEIGHT / 2,
                        obj.radius
                    )
                    .fill(0xffffff);
            })
            .start();

        // Remove all non-wanted sprites
        this.actorContainer.removeChildren()
        this.actorContainer.addChild(this.wantedActor);
    }
}