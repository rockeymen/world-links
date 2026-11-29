# World Links integration entry point
If the owner's site has never been hosted, follow [the first-deploy Skill](skills/deploy-world-cloudflare/SKILL.md). This works with or without the SDK and does not enable multiplayer.
When integrating into an existing Three.js world, read [the integration Skill](skills/world-links/SKILL.md) and [the integration guide](docs/integrate.md) first.
Keep the host's renderer, camera, movement, physics, scene graph, framework and deployed URL structure. Use the host's single Three.js dependency. Add only one portal and a reciprocal destination in the initial change. Ask for approval before deploying Cloudflare resources or selecting paid services; never request credentials in chat, embed them in client assets, or commit them. Preserve existing CSS/layout. Run actual two-world browser checks and report what was not verified.
This repo must not gain private scenes, screenshots, bundled third-party code, tokens, or real account configuration.
