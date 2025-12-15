import { CUTOFF_COLUMNS } from "./layouts/cutoff";


export enum ActorType {
    MARIO = "mario",
    LUIGI = "luigi",
    WARIO = "wario",
    YOSHI = "yoshi"
}

export enum LevelLayout {
    GRID = "grid",
    SCATTER = "scatter",
    MOVING = "moving",
    CUTOFF = "cutoff",
    ELEVATOR = "elevator",
}

export type LevelGenOptions = {
    count: number;
    layout: LevelLayout;
    types?: ActorType[];
    columns?: number;
    areActorsUnique?: boolean;
    forceWantedType?: ActorType;
    bouncing?: boolean;
    waving?: boolean;
}

export function getLevelOptions(levelNumber: number): LevelGenOptions {

    // debug
    return {
        count: 4,
        columns: 2,
        layout: LevelLayout.MOVING,
        waving: true,
        // bouncing: true,
        areActorsUnique: true
    }

    switch (levelNumber) {
        case 0:
            return {
                count: 4,
                layout: LevelLayout.GRID,
                areActorsUnique: true,
                columns: 2
            }

        case 1:
            return {
                count: 16,
                layout: LevelLayout.GRID,
                columns: 4
            }

        case 2:
            return {
                count: 48,
                layout: LevelLayout.GRID,
                columns: 8
            }

        case 5:
            return {
                count: 48,
                layout: LevelLayout.ELEVATOR,
                columns: 8
            }

        case 3:
        case 4:
        case 6:
        case 7:
        case 8:
            return {
                count: 96,
                layout: LevelLayout.SCATTER,
                columns: 12
            }

        case 9:
            return {
                count: CUTOFF_COLUMNS,
                layout: LevelLayout.CUTOFF,
                forceWantedType: ActorType.LUIGI
            }

        default:
            const bounceWaveMetric = Math.random();
            return Math.random() > 0.5
                ? {
                    layout: LevelLayout.SCATTER,
                    count: 117,
                    columns: 13
                }
                :
                {
                    layout: LevelLayout.MOVING,
                    count: 117,
                    columns: 13,
                    bouncing: bounceWaveMetric > 0.7,
                    waving:  bounceWaveMetric < 0.3
                }
    }
}