import { Assets, Sprite } from "pixi.js";
import { WantedGame } from "../main";
import { GameState } from "../utils/States";
import { sound } from "@pixi/sound";
import { startBtnSheet } from "../utils/Assets";
import GameModeButton from "../utils/GameModeBtn";

export default class MenuState implements GameState {
    private static id = "menu";

    private normalBtn!: GameModeButton;
    private findluigiBtn!: GameModeButton;

    constructor(private game: WantedGame) {}

    enter() {
        sound.stopAll();

        // Background
        const topBg = new Sprite(Assets.get("menu_bg_top"));
        const btmBg = new Sprite(Assets.get("menu_bg_bottom"));

        this.game.topScreen.addChild(topBg);
        this.game.bottomScreen.addChild(btmBg);

        // Game mode buttons
        const handleGameModeToggle = (which: string, audio: boolean = true, broadcast: boolean = true) => {
            if (which === "classic") {
                this.normalBtn.activate();
                this.findluigiBtn.deactive();
            } else if (which === "findluigi") {
                this.normalBtn.deactive();
                this.findluigiBtn.activate();
            } else {
                throw new Error(`Unknown gameMode '${which}'`);
            }

            if (audio) {
                sound.play("select_ok");
            }

            if (broadcast) {
                this.game.multiplayer.sendMessage("lobby:update", { gameMode: which });
            }
        };

        this.normalBtn = new GameModeButton("classic", handleGameModeToggle);
        this.normalBtn.setPosition(
            (btmBg.width / 2) - this.normalBtn.sprite.width - 5,
            (btmBg.height / 2) + 40
        );

        this.findluigiBtn = new GameModeButton("findluigi", handleGameModeToggle);
        this.findluigiBtn.setPosition(
            (btmBg.width / 2) + 5,
            (btmBg.height / 2) + 40
        );

        handleGameModeToggle(this.game.mState.gameMode, false, false);

        this.game.bottomScreen.addChild(this.normalBtn.sprite, this.findluigiBtn.sprite);

        // Start button
        const startBtn = new Sprite(startBtnSheet.textures["start__rest"]);

        startBtn.eventMode = "static";
        startBtn.cursor = "pointer";

        startBtn
            .on("pointerdown", () => {
                startBtn.texture = startBtnSheet.textures["start__pressed"];
            })
            .on("pointerup", () => {
                startBtn.texture = startBtnSheet.textures["start__rest"];
                this.onStartBtn();
            })
            .on("pointerupoutside", () => {
                startBtn.texture = startBtnSheet.textures["start__rest"];
            });

        startBtn.position.set(
            (btmBg.width / 2) - (startBtn.width / 2),
            (btmBg.height / 2) - 30
        );

        this.game.bottomScreen.addChild(startBtn);

        sound.play("menu", { loop: true, volume: 0.3 });
    }

    exit () {
        this.game.topScreen.removeChildren(1);
        this.game.bottomScreen.removeChildren(1);

        sound.stop("menu");
        sound.play("bgm_loop", { loop: true, volume: 0.3 });
    }

    update() {
        const isHost =
            this.game.multiplayer.room!.state.hostId
            === this.game.multiplayer.room!.sessionId;

        this.normalBtn.sprite.visible = isHost;
        this.findluigiBtn.sprite.visible = isHost;
    }

    private onStartBtn() {
        sound.play("select_ok");

        this.game.multiplayer.sendMessage("lobby:start", undefined);
    }
}