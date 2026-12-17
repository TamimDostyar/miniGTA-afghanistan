# Visual review

Open screenshots/compare.html for the original and updated views. The supplied screenshots guide proportion and surface choices. They are not runtime textures.

| Photo group | Applied in the game | Remaining differences |
|---|---|---|
| 1, 7, 8, 10, 12 | Adult MakeHuman faces and hands, custom Blender long tunics, loose trousers, waistcoats, rolled caps, wraps, veils and headscarves. See portrait, scarf and veil captures. | Repeated faces, limited skin and hair variation, procedural motion and fixed fabric folds. No child model. |
| 2–6, 12 | Curved cab and panel surfaces, white doors on the yellow taxi, window surrounds, lights, tyres and trim. See car and driving captures. | Simplified interiors, no police pickup, officer or roof passengers. |
| 9–12 | Weathered paving, plaster, raised shop fronts, shade cloth, overhead wiring, mosque, market traffic and scanned produce. See street and bazaar captures. | Fictional street layout and lower crowd density. Distant architecture is modular. |

The shared Blender garment source is tools/blender/wardrobe.blend. The workflow used an anatomical base and custom tailoring. Accurate photogrammetry would require overlapping original images around each subject and a reconstruction package such as Meshroom (AliceVision). The supplied contact sheets show different subjects and angles. No such reconstruction was run.

## Asset inventory

* Downloaded sources include MakeHuman heads, bodies, hair, brows, footwear and eyes. Poly Haven supplied tree, crate, fruit, pavement, plaster, wood, cotton and lighting assets. [The register](ASSET_LICENSES.md) lists creators, edits and usage terms.
* Custom Blender work includes the layered wardrobe and naan. Tree and produce imports were processed for runtime use. The engine handles the skeletal rig, car panels, wheel assemblies and bag film.
* Box, ring and tube shapes remain in the buildings, furniture, cart frames, pipes and street fixtures. Distant produce uses colored spheres. The bag has a wrinkled shell with transparent film and loop handles. Cloth deformation and contact with the wearer's legs are approximate.
* A short Chrome driving sample during the physics revision measured 47.3 fps at 1100 × 680, with 616 draw calls and 2.12 million triangles. A later frame around save and screenshot operations measured 3.6 fps. Frame pacing and prolonged crowd scenes require further profiling.
