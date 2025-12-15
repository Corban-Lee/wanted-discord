import { AuthContext, logger } from "@colyseus/core";
import { Room, Client, Delayed } from "colyseus";
import { Schema, type, MapSchema } from "@colyseus/schema";
import { generateLevel } from "../game/levelgen/generate";
import { ActorType, getLevelOptions } from "../game/levelgen/options";
import Player from "../schema/Player";
import Level from "../schema/Level";
import { JWT } from "@colyseus/auth";

export interface onLobbyUpdate {
    gameMode: string;
}

export interface onLobbyState {
    lobby: boolean;
}

export interface onLobbyStart {}

export interface onPlayerClick {
    actorId: string;
}

export interface onGameEvent {
    type: string;
    actorId: string;
    by: string;
    timer: number;
    timerAdjustment: number;
}

export interface onGameTimer {
    timer: number;
}

export interface onGamePhase {
    phase: string;
    level?: Level;
    levelNo?: number;
    timer?: number;
}

export interface onDrumrollReady {
    ready: boolean;
}


const MAX_TIMER_VALUE = 50;
const MIN_TIMER_VALUE = 0;


export class State extends Schema {
    @type({ map: Player }) players = new MapSchema<Player>();
    @type("boolean") lobby = true;
    @type("string") gameMode = "classic";
    @type("number") timer = 0;
    @type("string") hostId = "";
    @type(Level) level: Level = new Level();
    @type("number") levelNo = 0;
    @type("string") phase = "";
    @type("number") phaseStartedAt = 0;
}


export class WantedGame extends Room<State> {
    maxClients = 4;
    currentDelay?: Delayed;
    state = new State();

    onCreate() {
        logger.debug(`Room ${this.roomId} created!`)

        this.state.lobby = true;
        this.state.hostId = "";
        this.state.gameMode = "classic";
        this.state.phase = "menu";
        this.state.levelNo = 0;
        this.state.timer = 0;

        this.onMessage("lobby:update", (client, msg: onLobbyUpdate) => {
            if (this.state.hostId !== client.sessionId) { return; }
            this.state.gameMode = msg.gameMode;
        });

        this.onMessage("lobby:start", () => {
            this.state.lobby = false;
            this.state.timer = 10;
            this.nextLevel();
        });

        this.onMessage("drumroll:ready", (client, msg: onDrumrollReady) => {
            this.state.players.get(client.sessionId).drumrollReady = msg.ready;
        })

        this.onMessage("click", (client, msg: onPlayerClick) => {
            if (!this.state.level || this.state.lobby || this.state.level.complete) { return; }

            if (msg.actorId === this.state.level.wantedId) {
                const player = this.state.players.get(client.sessionId);
                player.score ++;
                this.state.players.set(client.sessionId, player);

                const timerAdjustment = 5;
                this.adjustTimer(timerAdjustment);

                this.state.level.complete = true;
                this.state.levelNo ++;

                this.broadcast("game:event", {
                    type: "correct",
                    actorId: msg.actorId,
                    by: client.sessionId,
                    timer: this.state.timer,
                    timerAdjustment
                } as onGameEvent);

                this.currentDelay = this.clock.setTimeout(() => {
                    this.nextLevel()
                }, 3500);
            } else {
                const timerAdjustment = -10;
                this.adjustTimer(timerAdjustment);

                this.broadcast("game:event", {
                    type: "incorrect",
                    actorId: msg.actorId,
                    by: client.sessionId,
                    timer: this.state.timer,
                    timerAdjustment
                } as onGameEvent);

                if (!this.state.timer) {
                    this.doTimeout();
                }
            }
        });

        this.setSimulationInterval((delta) => {
            if (
                // not in the lobby
                this.state.lobby

                // we are playing
                || this.state.phase !== "playing"

                // correct actor not yet found
                || this.state.level.complete

                // 500ms buffer from level start
                || Date.now() - this.state.phaseStartedAt < 500
            ) {
                return;
            }

            this.state.timer --;
            this.broadcast("game:timer", { timer: this.state.timer } as onGameTimer);

            if (!this.state.timer) {
                this.doTimeout();
            }
        }, 1000);
    }

    async onAuth(client: Client, options: any, context: AuthContext) {
        const userData = await JWT.verify(context.token);
        client.userData = userData;
        return userData;
    }

    onJoin(client: Client) {
        logger.debug(`${client.sessionId} joined ${this.roomId}!`);

        const player = new Player();
        player.username = client.userData.username;
        this.state.players.set(client.sessionId, player);

        if (!this.state.hostId) {
            this.state.hostId = client.sessionId;
        }

        client.send("game:phase", { phase: this.state.phase });
    }

    onLeave(client: Client, consented: boolean) {
        logger.debug(`${client.sessionId} left ${this.roomId}! ${consented}`);

        this.state.players.delete(client.sessionId);

        // Try to assign a new host player
        if (this.state.hostId === client.sessionId && this.state.players.size) {
            this.state.hostId = this.state.players.keys().next().value;
            return
        }

        // Cleanup if there are no players left
        this.currentDelay?.clear();
        this.currentDelay = undefined;
    }

    onDispose() {
        logger.debug(`disposing room ${this.roomId}...`);
    }

    private adjustTimer(seconds: number) {
        const value = this.state.timer + seconds;

        this.state.timer = Math.max(
            MIN_TIMER_VALUE,
            Math.min(value, MAX_TIMER_VALUE)
        );

        logger.debug(`Adjusted timer to ${this.state.timer} using ${seconds}`);
    };

    private nextLevel() {
        // unready all players
        for (const player of this.state.players.values()) {
            player.drumrollReady = false;
        }

        const levelOptions = getLevelOptions(this.state.levelNo);
        levelOptions.forceWantedType = this.state.gameMode === "findluigi"
            ? ActorType.LUIGI
            : levelOptions.forceWantedType;

        const level = generateLevel(this.state.levelNo, levelOptions);
        this.state.level = level;

        this.broadcastPatch();

        this.state.phase = "drumroll";
        this.broadcast("game:phase", {
            phase: "drumroll",
            timer: this.state.timer
        } as onGamePhase);

        const moveToPlaying = () => {
            this.state.phase = "playing";
            this.state.phaseStartedAt = Date.now()
            this.broadcast("game:phase", {
                phase: "playing",
                timer: this.state.timer
            } as onGamePhase);
        };

        const interval = this.clock.setInterval(() => {
            if (Array.from(this.state.players.values()).every(p => p.drumrollReady)) {
                interval.clear();
                moveToPlaying();
            }
        }, 300);
    }

    private doTimeout() {
        this.state.phase = "timeout";
        this.broadcast("game:phase", { phase: "timeout" } as onGamePhase);

        this.currentDelay = this.clock.setTimeout(() => {
            this.state.lobby = true;
            this.state.level = new Level();
            this.state.timer = 10;
            this.state.levelNo = 0;
            this.state.phase = "menu";
            this.broadcast("game:phase", { phase: this.state.phase } as onGamePhase);
        }, 2000);
    }
}