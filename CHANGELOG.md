# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

## [0.1.0](https://gitea.cor.bz/corbz/wanted-discord/compare/v0.0.3...v0.1.0) (2025-12-13)


### Features

* add winston logger ([8717781](https://gitea.cor.bz/corbz/wanted-discord/commit/87177818e653d952a57714920b1dbd0ae5f14dfa))
* Better difficulty tweaks ([aa9b124](https://gitea.cor.bz/corbz/wanted-discord/commit/aa9b1247277b3f90dc8e035bc6d1b6d47cb64cfc))
* bouncing logic ([293f923](https://gitea.cor.bz/corbz/wanted-discord/commit/293f923272107dca5a17189e207755a4be24f8f2))
* docker deployment support [#26](https://gitea.cor.bz/corbz/wanted-discord/issues/26) ([f3d5c6b](https://gitea.cor.bz/corbz/wanted-discord/commit/f3d5c6b266b366f233bd1e3eb49fd2acd40be792))
* encourage hardware acceleration with popup ([b4408ba](https://gitea.cor.bz/corbz/wanted-discord/commit/b4408ba304f09faa539a6408a7e89a052f4d88b7))
* Implement propper wave logic. ([fb052bb](https://gitea.cor.bz/corbz/wanted-discord/commit/fb052bb77935816e26fc270072c9a70dfc9f3235))
* layout manager auto orientation for desktop & mobile ([3fc5ac3](https://gitea.cor.bz/corbz/wanted-discord/commit/3fc5ac33657f2bd7db6cfcd4a685ef394dbd6e3c))
* levels with moving actors ([b1f1f37](https://gitea.cor.bz/corbz/wanted-discord/commit/b1f1f37abc8eaebef39c7130b1ab2dd11debe9e2))
* play as mock user in the browser for easy development ([107a4c5](https://gitea.cor.bz/corbz/wanted-discord/commit/107a4c59ecf4e58719863fcfac24596282819fe7))


### Bug Fixes

* issue with starting levels in production ([61be2a2](https://gitea.cor.bz/corbz/wanted-discord/commit/61be2a2c3584622a20ab4c0e7d41b5f2f0b92b36))
* randomly choose actor 'caught' sound instead of playing the first one every time ([d270827](https://gitea.cor.bz/corbz/wanted-discord/commit/d270827acd67723deaf1bf5a58b6637df441fd36))
* wanted actor will be correctly positioned on timeout ([e40fbb8](https://gitea.cor.bz/corbz/wanted-discord/commit/e40fbb83a929bf96099ab09e5a6f3bd7061f0716))

### [0.0.3](https://gitea.cor.bz/corbz/wanted-discord/compare/v0.0.2...v0.0.3) (2025-11-07)


### Features

* accurate top screen menu ([7afdc4a](https://gitea.cor.bz/corbz/wanted-discord/commit/7afdc4ad0a942de52e69585050060738a3a96b79))
* custom visual debugger tool ([0519461](https://gitea.cor.bz/corbz/wanted-discord/commit/0519461fbaa1178b0d2991887af40440bf8a7918))
* Difficulty increases sooner, games should be harder ([f777d36](https://gitea.cor.bz/corbz/wanted-discord/commit/f777d362d2b5b864de9c33d1103f903f0b908f1e))
* functional game mode buttons ([bdfbd01](https://gitea.cor.bz/corbz/wanted-discord/commit/bdfbd01fa61ab8cd2c14f718093b9cfbf7f18de9))
* moving spotlight during drumroll ([361c248](https://gitea.cor.bz/corbz/wanted-discord/commit/361c248f3128f297909e0990b3a82f611052cb4f))
* score graphics above clicked actors [#16](https://gitea.cor.bz/corbz/wanted-discord/issues/16) ([6767f48](https://gitea.cor.bz/corbz/wanted-discord/commit/6767f48fd81f098c55af7a72a84b086577581057))
* server tracks the current level ([ea1c98f](https://gitea.cor.bz/corbz/wanted-discord/commit/ea1c98f407300cacd5ff46cbc08853c30bb2b04d))
* spotlight zoom out on rightchoice state ([1268ae0](https://gitea.cor.bz/corbz/wanted-discord/commit/1268ae07a9c2e204ac8761610438f739dee7412f))


### Bug Fixes

* clamp actor score text position within game screen ([bd0382b](https://gitea.cor.bz/corbz/wanted-discord/commit/bd0382ba05b18ef205280bcd8f78a3b823b11d8a))
* remove redundant `uniqueCandidates` flag ([09e5f7d](https://gitea.cor.bz/corbz/wanted-discord/commit/09e5f7d80e99c692c609608a4c43c31582a62340))

### [0.0.2](https://gitea.cor.bz/corbz/wanted-discord/compare/v0.0.1...v0.0.2) (2025-11-01)


### Features

* actor objects instead of using actorId everywhere ([3eac665](https://gitea.cor.bz/corbz/wanted-discord/commit/3eac6657828089a1953bb30db64949374efe09f2))


### Bug Fixes

* correct bgm music plays when entering/exiting menu state ([b0d5934](https://gitea.cor.bz/corbz/wanted-discord/commit/b0d5934ddcdb6ef66c07414c55c91db1fd660695))
* mp sync issues with new level refactor ([eae6382](https://gitea.cor.bz/corbz/wanted-discord/commit/eae6382f41885dd5b4af8ce4e1c71820b664eb3b))
* not enough holes or no holes at all in certain levels ([ca0cc3f](https://gitea.cor.bz/corbz/wanted-discord/commit/ca0cc3f4b5e7dde57da80e2a1b5a77839dbb963b))
* timer not updating incrementally for non-host clients ([797df4d](https://gitea.cor.bz/corbz/wanted-discord/commit/797df4d9e06d773389fa7862121bdd1c97d9c1d2))

### 0.0.1 (2025-10-23)


### Bug Fixes

* [#10](https://gitea.cor.bz/corbz/wanted-discord/issues/10) ([8a41562](https://gitea.cor.bz/corbz/wanted-discord/commit/8a415622d186cb273e2eee4a5b80ae34e0e14ba3))
* [#11](https://gitea.cor.bz/corbz/wanted-discord/issues/11) ([0e391a3](https://gitea.cor.bz/corbz/wanted-discord/commit/0e391a3045a2c939cdd8484a3ab02edc3d1f7431))
