# Integrate into your existing world

From the host repository, install the current preset-only toolkit (the lockfile records the resolved commit):

```sh
npm install github:rockeymen/world-links#main
```

Keep a single Three.js version in the host. For a static no-build host, copy the `sdk` directory and `LICENSE` instead and use the host's import map for `three`. No default renderer, controls, world assets, global CSS, or accounts are installed.

## Minimal wiring

The example extends a host that already provides `scene`, `frame(dt)`, `readPlayerPose()`, `placePlayer()`, and `startWorld()`. Replace the placeholder URL and positions with real values. Run `consumeArrival()` in the entry point **before** creating any hash router.

```js
import {
  consumeArrival, createPortal, mountWorldLinks, portalArrival, phraseText
} from 'world-links';

const arrival = consumeArrival();
const destination = { url: 'https://partner.example/world/#scene', name: 'Partner world' };
const roomURL = null; // To enable: 'wss://my-world-room.example/room'
const links = mountWorldLinks({
  scene, arrival, avatarHeight: 1.72,
  roomURL,
  onState: state => updateYourJoinUI(state),
  onPhrase: ({phrase, avatar, profile}) => showYourTextBubble({text: phraseText(phrase, "en"), avatar, profile})
});
const door = createPortal({ scene, world: destination, position: [8, 0, 2] });

// Only accept names of registered reciprocal doors; never take coordinates from the URL.
if (arrival?.fromPortal === 'partner-world') {
  const {spawn, spawnYaw} = portalArrival(door.trigger, {side: -1});
  placePlayer(spawn, spawnYaw);
}
if (roomURL && arrival?.joinMultiplayer) links.connect();
window.addEventListener('pagehide', () => links.leave());
joinButton.onclick = () => links.connect();
leaveButton.onclick = () => links.leave();
let inside = false, elapsed = 0;
function frame(dt) {
  const pose = readPlayerPose(); // {x,y,z,yaw,state}; feet, radians, idle/walk/run/jump
  door.tick(elapsed += dt);
  const crossing = door.contains(pose);
  if (crossing && !inside) links.travel(destination, {fromPortal: 'my-world'});
  inside = crossing;
  links.update(pose, dt);
  // Existing renderer still owns rendering and the camera.
}
startWorld(frame);
```

Use your own destinations and allowlist. B must also add World Links to read visitor information; a normal site still navigates, but can't restore the guest appearance or join a room. The package restores the original URL fragment after consuming its handoff, for destinations with fragment routers. The metadata is a visual preference and requested mode, not authentication. Do not put secrets in any URL.

`links.profile` gives the sanitized nickname and avatar; apply this to your local character or use `createAvatar()` / `createController()` if you don't already have one. `setProfile({nickname,avatar})` sends changes to the room. Presets are `stick-a` and `stick-b`. For [room communication](communication.md), use `onPhrase` for the five supported preset phrases. Free text is not supported. Render text using `textContent`, use existing UI or project the remote Three.js object above the avatar, and set a display timeout. For SPA teardown call `links.dispose()`; clean up host listeners and the portal objects from the scene. For page navigation, close active connections on `pagehide`; if you support a back-forward cache restore, deliberately restore only a connection that was active before navigation.

The built-in portal is axis-aligned and tests its aperture at sampled positions. For rotated doors or high-speed movement, use your existing collision or sweep logic instead of `door.contains`. Never place a destination spawn inside the trigger. No shared inventory, voice chat, or global player identity is provided.

### Initial panel visibility

The SDK is headless. Ask the owner whether the World Links panel should start expanded or folded for direct visits, then use `initialHudExpanded({ arrival, defaultHudExpanded })`. Consume the arrival before the host router. Use `createTravelURL` for both portals and the Worlds menu: a valid handoff carries the selected avatar and always opens the panel. Folding or expanding the panel changes only the UI; do not change the host's camera, avatar, controls, or multiplayer membership. A handoff is not authentication.

The [public world directory](../registry/worlds.json) is available over [GitHub Raw](https://raw.githubusercontent.com/rockeymen/world-links/main/registry/worlds.json) using an unauthenticated browser GET. Use the bundled directory or the Cloudflare mirror as a fallback if Raw is unavailable. The versioned JSON lists world IDs, names, entrance URLs, and public cover URLs, not room credentials or user data.

### Third-person camera zoom

The optional SDK controller supports mouse wheel, trackpad scrolling/pinch, and two-finger touch on the scene canvas. Its third-person default bounds are `zoomMin: 1.35` and `zoomMax: 5.8` in multiples of avatar height; obstacle avoidance still takes precedence. First-person mode ignores camera zoom. Set `touch-action: none` on the interactive scene canvas (not the whole page) so the browser does not take over the scene’s two-finger gesture. Keep a host's existing camera implementation when integrating into an established world.
