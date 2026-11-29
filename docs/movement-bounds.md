# Set the player's movement area / 设置角色活动范围

Before preview or deployment, ask the author:

> 角色可以在哪些区域走动？要我根据场景先自动划一版、你预览后修正，还是由你指定边界和禁入区？
>
> Should I propose the playable area from the scene for you to review, or would you rather specify the boundaries and off-limits areas?

This is the area the avatar can reach, not the camera zoom range or a multiplayer setting.

## 1. Inspect, then propose or accept author input

- **Reuse existing rules first.** Find the player controller, navigation mesh, collision layers, level bounds and spawn points. If the world already has safe boundaries, present them to the author and preserve them unless they request changes.
- **AI proposal.** Start from ground or platforms that the player can actually reach from the spawn and portal arrivals. Exclude decoration, skyboxes, inaccessible floors, water that is not traversable, holes and drop-offs. Use a rectangle only for a simple flat area; use the host's navmesh, regions with exclusions, or boundary colliders for irregular or multi-level worlds. Do not use the bounding box of the entire scene. If walkable surfaces are ambiguous, ask the author to mark them rather than guessing.
- **Author input.** Accept marked-up screenshots with landmarks, world-space coordinates, a named mesh, or existing navigation data. Translate that into the host's coordinate system and confirm any ambiguous scale, height or floor. Show the author a top-down overlay or boundary preview, including spawn and arrival points. Keep the geometry or configuration editable and tell the author where to adjust it.

## 2. Enforce inside the host movement system

Use the existing controller or physics system, not a second independent controller. Account for the avatar footprint and vertical clearance. Preserve intended walking, jumping, slopes and stairs. A boundary shouldn't trap a character, let it escape during a fast movement or jump, or move it to another floor. Choose a safe recovery point if the host allows falling. Preserve the arrival pose and facing, and keep arrival points away from both the boundary and the return portal's activation region. Apply the same rules to solo and multiplayer local movement; this is not server-side anti-cheat.

## 3. Verify before publishing

Walk and sprint into representative borders, corners and forbidden areas; jump near an edge and check recovery if applicable. Test direct spawn, every configured portal arrival, stairs or multiple levels, and both keyboard and touch controls when supported. Check legitimate routes still work. Show the author the preview and any uncertain edges, apply corrections, then repeat the affected checks. Do not silently alter a live world's movement limits in a hosting-only request; report unresolved changes separately.
