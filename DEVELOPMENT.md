# Development

The Vite entry point is src/main.ts. It runs a fixed 60 Hz movement simulation with interpolated camera tracking. Metres are scene units. X runs east, negative Z runs north and Y is up. World layout is in src/world.ts. Use points for gameplay destinations. Update matching map roads and collision bounds when changing geometry.

src/core.ts batches repeated shapes by material, geometry and 80 m static cells. Animated joint hierarchies feed a second set of reusable instanced buffers. The renderer uses distance culling, a local shadow volume and adaptive pixel scaling. Low turns sun shadows off. Buildings and assets are assembled at startup.

src/actors.ts builds articulated people and vehicles. src/population.ts advances pedestrian paths, crossing checks and six traffic loops. Vehicle movement uses bicycle-model steering, simplified slip, slope acceleration, rolling drag, braking and collision probes. There is no rigid body suspension solver.

The Blender MCP export ran authoring code in tools/blender/naan.py in a separate Kabul Bakery scene. To regenerate with Blender, assign root to the absolute project folder in Blender Python, then run the script with that variable in scope. It adds a fresh scene and writes public/models/naan.glb. The original afg-gta.blend was left on disk as provided. The browser uses the exported GLB and needs no Blender installation.

## Street interaction

src/contacts.ts resolves oriented rectangles for vehicles, momentum transfer, spin, driver stops, pedestrian contact and attention. src/carts.ts starts Rapier on the first spill, with a fixed step, a street floor, curb volumes, walls, vehicle proxies and separate load bodies. Scene units are metres. The 6 m/s fatal threshold and eight seconds of attention are gameplay settings. Bumps require separation before another contact. Fallen people, spills and temporary reactions reset on loading a session.

## Voices

Run sh tools/audio.sh with ffmpeg available to regenerate the local clips. The four original recordings are in tools/recordings. The production postbuild removes identical raw memo copies from dist and includes the credit register. The web release contains the edited voices. Clips in each populated public/audio/voices.json slot are decoded on game start and selected randomly per event.

* greeting plays after 1.16 seconds looking toward a pedestrian within 3.35 m, or on manual greeting
* bump plays at a man's first contact
* twice plays on a second contact with the same person within seven seconds
* taxi plays near the waiting taxi with a 39 second cooldown
* vendor and passenger are unfilled. Market chatter comes from the separate location loop.

## Saves and balancing

localStorage keys are kabul2018 and kabulSettings. Validation rejects unreadable save data. Starting a new game replaces the previous slot. Autosave runs about every 22 seconds of simulation and on leaving the page. Prices in src/state.ts and all distances, fares and fuel costs are invented for play. Deliveries pay 120 AFN. Fares use a base of 52 plus 0.52 times the direct trip distance in metres, rounded to whole AFN.

The dev-only window.qa object supports scripted test setup, positions, time and render counters. Vite removes it from production. Screenshots in tests/play.mjs are real rendered frames. Change tests alongside new interaction labels.

## Character and market revision

Use Blender 5.3.1 in a separate factory-startup background process from the repository root. Run sh tools/blender/build.sh with BLENDER set to the Blender executable on other platforms. This regenerates the editable wardrobe and two GLBs from tools/assets. Commit or copy manual wardrobe edits first because this script overwrites its generated files. The .blend contains layered geometry. Browser code assigns the materials, skin weights, skeleton, animation and garment visibility. The asset is not a standalone, animated Blender character. No existing user scene is opened by the build.

tools/assets/anatomy.py reads OBJ positions, faces, UVs and adult shape deltas. tools/blender/tailor.py fits anatomical and accessory meshes, builds garments from cross sections with eased seams and pleats, then exports near and distant meshes. src/people.ts selects parts, attaches joint weights and changes geometry beyond nine metres. Drivers and passengers use the same family of meshes. src/coachwork.ts builds shared parametric panel, glass, tyre and trim geometries. src/market.ts handles the shop treatments. src/core.ts loads the HDR environment and normal and packed occlusion/roughness maps.

For an optional asset rebuild, run python3 get.py from tools/assets to obtain missing Poly Haven originals. Run tools/blender/tree.py and tools/blender/produce.py with Blender in factory-startup background mode from the project root. The game build does not require these scripts or network calls. tests/look.mjs records the opening and additional inspection viewpoints. No photograph or personal recording is sent to any service.
