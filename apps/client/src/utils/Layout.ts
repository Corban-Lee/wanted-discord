import { Common } from "@discord/embedded-app-sdk";
import { discordSDK } from "./DiscordSDK";
import { WantedGame } from "../main";
import { SCREEN_WIDTH, SCREEN_HEIGHT } from "@server/game/consts";
import { loadingContainer } from "./Assets";


export enum LayoutMode {
    Vertical = "layout-vertical",
    Horizontal = "layout-horizontal",
    HorizontalReverse = "layout-horizontal-reverse",
    Hybrid = "layout-hybrid",
}


export class LayoutManager {
    private mode?: LayoutMode;

    constructor(private game: WantedGame) {
        discordSDK.commands.setOrientationLockState({
            lock_state: Common.OrientationLockStateTypeObject.LANDSCAPE,
            picture_in_picture_lock_state: Common.OrientationLockStateTypeObject.PORTRAIT,
            grid_lock_state: Common.OrientationLockStateTypeObject.LANDSCAPE
        });

        // Mobile resize
        discordSDK.subscribe("ORIENTATION_UPDATE", this.handleOrientationUpdate.bind(this));

        // Desktop resize
        window.addEventListener("resize", this.handleResize.bind(this));
        this.handleResize();
    }

    /**
     * Toggles the layout mode through all possible options.
     */
    toggleMode(): void {
        if (!this.mode) { this.mode = LayoutMode.HorizontalReverse; }

        const modes = Object.values(LayoutMode);
        const index = modes.indexOf(this.mode);
        const mode = modes[(index + 1) % modes.length];
        this.setMode(mode);
    }

    /**
     * Sets the layout mode to the given option.
     * @param mode The mode to use, as `LayoutMode`
     */
    setMode(mode: LayoutMode): void {
        // this.container.classList.remove(...Object.values(LayoutMode));
        // this.container.classList.add(mode);

        switch (mode) {
            case LayoutMode.Vertical:
                this.game.topScreen.position.set(0, 0);
                this.game.bottomScreen.position.set(0, SCREEN_HEIGHT);
                break;

            case LayoutMode.HorizontalReverse:
                this.game.topScreen.position.set(0, 0);
                this.game.bottomScreen.position.set(SCREEN_WIDTH, 0);
                break;

            default:
                break;
        }

        this.mode = mode;
        this.applyScale();

        console.debug(`Layout switched to: ${mode}`);
    }

    /**
     * Dynamically handle a window resize.
     * This method allows for desktop to switch to vertical mode on portrait monitors.
     */
    private handleResize(): void {
        console.log("handling window resize");

        const isPortrait = window.innerHeight > window.innerWidth;
        const expectedMode = isPortrait ? LayoutMode.Vertical : LayoutMode.HorizontalReverse;
        if (this.mode !== expectedMode) {
            this.setMode(expectedMode);
        } else {
            this.applyScale();
        }

        if (loadingContainer.visible) {
            loadingContainer.position.set(
                (window.innerWidth / 2) - (loadingContainer.width / 2),
                (window.innerHeight / 2) - (loadingContainer.height / 2)
            );
        }
    }

    /**
     * Dynamically handle an orientation update.
     * This method allows for mobile devices to switch orientation.
     * @param update The orientation to switch to, as `{ screen_orientation: number }`.
     */
    private handleOrientationUpdate(update: { screen_orientation: number }): void {
        console.log("handling orientation update");

        switch (update.screen_orientation) {
            case Common.OrientationTypeObject.PORTRAIT:
                this.setMode(LayoutMode.Vertical);
                break;

            case Common.OrientationTypeObject.LANDSCAPE:
                this.setMode(LayoutMode.HorizontalReverse);
                break;

            default:
                break;
        }
    }

    private applyScale() {
        const totalWidth = this.mode === LayoutMode.Vertical
            ? SCREEN_WIDTH
            : SCREEN_WIDTH * 2;

        const totalHeight = this.mode === LayoutMode.Vertical
            ? SCREEN_HEIGHT * 2
            : SCREEN_HEIGHT;

        const scaleX = window.innerWidth / totalWidth;
        const scaleY = window.innerHeight / totalHeight;

        const finalScale = Math.min(scaleX, scaleY);

        this.game.root.scale.set(finalScale);

        const usedWidth = totalWidth * finalScale;
        const usedHeight = totalHeight * finalScale;

        this.game.root.position.set(
            (window.innerWidth - usedWidth) / 2,
            (window.innerHeight - usedHeight) / 2
        );
    }
}
