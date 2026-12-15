# Luxury Corporate Pavilion

`HallScene.tsx` selects `LuxuryCorporateStall` for the configured stall IDs and controls each stall's facing direction. The existing templates use a +Z front; the wrapper adapts the native builder's -Z front with `rotationY - Math.PI`. `StallBlock` remains responsible for world placement. The pavilion contains architecture, reception and branding; furniture appears only when GLB paths are configured.

## Files

New files in this directory:

- `LuxuryCorporatePavilion.ts`: native builder, owned-resource disposal, local/world bounds and cost inspection.
- `LuxuryCorporateStall.tsx`: React scene integration and shared GLB loading.
- `luxuryCorporateConfig.ts`: all branding, palette, texture, screen, and furniture settings.
- `architecture.ts`: platform, canopy, pillars, instanced slats, screen, reception counter.
- `modelAssets.ts`: optional cached GLB adaptation and budget checks. Procedural furniture and `furniture.ts` have been removed.
- `branding.ts`: fitted canvas typography, configurable logo and front-facing panels.
- `materials.ts`: static textures, unlit materials, geometry batching, resource ownership.
- `types.ts`, `index.ts`: public configuration types and exports.
- `README.md`: this guide.

`LuxuryCorporateStall.tsx` in this directory connects the native builder to the scene and the shared GLB cache. `scripts/validate-luxury-pavilion.mjs` provides an isolated browser preview and validation.

## Customization

Edit `luxuryCorporateConfig.ts`:

| Setting | Purpose |
| --- | --- |
| `branding.companyName` | Fascia and reception company name; long names automatically fit. |
| `branding.tagline` | Tagline beneath the fascia name. |
| `branding.logoPath` | Local image URL replacing the gold monogram; `null` uses the reference-inspired placeholder. |
| `colors` | Ivory, gold, wood, floor, LED and screen-bezel colors; furniture/foliage palette entries remain reserved for future customization. |
| `textures.floorPath`, `textures.woodPath` | Optional image URLs; `null` uses static procedural marble/wood. Loading failures retain the procedural texture. |
| `screen.imagePath`, `screen.videoPath` | Optional screen image or video; video takes priority. Both `null` leaves the screen blank in `colors.bezel`. |
| `furniture[].modelPath` | Optional GLB path; `null` renders nothing. All default slots are empty. |
| `furniture[].type` | `chair`, `sofa`, `table`, or `plant`. |
| `furniture[].position` | Local `[x, y, z]`; Y is measured above the 0.10 m platform top. |
| `furniture[].rotation` | Local Euler `[x, y, z]` in radians. |
| `furniture[].scale` | Per-axis scale after automatic model fitting. |
| `furniture[].visible` | Toggle the item. |
| `performance` | Per-model triangle/material-group limits. Total imported models also have a six-draw-call allowance. |

Paths are public URLs such as `/models/exhibition/custom-chair.glb`, not filesystem paths. To add furniture later, set the slot's `modelPath`, keep `visible: true`, and adjust its `position`, `rotation` and `scale`. No architecture changes are needed. Furniture models use the same `useGLTF` cache and Draco setup as `ExpoModel`. Model bounds are centered, grounded and fitted to the furniture envelope before applying the configured transform. Unsupported, failed, over-budget, or out-of-bounds imports leave the slot empty. There are no procedural chairs, tables, plants or rugs. Models are static: animated/skinned models and models containing lights are rejected. Cloned unlit materials retain base textures, alpha masks, vertex colors, sidedness and opacity. Cached original geometry, textures and materials are never mutated or disposed by the pavilion.

The existing assets were inspected: `expoplant.glb` has 282,619 triangles, `longchair.glb` 279,556, `plantchair.glb` 291,378, and `sofa.glb` 20,004. These exceed the default 3,000-triangle per-model budget; use optimized GLBs or adjust the `performance` settings deliberately. All default model paths remain `null`. The separate hall models and their collision boundaries are unaffected by removing pavilion furniture. The existing summit logo is a complete event poster; the small gold placeholder better matches the reference fascia. Replace it with a cropped company mark via `logoPath` when available.

The screen reuses `StallImagePlane` and `StallVideoPlane`, including their media-URL retention and decoder cleanup. An existing `mediaByStall.L1.back_screen` entry takes priority over the configuration. The existing interaction overlay currently uses mock exhibitor data and mock details/video actions; those behaviors remain intact. Configuring screen media does not change those interaction handlers.

All architecture uses local coordinates: X -5…5, Y 0…4.5, Z -3…3. At L1's center `[-19, 0, 26]`, world geometry occupies X -24…-14, Y 0…4.5, Z 23…29. The collision-only Z 21.5…23 strip contains no pavilion geometry. The native -Z entrance places reception at the visitor's left (+X). When adding furniture, keep its full transformed bounds inside the pavilion.

To reuse elsewhere, call `createLuxuryCorporatePavilion(config, { stallId, models })`, attach its `group` to the existing placement group, and call `dispose()` when removing it. The supplied `models` map contains cached source scenes keyed by GLB URL. The default footprint and furniture arrangement are designed for 10 × 4.5 × 6 m; changing dimensions also requires checking furniture positions and screen clearance. `inspectPavilion(group, config)` updates parent transforms and exposes local bounds, `Box3.setFromObject()` world bounds, category costs, imported-model costs, light count and shadow flags. A snapshot is also available on `group.userData.pavilionReport`.

## Verification

Run from `Audi`:

```powershell
npx tsc --noEmit --incremental false
npx eslint scripts/validate-luxury-pavilion.mjs src/lib/expo/pavilions/luxury-corporate src/components/expo/world/HallScene.tsx
npm run build
node scripts/validate-luxury-pavilion.mjs
```

The browser check uses an installed Chromium browser without adding dependencies. Set `PAVILION_BROWSER` if Chrome/Edge is installed elsewhere. It serves a temporary local preview, validates geometry bounds, unlit materials, front-panel orientation and occlusion, the proximity resolver, empty furniture slots, optional GLB loading, rejection without procedural fallbacks, and cached-material ownership, then captures front, left, right and landscape mobile views in `artifacts/luxury-pavilion/`.

To also check the production hall, start `npm run start -- --port 3100` in another terminal, then:

```powershell
$env:PAVILION_APP_URL = 'http://localhost:3100/expo'
node scripts/validate-luxury-pavilion.mjs
```

The optional hall check assumes the original single-pavilion L1 selection and negative-Z entrance. If those scene assignments are changed, adapt its expectations before using it. It inspects the actual R3F scene, counts pavilion instances, exercises the existing player collision, opens L1's prompt and mock details/video actions, and captures L1 in place. Test-only camera positioning occurs in the isolated browser session; production controls and code remain unchanged.

Measured with the default configuration in Chromium WebGL:

| Category | Triangles | Draw calls |
| --- | ---: | ---: |
| Procedural architecture, branding and screen | 1,760 | 8 |
| Furniture, rug and plants | 0 | 0 |
| Imported furniture | 0 | 0 |
| Total, confirmed by `renderer.info.render` | 1,760 | 8 |

Image/video screen content adds one overlay draw call (estimated total 9 with empty furniture slots). Additional pavilion lights, shadow maps, post-processing and rendering passes: zero. No renderer or global lighting settings change. Static compatible parts are merged by material/category and walnut slats are instanced. Cached imported textures remain owned by the loader; generated GPU resources, instance buffers, geometry and cloned materials are disposed by the pavilion.

TypeScript, scoped lint and the production build pass. The production hall check confirms exactly one pavilion, correct world bounds, L1's entrance prompt, its unchanged collision boundary, and the existing mock details/video actions. There are no browser exceptions. The full hall still requests two pre-existing missing small-stall textures (`/textures/stalls/wall_color.jpg` and `/textures/stalls/counter_color.jpg`); the pavilion has no missing asset requests. Repository-wide `npm run lint` currently reports pre-existing errors in bundled Draco files and unrelated components. Browser screenshots verify composition at desktop and landscape mobile viewport sizes; these are headless desktop Chromium checks, not physical mobile-device performance measurements. Image/video URL overrides and arbitrary third-party GLBs should be checked with the actual replacement assets before release.
