import { Assets, Container, Graphics, Sprite, Spritesheet, Text } from "pixi.js";
import numberAtlas from "../../public/spritesheets/numbers.json";
import modeButtonAtlas from "../../public/spritesheets/mode_buttons.json";
import startButtonAtlas from "../../public/spritesheets/start_buttons.json";


export const loadingContainer = new Container();

export const loadingBar = new Graphics()
    .rect(0, 0, 400, 20)
    .fill({ color: 0x222222 });

export const loadingFill = new Graphics()
    .rect(0, 0, 1, 20)
    .fill({ color: 0xffffff });

export const loadingText = new Text();
loadingText.anchor.set(0.5, 0);
loadingText.position.x = loadingBar.x + loadingBar.width / 2;
loadingText.position.y = loadingFill.height + 5;


loadingContainer.addChild(loadingBar, loadingFill, loadingText);

export const smallActorSprites = [
    { alias: "mario", src: "/images/mario.png" },
    { alias: "luigi", src: "/images/luigi.png" },
    { alias: "wario", src: "/images/wario.png" },
    { alias: "yoshi", src: "/images/yoshi.png" },
];

export const largeActorSprites = [
    { alias: "mario_wanted", src: "/images/mario_big.png" },
    { alias: "luigi_wanted", src: "/images/luigi_big.png" },
    { alias: "wario_wanted", src: "/images/wario_big.png" },
    { alias: "yoshi_wanted", src: "/images/yoshi_big.png" },
];

export const backgrounds = [
    { alias: "menu_bg_top", src: "/images/top_menu.png" },
    { alias: "menu_bg_bottom", src: "/images/menu_background.png" },
    { alias: "wanted_bg", src: "/images/wanted_bg.png" },
];

export const extras = [
    { alias: "level", src: "/images/level.png" },
    { alias: "time", src: "/images/time.png" },
];

export const spritesheets = [
    { alias: "numbers_sheet", src: "/spritesheets/numbers.png" },
    { alias: "mode_btns_sheet", src: "/spritesheets/mode_buttons.png" },
    { alias: "start_btns_sheet", src: "/spritesheets/start_buttons.png" }
]

export const audio = [
    // { alias: "bgm_fast_loop", src: "sounds/bgm_fast_loop.ogg" },
    { alias: "bgm_loop", src: "sounds/bgm_loop.ogg" },
    { alias: "correct_fixed", src: "sounds/correct_fixed.ogg" },
    // { alias: "correct", src: "sounds/correct.ogg" },
    { alias: "drumroll_end", src: "sounds/drumroll_end.ogg" },
    // { alias: "drumroll_loop", src: "sounds/drumroll_loop.ogg" },
    { alias: "drumroll", src: "sounds/drumroll.ogg" },
    { alias: "gameover", src: "sounds/gameover.ogg" },
    // { alias: "highscore", src: "sounds/highscore.ogg" },
    { alias: "incorrect", src: "sounds/incorrect.ogg" },
    { alias: "luigi_caught_0", src: "sounds/luigi_caught_0.ogg" },
    { alias: "luigi_caught_1", src: "sounds/luigi_caught_1.ogg" },
    { alias: "luigi_caught_2", src: "sounds/luigi_caught_2.ogg" },
    { alias: "luigi_timeup", src: "sounds/luigi_timeup.ogg" },
    { alias: "luigi_wrong", src: "sounds/luigi_wrong.ogg" },
    { alias: "mario_caught_0", src: "sounds/mario_caught_0.ogg" },
    { alias: "mario_caught_1", src: "sounds/mario_caught_1.ogg" },
    { alias: "mario_caught_2", src: "sounds/mario_caught_2.ogg" },
    { alias: "mario_timeup", src: "sounds/mario_timeup.ogg" },
    { alias: "mario_wrong", src: "sounds/mario_wrong.ogg" },
    { alias: "menu", src: "sounds/menu.ogg" },
    // { alias: "select_back", src: "sounds/select_back.ogg" },
    { alias: "select_ok", src: "sounds/select_ok.ogg" },
    { alias: "star_get_5", src: "sounds/star_get_5.ogg" },
    { alias: "star_get", src: "sounds/star_get.ogg" },
    { alias: "timer_add", src: "sounds/timer_add.ogg" },
    { alias: "timer_tick_urgent", src: "sounds/timer_tick_urgent.ogg" },
    { alias: "timer_tick", src: "sounds/timer_tick.ogg" },
    { alias: "wario_caught_0", src: "sounds/wario_caught_0.ogg" },
    { alias: "wario_caught_1", src: "sounds/wario_caught_1.ogg" },
    { alias: "wario_caught_2", src: "sounds/wario_caught_2.ogg" },
    { alias: "wario_timeup", src: "sounds/wario_timeup.ogg" },
    { alias: "wario_wrong", src: "sounds/wario_wrong.ogg" },
    { alias: "yoshi_caught_0", src: "sounds/yoshi_caught_0.ogg" },
    { alias: "yoshi_caught_1", src: "sounds/yoshi_caught_1.ogg" },
    { alias: "yoshi_caught_2", src: "sounds/yoshi_caught_2.ogg" },
    { alias: "yoshi_timeup", src: "sounds/yoshi_timeup.ogg" },
    { alias: "yoshi_wrong", src: "sounds/yoshi_wrong.ogg" },
];

export const assetGroups = [
    { name: "Small Actor Sprites", items: smallActorSprites },
    { name: "Large Actor Sprites", items: largeActorSprites },
    { name: "Backgrounds", items: backgrounds },
    { name: "Extras", items: extras },
    { name: "Sprite Sheets", items: spritesheets },
    { name: "Audio", items: audio },
];

export let numberSheet: Spritesheet;

export async function loadNumberSheet() {
    numberSheet = new Spritesheet(
        Assets.get("numbers_sheet"),
        numberAtlas
    );
    await numberSheet.parse();
}

export function makeNumberSprite(value: number): Container {
    const container = new Container();
    const digits = value.toString().split("");

    let x = 0;

    for (const digit of digits) {
        const texture = numberSheet.textures[digit];
        const sprite = new Sprite(texture);

        sprite.x = x;
        x += sprite.width;

        container.addChild(sprite);
    }

    return container;
}

export let modeBtnSheet: Spritesheet;

export async function loadModeButtons() {
    modeBtnSheet = new Spritesheet(
        Assets.get("mode_btns_sheet"),
        modeButtonAtlas
    );
    await modeBtnSheet.parse();
}

export let startBtnSheet: Spritesheet;

export async function loadStartButtons() {
    startBtnSheet = new Spritesheet(
        Assets.get("start_btns_sheet"),
        startButtonAtlas
    );
    await startBtnSheet.parse();
}

export async function loadSpritesheets() {
    await loadNumberSheet();
    await loadModeButtons();
    await loadStartButtons();
}
