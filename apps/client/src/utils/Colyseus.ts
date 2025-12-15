import { Client } from "colyseus.js";

import { isEmbedded } from "./DiscordSDK";

export const colyseusSDK = new Client(isEmbedded ? "/" : "/colyseus");
