# Production briefs

Shared: style **cartoon-style** for people, animals and car, **patchwork felt** for the world. Target **three.js, GLB**. 1 unit = 1 m. Blender faces **-Y** (glTF +Z). Pivot on the floor. One painted atlas (1024 px at most) per person, vertex colours for animals and props. At most 4 bone influences, no bone scale keys; expressions are shape keys. A person is three meshes: body, head, face.
Pipeline: silhouette, topology, UVs, painted textures, rig, 30 fps clips, checks, GLB, compression (meshopt).
No photos were used as reference. Everything comes from the text brief; nothing was downloaded.

| Asset | Script | Budget (tris) | Result | Silhouette goal |
|---|---|---|---|---|
| Mom | `mom.py` | 20,000 | 14,180 | fluffy sweater, long skirt, tall boots |
| Dad | `dad.py` | 20,000 | 17,630 | broad shoulders, full beard |
| Solomiia | `solomiia.py` | 20,000 | 16,384 | big round head, fox ears, bell skirt |
| Volodia, 1.80 m | `elders.py`, `folk.py` | 20,000 | 13,136 | big round belly, braces, bald head, black beard |
| Vira, 1.50 m | same | 20,000 | 12,620 | short and round, bob, flowery apron |
| Ihor, 1.70 m | same | 20,000 | 16,474 | thin, grey beard, mustard vest |
| Nadiia, 1.60 m | same | 20,000 | 14,256 | short white bob, raspberry cardigan, long skirt |
| Capybara, Johnson | `pigs.py` | 6,000 | 5,280 / 5,332 | real guinea pigs: long low bodies, short legs |
| Goose, duck, duckling, cow, hedgehog, dog, Liza | `animals.py` | 1,500-6,000 | 3,068-6,342 | real animal proportions; Liza is light brown with white paws |
| Car and its garage items | `car.py` | 12,000 for the car | about 16,000 | one line from bonnet to roof, split rear window with spoiler, wing tail lights |
| World: trees, houses, road things | `world.py`, `sew.py` | 200-2,000 | see README | sewn from felt, visible stitches |
| Things: food, gadgets, luggage | `things.py` | 200-2,000 | | clear at the size of a button |
| Stops: fuel, restaurant, shop, bakery, rails | `stops.py` | 200-2,000 | 24,968 in all | |
| Home: rooms, table, bed, bath | `home.py` | 200-2,000 | 42,312 in all | |
