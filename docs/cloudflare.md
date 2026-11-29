# Optional room on your own Cloudflare account

One Worker and its SQLite-backed Durable Object per world. The world itself can remain static. Under the project's repository root:

1. Inspect [the current Cloudflare Durable Objects pricing and quotas](https://developers.cloudflare.com/durable-objects/platform/pricing/). Start with the Free plan and a low seat limit. Do not change plans just to use the toolkit.
2. In `cloudflare/wrangler.toml`, choose a unique Worker name, set `WORLD_ORIGIN` to the exact HTTPS origin serving the scene, and keep `WL_MAX_PLAYERS = "2"` for the first test. Each world independently permits 1–10 seats. This is not a guarantee that the higher caps are supported by the user's network or quota.
3. In the author's signed-in CLI session, run `npx wrangler deploy --dry-run --config cloudflare/wrangler.toml`. After approving the target account and plan, run the same command without `--dry-run`. Set the host's SDK `roomURL` to `wss://YOUR-WORKER.../room`.
4. Test one guest, then a second guest on separate browser sessions. Validate movement and text. A third guest must remain solo with the default limit. Stop the room or use the wrong origin to check solo fallback; don't modify an unrelated live service.

The room limits seats, duration (default/max 30 minutes), and accepted relay pose rate. These are app controls, **not a cost cap or provider-quota meter**. WebSockets currently use a non-hibernating implementation. Traffic and connected time can use account-wide quotas; monitor the account and deploy dormancy, stronger throttling, and moderation before a public launch. An Origin check helps with browser cross-origin requests; it is not authentication or proof that a request came from a trusted client. Don't store personal or sensitive data in pilot chat. There is no managed TURN. With no ICE servers configured, direct WebRTC may fail outside a shared network; movement then uses the room relay, while chat always uses WebSocket.

For multiplayer communication, choose one [room mode](communication.md) and set the same mode in the frontend. The Worker defaults to preset phrases.
