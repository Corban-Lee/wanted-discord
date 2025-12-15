import { colyseusSDK } from "./Colyseus";
import { DISCORD_CLIENT_ID, discordSDK } from "./DiscordSDK";

const authenticate = async () => {
    await discordSDK.ready();

    const { code } = await discordSDK.commands.authorize({
        client_id: DISCORD_CLIENT_ID,
        response_type: "code",
        state: "",
        prompt: "none",
        scope: [
            "identify",
            "guilds",
            "guilds.members.read",
            "rpc.voice.read"
        ]
    });

    const { data } = await colyseusSDK.http.post("/discord_token", {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code })
    });

    if (!data.access_token) {
        throw new Error("Didn't receive an `access_token`. Check your server-side secret and client id.");
    }

    await discordSDK.commands.authenticate({ access_token: data.access_token });

    return data;
}

export { authenticate }