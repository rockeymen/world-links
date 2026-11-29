# World Links

**English** · [简体中文](README.zh-CN.md)

Add portals and optional guest multiplayer to a Three.js world you already own. Your world stays on your domain, and your app keeps its renderer, first-person camera, controls and assets. Each participating world can run its own Cloudflare room.

**This repository contains the SDK, the optional room server, and AI Skills for first-time deployment and integration. It does not contain the source scenes or assets of the public playtest.**

## Live demo

**[Explore Sky Hub](https://nexus.rockeymen.xyz/)**

Walk through a portal to visit another world, or select **Join Room** to try guest multiplayer.

## Not online yet?

Open your local site in an AI coding assistant and paste:

> Read https://github.com/rockeymen/world-links/blob/main/skills/deploy-world-cloudflare/SKILL.md and follow it to publish this project to a new Cloudflare Workers site in my account. Start with static hosting only.

The assistant builds and checks the site. If necessary, sign into Cloudflare to authorize Wrangler in your browser. You don't need a custom domain. [First-deploy Skill](skills/deploy-world-cloudflare/SKILL.md)

## Start with your AI coding assistant

Open your world’s project in your AI coding assistant and paste:

> Read https://github.com/rockeymen/world-links, starting with AGENTS.md and skills/world-links/SKILL.md. Add World Links to my existing Three.js world. Preserve my renderer, first-person view, movement, routes and deployment. If adding avatar exploration, use the shared third-person follow mode. Ask me for the doorway, destination, arrival point and avatar height if you cannot infer them. Start with solo portal travel. Add multiplayer only if I opt in, and verify in two independent browser sessions.

**Make it yours.** You or your AI can adjust the avatar height, move a portal, or change its destination URL. After changing a portal, test that it is reachable and that it leads to the intended world.

**List your world (optional).** Email [rockeymen@gmail.com](mailto:rockeymen@gmail.com) with your world’s name, public HTTPS URL, and a cover image you can share. Without a listing, the direct URL, configured portals, and any enabled multiplayer still work. Your world just won’t appear in the shared **Worlds** directory.

- [Integrate into an existing world](docs/integrate.md)
- [Optional Cloudflare multiplayer](docs/cloudflare.md)
- [AI integration Skill](skills/world-links/SKILL.md)
- [Upgrade and verify existing worlds](skills/world-links/references/upgrade-and-verify.md)
- [Set the player movement area](docs/movement-bounds.md)

- [Avatar directory and model format](docs/avatar-catalog.md)

## What works today

- Travel between explicitly configured HTTPS worlds. The optional [public registry](registry/worlds.json) can be fetched via GitHub Raw; portals do not require it or a central login.
- Carry a temporary guest nickname, avatar and language choice through portals. Each destination chooses the arrival point.
- Optional in-room position and animation sync, and five preset phrases. WebRTC can send movement directly; WebSocket relays when direct connection is unavailable. Preset phrases and signaling go through the room.
- A world sets its own seat limit. A full or unreachable room leaves the player in solo mode.
- Two prebuilt stick-figure avatars and an optional basic controller. Existing movement does not need to be replaced.

This is a developer preview, not a production public-chat service. No verified identity, account login, history, automated directory submission, moderation service, managed TURN, or support for non-Three.js engines is included.

See [preset room communication](docs/communication.md).

## License

[BSD 3-Clause](LICENSE) for the code and documents in this repository. Three.js is a separate dependency under its own license. External worlds and their assets remain with their respective owners.
