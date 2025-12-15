import config from "@colyseus/tools";
import { logger } from "@colyseus/core";
import { monitor } from "@colyseus/monitor";
import { playground } from "@colyseus/playground";
import { JWT } from "@colyseus/auth";
import express from "express";

import { Request, Response } from "express";
import { WantedGame } from "./rooms/WantedRoom";
import { cleanExpiredLogFiles, logger as mainLogger } from "./log";

const IS_PROD = process.env.NODE_ENV === "production";

const discordTokenEndpoint = async (req: Request, res: Response) => {
    logger.debug("Discord authentication with code");

    if (req.body.code === "mock_code" && !IS_PROD) {
        const user = {
            id: Math.random().toString(36).slice(2, 10),
            username: `User ${Math.random().toString().slice(2, 10)}`
        }
        res.send({ access_token: "mocked", token: await JWT.sign(user), user });
        return;
    }

    try {
        const response = await fetch("https://discord.com/api/oauth2/token", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: new URLSearchParams({
                client_id: process.env.DISCORD_CLIENT_ID,
                client_secret: process.env.DISCORD_CLIENT_SECRET,
                grant_type: "authorization_code",
                code: req.body.code
            })
        });

        const { access_token } = await response.json();

        logger.debug(`Got back an access token?: ${!!access_token}`);

        const user = await (await fetch("https://discord.com/api/users/@me", {
            method: "GET",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                "Authorization": `Bearer ${access_token}`
            }
        })).json();

        logger.debug(`Got user data for ${user.username}`);

        res.send({
            access_token,
            token: await JWT.sign(user),
            user
        });

    } catch (error: any) {
        res.status(400).send({ error: error.message })
    }
}

export default config({
    initializeGameServer: server => {
        server.define("wanted_game", WantedGame).filterBy(["channelId"]);
    },

    initializeExpress: app => {
        app.use(express.json({ limit: "100kb" }));
        app.use(express.urlencoded({ extended: true }));

        app.post("/discord_token", discordTokenEndpoint);

        if (!IS_PROD) {
            app.use("/", playground());
        }

        app.use("/monitor", monitor());
    },

    beforeListen: () => cleanExpiredLogFiles(),

    options: { logger: mainLogger, greet: false }
});