<p align="center">
    <img src="apps/client/public/images/game_poster.png">
    <h1 style="text-align: center;">WANTED!</h1>
</p>

> It's easy to get lost in a crowd! Find the one who disappeared and touch him. There he is!

This is an hobby project effort to make a Typescript version of the original 'Wanted!' mini-game from Super Mario 64 Ds, and New Super Mario Bros Ds for Discord, playable through voice channels with your friends.

# Installation

## Building with docker

### Network

```Shell
docker network create wanted-network
```

### Docker Compose

```Shell
cd docker
docker-compose up -d --build
```

### Dockerfiles

#### The Client Dockerfile

```Shell
docker build -f apps/client/Dockerfile -t wanted-discord-client .
docker run -d \
    --name wanted-client \
    --network wanted-network \
    -e SERVER_HOST=wanted-discord-server \
    -e SERVER_PORT=2567 \
    -e CLIENT_PORT=4173 \
    -e DISCORD_CLIENT_ID= \
    -e DISCORD_CLIENT_SECRET= \
    -e NODE_ENV=production \
    wanted-discord-client
```

#### The Server Dockerfile

```Shell
docker build -f apps/server/Dockerfile -t wanted-discord-server .
docker run -d \
    --name wanted-server \
    --network wanted-network \
    -e HOST=localhost \
    -e PORT=2567 \
    -e JWT_SECRET= \
    -e DISCORD_CLIENT_ID= \
    -e NODE_ENV=production \
    wanted-discord-server
```

# License

CC0 1.0 Universal

I have chosen this license to relinquish all ownership claims over original content in this project while preventing others from claiming copyright over it.

In short, you are free to **use**, **modify** and **distribute the original content** of this repository as you wish, but you may **not enforce your own copyright over it**.

> [!CAUTION]
> Some content in this project may belong to others and is **not covered by this license**.
>
> Please respect the copyright of the original creators - The legal system enforces intellectual property claims without regard for consent or philosophy.

[Read the full license here](LICENSE).
