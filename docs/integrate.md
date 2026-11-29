# Integrate into your existing world

From the host repository, install the tested snapshot:

```sh
npm install github:rockeymen/world-links#v0.2.3
```

Keep a single Three.js version in the host. For a static no-build host, copy the `sdk` directory and `LICENSE` instead and use the host's import map for `three`. No default renderer, controls, world assets, global CSS, or accounts are installed.

## Minimal wiring

The example extends a host that already provides `scene`, `frame(dt)`, `readPlayerPose()`, `placePlayer()`, and `startWorld()`. Replace the placeholder URL and positions with real values. Run `consumeArrival()` in the entry point **before** creating any hash router.

```js
import {
  consumeArrival, createPortal, mountWorldLinks, portalArrival
} from 'world-links';

const arrival = consumeArrival();
const destination = { url: 'https://partner.example/world/#scene', name: 'Partner world' };
const roomURL = null; // To enable: 'wss://my-world-room.example/room'
const links = mountWorldLinks({
  scene, arrival, avatarHeight: 1.72,
  roomURL,
  onState: state => updateYourJoinUI(state),
  onChat: ({text, avatar, profile}) => showYourTextBubble({text, avatar, profile})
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

`links.profile` gives the sanitized nickname and avatar; apply this to your local character or use `createAvatar()` / `createController()` if you don't already have one. `setProfile({nickname,avatar})` sends changes to the room. Presets are `stick-a` and `stick-b`. `onChat` receives plain user text; render it using `textContent`, use existing UI or project the remote Three.js object above the avatar, and set a display timeout. For SPA teardown call `links.dispose()`; clean up host listeners and the portal objects from the scene. For page navigation, close active connections on `pagehide`; if you support a back-forward cache restore, deliberately restore only a connection that was active before navigation.

The built-in portal is axis-aligned and tests its aperture at sampled positions. For rotated doors or high-speed movement, use your existing collision or sweep logic instead of `door.contains`. Never place a destination spawn inside the trigger. No shared inventory, voice chat, or global player identity is provided.

### Tour mode and the host default

The SDK is headless; it does not take over the host camera or DOM. If you offer avatar tours, ask the site owner whether direct visits start in the original site or in avatar tour mode, and whether visitors can switch or the site is always in tour mode.

```js
import { consumeArrival, createTourMode } from './sdk/index.mjs';
const arrival = consumeArrival(); // before the router
const tour = createTourMode({
  arrival,
  defaultHudExpanded: false, // a direct visit starts in the original site
  allowTourToggle: true,     // false = tour-only, with no Exit tour button
  onChange(active) {
    if (active) enterAvatarTour(); // host supplies the avatar, UI and controls
    else restoreOriginalSite();   // restore the host camera, UI and controls
  }
});
// Render Start tour / Exit tour only when tour.canToggle is true.
// Call tour.enter() or tour.exit() from those controls.
```

A portal or Worlds menu navigation must use `createTravelURL`, not an unadorned URL. A valid handoff always starts in tour mode and carries the selected avatar. Joining or leaving multiplayer is independent of this switch. A handoff is not authentication.

The [public world directory](../registry/worlds.json) is available over [GitHub Raw](https://raw.githubusercontent.com/rockeymen/world-links/main/registry/worlds.json) using an unauthenticated browser GET. Use the bundled directory or the Cloudflare mirror as a fallback if Raw is unavailable. The versioned JSON lists world IDs, names, entrance URLs, and public cover URLs, not room credentials or user data.
