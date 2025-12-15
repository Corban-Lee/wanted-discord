import { getStateCallbacks, Room } from "colyseus.js";
import { authenticate } from "./Auth";
import { colyseusSDK } from "./Colyseus";
import { discordSDK } from "./DiscordSDK";

import Player from "@server/schema/Player";
import { State, onDrumrollReady, onGameEvent, onGamePhase, onGameTimer, onLobbyStart, onLobbyUpdate } from "@server/rooms/WantedRoom";
import { WantedGame } from "../main";
import { sound } from "@pixi/sound";
import { Tween } from "@tweenjs/tween.js";


export default class MultiplayerManager {
    room!: Room<State>;

    constructor(private game: WantedGame) {}

    async authenticate(): Promise<boolean> {
        try {
            const authData = await authenticate();
            colyseusSDK.auth.token = authData.token;
            return true;
        } catch (error) {
            console.error("Authentication Failure", error);
            return false;
        }
    }

    async joinRoom(): Promise<void> {
        this.room = await colyseusSDK.joinOrCreate<State>(
            "wanted_game",
            { channelId: discordSDK.channelId }
        );

        const state = this.room.state;

        const $ = getStateCallbacks(this.room);
        $(state).players.onAdd(this.onPlayerJoin.bind(this));
        $(state).players.onRemove(this.onPlayerLeave.bind(this));

        // Lobby updates
        this.room.onMessage("lobby:start", this.onLobbyStart.bind(this));
        this.room.onMessage("lobby:update", this.onLobbyUpdate.bind(this));

        // Game updates
        this.room.onMessage("game:event", this.onGameEvent.bind(this));
        this.room.onMessage("game:timer", this.onGameTimer.bind(this));
        this.room.onMessage("game:phase", this.onGamePhase.bind(this));
    }

    sendMessage(type: string | number, msg: any) {
        console.log("Sending", type, msg);
        this?.room?.send(type, msg);
    }

    sendDrumrollReady(ready: boolean = true) {
        this.sendMessage("drumroll:ready", { ready } as onDrumrollReady);
    }

    private onPlayerJoin(player: Player, sessionId: string): void {
        console.log(`player joined ${player.username} ${sessionId}`);
    }

    private onPlayerLeave(player: Player, sessionId: string): void {
        console.log(`player left ${player.username} ${sessionId}`);
    }

    private onMessage(type: string | number, msg: any) {
        console.log("Received", type, msg);
    }

    private onLobbyStart(payload: onLobbyStart) {
        console.log("lobby:start", payload);
    }

    private onLobbyUpdate(payload: onLobbyUpdate) {
        console.log("lobby:update", payload);
    }

    private onGameEvent(payload: onGameEvent) {
        console.log("game:event", payload);

        // todo calculate difference between local timer and payload timer
        //      then use that difference to visualise time added or lost

        switch (payload.type) {
            case "correct":
                sound.play(`${this.game.mState.level.wantedType}_caught_${Math.floor(Math.random() * 3)}`);
                sound.play("correct_fixed");

                // Update the timer
                const startTime = this.game.timer;
                let lastSecond = startTime;
                const tween = new Tween({ t: startTime }, this.game.tween)
                    .delay(800)
                    .to({ t: startTime + payload.timerAdjustment }, 350)
                    .onUpdate(obj => {
                        const currentSecond = Math.floor(obj.t);

                        if (currentSecond > 50) {
                            this.game.timer = 50;
                            tween.stop();
                            return;
                        }

                        if (currentSecond > lastSecond) {
                            sound.play("timer_add");
                            lastSecond = currentSecond;
                        }

                        this.game.timer = currentSecond;
                    })
                    .start();

                const player = this.game.mState.players.get(payload.by)!;
                const notification = `${player.username} found ${this.game.mState.level.wantedType}`;
                this.game.notifier.notify(notification);
                break;

            case "incorrect":
                if (payload.timer) { sound.play(`${this.game.mState.level.wantedType}_wrong`); }
                sound.play("incorrect");
                this.game.timer = payload.timer;
                break;

            default:
                throw new Error(`Unknown game:event type: ${payload.type}`);
        }
    }

    private onGameTimer(payload: onGameTimer) {
        console.log("game:timer", payload);

        this.game.timer = payload.timer;

        if (payload.timer) {
            sound.play(payload.timer > 2 ? "timer_tick" : "timer_tick_urgent");
        }
    }

    private onGamePhase(payload: onGamePhase) {
        console.log("game:phase", payload);
        this.game.setState(payload.phase);

        if (payload.timer) {
            this.game.timer = payload.timer;
        }
    }
}