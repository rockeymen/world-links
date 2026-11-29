---
name: world-links
description: Connect an existing Three.js browser world to another HTTPS world with a portal. Optionally self-host guest multiplayer in the world's Cloudflare account. Preserve host scene, renderer, camera and controls.
---

1. Inspect the host project. Find the entry point, Three.js version, scene, camera, render loop, authoritative player pose, coordinates, spawn/teleport API, routing and deployment config. Do not generate a replacement world.
2. Ask about missing product decisions: what other world to link to, where to place the door, arrival location and facing, avatar height in scene units, solo or optional multiplayer. Resolve reversible details using the existing scene conventions.
3. Read [the integration guide](../../docs/integrate.md). Install the pinned package, or copy the SDK modules with their license and resolve the `three` import with the host's dependency. Add a portal trigger with a release/rearm edge. Consume the transfer before the router, preserve host URL state, and choose a safe exit owned by the destination. Keep ordinary links solo.
4. Validate solo first. Cross the real portal in both directions. Enter from a normal URL, refresh, try Back/Forward, and verify names, appearance, arrival facing, movement, and no bounce. If the other world is not integrated, test the one-way link and state that it will not consume visitor metadata.
5. If the author opts in, read [Cloudflare multiplayer](../../docs/cloudflare.md). Deploy one Worker in the author's account, set the exact world origin, keep two seats initially, and confirm the current plan and official quota. Do not assume Free means unlimited or deploy paid services without approval. Never commit credentials.
6. Wire join and leave controls, `onState` status and the localized full/offline fallback. Use the host render loop to pass the local pose. Display chat as text, never HTML. Verify with two distinct browser sessions, then test the third visitor, switch worlds while online, and disconnect the room without unexpectedly moving the local player.
7. Report changes, deployment URL/configuration if authorized, and exactly which steps ran. Do not claim cross-network direct WebRTC from a same-device test.
