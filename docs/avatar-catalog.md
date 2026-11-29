# Shared avatar directory

The shared [directory](../registry/avatars.json) is served from GitHub Raw. Each entry points to one small, versioned JSON model under [registry/avatars](../registry/avatars/). Models are numeric Three.js shape recipes; never load remote scripts, HTML or data supplied by a visitor. This SDK reads the World Links catalog only; a namespaced ID from another repository is preserved, but does not cause a network request. Add support for another catalog deliberately in the host before resolving its IDs.

- A permanent ID is `https://github.com/rockeymen/world-links#stick-a`. Keep it stable even if the label or file version changes. Add new entries and files to introduce more characters. Do not overwrite a published model version.
- A model defines a head, torso outline, limb proportions and color, plus one of the supported animation profiles. Colors and names in the catalog are picker metadata. The rendering scale is chosen by each world.
- New portal links carry the full ID in the `aid` fragment and a legacy `a` fallback. Older built-in aliases remain readable. The room transports IDs as data, not executable content. Deploy room and client together for end-to-end support of new identities; older rooms might revert unknown IDs to a built-in.
- Start with `BUILTIN_AVATARS` and refresh the directory asynchronously. Show at most six cards before the picker scrolls; do not limit the number of available cards to six. Use the default renderer while the chosen model is loading, or if the catalog or file can't be loaded. The same page coalesces requests for the same file for local and remote players.
- GitHub Raw is fetched anonymously with standard HTTP caching. The browser can reuse cached downloads within a storage partition, but different top-level sites can have isolated caches.

```js
import {sharedAvatars, createCatalogAvatar} from 'world-links';

const entries = await sharedAvatars.refresh(); // use built-ins immediately in the actual picker
const actor = createCatalogAvatar({library: sharedAvatars});
actor.setStyle(entries[0].id);
// Pass avatarLibrary: sharedAvatars to mountWorldLinks() for remote actors.
```

Call `actor.animate(time, state)` from the host render loop and `actor.dispose()` when removing it. Hosts using the original SDK renderer can keep it; that renderer falls back to its built-in avatars.
