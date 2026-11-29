# World Links · 世界连线

Add portals and optional guest multiplayer to a Three.js world you already own. Your world stays on your domain, and your app keeps its renderer, first-person camera, controls and assets. Each participating world can run its own Cloudflare room.

把已经做好的 Three.js 世界连起来，不用迁移场景，也不用重写控制器。游客可以带着形象和昵称穿门；原本在线的话，抵达时自动尝试加入对方房间。

**This repository contains the SDK, the optional room server, and AI Skills for first-time deployment and integration. It does not contain the source scenes or assets of the public playtest.**

## Live demo / 在线演示

**[Explore Sky Hub / 试玩浮空枢纽](https://nexus.rockeymen.xyz/)**

Walk through a portal to visit another world, or select **Join Room** to try guest multiplayer.

走进传送门可以前往其他世界；点击「加入房间」可体验游客联机。

## Not online yet? / 还没部署？

Open your local site in an AI coding assistant and paste:

> Read https://github.com/rockeymen/world-links/blob/main/skills/deploy-world-cloudflare/SKILL.md and follow it to publish this project to a new Cloudflare Workers site in my account. Start with static hosting only.

> 读取 https://github.com/rockeymen/world-links/blob/main/skills/deploy-world-cloudflare/SKILL.md，帮我把当前本地项目部署到我自己的 Cloudflare。先只上静态网站，不开联机，不改域名。

The assistant builds and checks the site. If necessary, sign into Cloudflare to authorize Wrangler in your browser. You don't need a custom domain. [First-deploy Skill / 首次部署流程](skills/deploy-world-cloudflare/SKILL.md)

## Start with your AI coding assistant

Open your world’s project in your AI coding assistant and paste:

> Read https://github.com/rockeymen/world-links, starting with AGENTS.md and skills/world-links/SKILL.md. Add World Links to my existing Three.js world. Preserve my renderer, first-person view, movement, routes and deployment. If adding avatar exploration, use the shared third-person follow mode. Ask me for the doorway, destination, arrival point and avatar height if you cannot infer them. Start with solo portal travel. Add multiplayer only if I opt in, and verify in two independent browser sessions.

中文可以直接说：

> 阅读 https://github.com/rockeymen/world-links 的 AGENTS.md 和接入 Skill。把世界连线接入我的 Three.js 世界，保留现有画面、第一人称视角、移动和路由；如果加入角色游览，默认用共用的第三人称跟随模式。先接单人传送门；联机先问我，要部署到我自己的 Cloudflare 账户。最后用两个浏览器会话验证。

- [Integrate into an existing world / 开发者接入文档](docs/integrate.md)
- [Optional Cloudflare multiplayer / 自托管联机](docs/cloudflare.md)
- [AI integration Skill / AI 接入流程](skills/world-links/SKILL.md)
- [Upgrade and verify existing worlds / 改版回归检查](skills/world-links/references/upgrade-and-verify.md)
- [Set the player movement area / 设置角色活动范围](docs/movement-bounds.md)

## What works today

- Travel between explicitly configured HTTPS worlds. The optional [public registry](registry/worlds.json) can be fetched via GitHub Raw; portals do not require it or a central login.
- Carry a temporary guest nickname, avatar and language choice through portals. Each destination chooses the arrival point.
- Optional in-room position and animation sync, and short text messages. WebRTC can send movement directly; WebSocket relays when direct connection is unavailable. Chat and signaling go through the room.
- A world sets its own seat limit. A full or unreachable room leaves the player in solo mode.
- Two prebuilt stick-figure avatars and an optional basic controller. Existing movement does not need to be replaced.

This is a developer preview, not a production public-chat service. No verified identity, account login, history, centralized submission, moderation service, managed TURN, or support for non-Three.js engines is included.

## License

[BSD 3-Clause](LICENSE) for the code and documents in this repository. Three.js is a separate dependency under its own license. External worlds and their assets remain with their respective owners.
