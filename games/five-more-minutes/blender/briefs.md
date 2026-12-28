# Production briefs

Shared: style **cartoon-style** (locked) · target **three.js r188, GLB** · 1 unit = 1 m · Blender faces **-Y** (glTF +Z) · pivot on the floor ·
one 1024 px painted atlas per character · max 4 bone influences · no bone scale keys · expressions and roundness are shape keys.
Pipeline: silhouette → topology → UVs → painted textures → rig → 30 fps clips → checks → GLB → gltf-transform (meshopt).
No reference photos were used: `photos/pigs/` does not exist and other photos are off limits. Everything comes from the text brief.

| Asset | Type | Budget (tris) | Height / length | Route |
|---|---|---|---|---|
| Solomiia | hero character | 20,000 | 1.2 m (ears above) | character-artist → retopology → uv → materials → rigging → animation → optimisation → QA → export |
| Mom | hero character | 20,000 | 1.7 m | same |
| Capybara, Johnson | hero creatures | 6,000 each | 0.45 m long | creature-artist → same |
| Shared props | pickups, poops, tools, outfits | 200-2,000 each | hand-size, oversized for reading | prop-artist → materials → optimisation → QA → export |
| Kit 1 Playground | hedges, fence, climbing frame | 200-2,000 each | 4 x 1.6 m modules | environment-artist → same |
| Kit 2 Backyard | flower bed, laundry line, shed | same | same | same |
| Kit 3 Home | bookshelf, sofa, pillow fort | same | same | same |
| Kit 4 Supermarket | shelf, fridge, can tower | same | same | same |
| Kit 5 Grandma's garden | tall hedge, stone wall, greenhouse, gnomes | same | same | same |

Silhouette goals: Solomiia = big round head + fox ears + bell skirt. Mom = long legs + fluffy block sweater + tall boots.
Capybara = calm brown potato. Johnson = smaller, spikier, patchy.
Topology: all deforming parts are ring lofts (quads, one loop per ring, extra loops at elbows/knees/hips), so there is no sculpt to retopologise.
Props use vertex colours on one shared material (one draw call per prop type), so they need no texture UVs.
