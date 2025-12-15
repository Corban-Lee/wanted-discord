import { Sprite, Texture } from "pixi.js";
import { modeBtnSheet } from "./Assets";


export default class GameModeButton {
    public readonly sprite: Sprite;
    private restTexture: Texture;
    private activeTexture: Texture;

    private _active = false;
    public get active() { return this._active; }

    constructor(
        public readonly key: "classic" | "findluigi",
        private onToggle: (key: string) => void
    ) {
        this.restTexture = modeBtnSheet.textures[`mode_${key}__rest`];
        this.activeTexture = modeBtnSheet.textures[`mode_${key}__pressed`];

        this.sprite = new Sprite(this.restTexture);
        this.sprite.eventMode = "static";
        this.sprite.cursor = "pointer";

        this.sprite.on("pointertap", () => {
            if (!this.active) {
                this.onToggle(this.key);
            }
        });
    }

    public activate() {
        this._active = true;
        this.sprite.texture = this.activeTexture;
    }

    public deactive() {
        this._active = false;
        this.sprite.texture = this.restTexture;
    }

    public setPosition(x?: number, y?: number) {
        this.sprite.position.set(x, y);
    }
}