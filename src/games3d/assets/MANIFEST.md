# Kautuka 3D Asset Manifest

All 3D assets in `src/games3d/` and `src/games/*/scene/` are **procedurally
generated in code** (R3F primitives: boxes, spheres, capsules, cones) or
synthesized audio (WebAudio). No external binary assets are shipped.

## Rationale

- Guarantees original IP — every character/creature is designed in-house.
- Zero licensing risk; no downloads; smallest possible bundle.
- Consistent stylized look across games.

## External assets (Nidrā)

GLB models in `public/assets/nidra/` — all **CC0 1.0 (public domain)**:

| File | Model | Source |
|------|-------|--------|
| `cat.glb` | Cat (animated) | Quaternius via poly.pizza/m/qKICY6xla2 |
| `mongoose.glb` | Fox (animated) | Quaternius Ultimate Animated Animals |
| `puppy.glb` | Shiba Inu (animated) | Quaternius Ultimate Animated Animals |
| `wolf.glb` | Wolf (animated) | Quaternius Ultimate Animated Animals |
| `ghost.glb` | Ghost (animated) | Quaternius via poly.pizza/m/Iip30bDHmu |
| `spider.glb` | Spider (animated) | Quaternius easy enemies pack |
| `bird.glb` | Bird (static) | Quaternius via poly.pizza/m/gYYC0gYMnw |
| `battery.glb` | Battery (static) | Quaternius survival pack |
| `rival_rogue.glb` | Rogue (animated) | KayKit Adventurers 1.0, pruned |
| `rival_mage.glb` | Mage (animated) | KayKit Adventurers 1.0, pruned |

Sources: https://quaternius.com · https://poly.pizza ·
https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0
KayKit files were pruned to locomotion clips (Idle/Walking_A/Running_A/
Jump_Idle/Death) via @gltf-transform.

## If external assets are added later

Record each entry here: file, source URL, author, license (CC0/CC-BY/etc.),
and attribution requirements. `AssetModel` in `assets/loader.tsx` loads GLTF
with automatic primitive fallback on failure.
