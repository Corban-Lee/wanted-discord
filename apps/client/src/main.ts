import "./style.css";
import TweenJS from "@tweenjs/tween.js";
import {
    Application,
    Container,
    Assets,
    Graphics,
    TextureSource,
    Rectangle
} from "pixi.js";
import "@pixi/sound";

import MultiplayerManager from "./utils/Multiplayer";
import { LayoutManager } from "./utils/Layout";
import {
    GameState,
    GameStateConstructor,
    stateRegistry
} from "./utils/States";

import { sound } from "@pixi/sound";
import { assetGroups, loadingBar, loadingContainer, loadingFill, loadingText, loadSpritesheets } from "./utils/Assets";
import { SCREEN_WIDTH, SCREEN_HEIGHT } from "@server/game/consts";
import Notifier from "./utils/Notifier";


export class WantedGame {
    pixi = new Application();
    tween = new TweenJS.Group();
    layout: LayoutManager;
    state?: GameState;
    multiplayer = new MultiplayerManager(this);
    timer = 0
    root = new Container();
    topScreen = new Container();
    bottomScreen = new Container({ boundsArea: new Rectangle(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT) });
    notifier = new Notifier();
    debug = import.meta.env.NODE_ENV !== "production";

    get mState() {
        if (!this.multiplayer.room) {
            throw new Error("Trying to access multiplayer room state before initialisation!");
        }

        return this.multiplayer.room!.state;
    }

    constructor() {
        this.layout = new LayoutManager(this);
        this.pixi.stage.addChild(this.root, loadingContainer);
        sound.disableAutoPause = true;
        sound.volumeAll = .5;
    }

    setState(id: string) {
        console.log("State", id);

        const state = stateRegistry.find(
            state => (state as GameStateConstructor).id === id
        );

        if (!state) {
            throw new Error(`Couldn't find state with id ${id}`);
        }

        this.state?.exit();

        this.state = new state(this);
        this.state.enter();
    }

    async update() {

        // This is utterly fucking retarded
        // a bug in tweenjs causes flickering unless update is called twice
        // https://github.com/tweenjs/tween.js/issues/677#issuecomment-1938289416
        this.tween.update(this.pixi.ticker.lastTime);
        this.tween.update(this.pixi.ticker.lastTime);

        this.notifier.update();
        this.state?.update();
    }

    async preloadAssets() {
        const totalAssets = assetGroups.reduce(
            (sum, group) => sum + group.items.length,
            0
        );

        let loadedCount = 0;

        for (const group of assetGroups) {
            for (const asset of group.items) {

                await Assets.load(asset, progress => {
                    const overall = (loadedCount + progress) / totalAssets;
                    loadingFill.width = loadingBar.width * overall;
                    const partPaths = asset.src.split("/");
                    loadingText.text = `${partPaths[partPaths.length - 1]}`;
                });

                loadedCount ++;
            }
        }

        await loadSpritesheets();

        loadingContainer.visible = false;
    }

    setupScreens() {
        this.topScreen.setSize(SCREEN_WIDTH, SCREEN_HEIGHT);

        this.bottomScreen.setSize(SCREEN_WIDTH, SCREEN_HEIGHT);

        this.topScreen.addChild(new Graphics()
            .rect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT)
            .fill({ color: 0x6666ff }));

        this.bottomScreen.addChild(new Graphics()
            .rect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT)
            .fill({ color: 0xff6666 }));

        this.root.addChild(this.topScreen, this.bottomScreen);

        // Notifier
        this.root.addChild(this.notifier.container);
    }

    async start() {
        // Configure pixi for pixel art
        this.pixi.canvas.style.imageRendering = "pixelated";
        TextureSource.defaultOptions.scaleMode = "nearest";

        document.body.appendChild(this.pixi.canvas);

        this.pixi.ticker.add(() => {
            this.update();
            this.pixi.render();
        });

        await this.preloadAssets();
        this.setupScreens();

        const authed = await this.multiplayer.authenticate();
        if (!authed) { throw new Error("authentication failed, cannot proceed"); }

        await this.multiplayer.joinRoom();
    }
}


(async () => {
    const game = new WantedGame();
    await game.pixi.init({
        width: window.innerWidth,
        height: window.innerHeight,
        background: "#763b36",
        roundPixels: true,
        resizeTo: window
    });

    await game.start();
})();