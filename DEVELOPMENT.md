# Development

The Vite entry point is src/main.ts. It runs a fixed 60 Hz movement simulation with interpolated camera tracking. Metres are scene units. X runs east, negative Z runs north and Y is up. World layout is in src/world.ts. Use points for gameplay destinations. Update matching map roads and collision bounds when changing geometry.

src/core.ts batches repeated shapes by material, geometry and 80 m static cells. Animated joint hierarchies feed a second set of reusable instanced buffers. The renderer uses distance culling, a local shadow volume and adaptive pixel scaling. Low turns sun shadows off. Buildings and assets are assembled at startup.

src/actors.ts builds articulated people and vehicles. src/population.ts advances pedestrian paths, crossing checks and six traffic loops. Vehicle movement uses bicycle-model steering, simplified slip, slope acceleration, rolling drag, braking and collision probes. There is no rigid body suspension solver.

The Blender MCP export ran authoring code in tools/blender/naan.py in a separate Kabul Bakery scene. To regenerate with Blender, assign root to the absolute project folder in Blender Python, then run the script with that variable in scope. It adds a fresh scene and writes public/models/naan.glb. The original afg-gta.blend was left on disk as provided. The browser uses the exported GLB and needs no Blender installation.

## Voices

Place permitted MP3 or Ogg clips under public/audio. Update public/audio/voices.json with paths relative to that folder. For example, after supplying the files, set the blocked array to ["blocked-01.mp3", "blocked-02.mp3"]. Keep missing categories as empty arrays.

* greeting plays when the player greets a person
* blocked is a nearby pedestrian reaction with a cooldown
* bump reacts to a vehicle making contact
* vendor plays on opening a shop
* passenger plays on pickup

src/audio.ts selects a random clip in the category with a dedicated voice volume. Currently these are shared pools with no speaker matching or lip sync. Keep permissions and credits in ASSET_LICENSES.md. Rebuild after changing files.

## Saves and balancing

localStorage keys are kabul2018 and kabulSettings. Validation rejects unreadable save data. Starting a new game replaces the previous slot. Autosave runs about every 22 seconds of simulation and on leaving the page. Prices in src/state.ts and all distances, fares and fuel costs are invented for play. Deliveries pay 120 AFN. Fares use a base of 52 plus 0.52 times the direct trip distance in metres, rounded to whole AFN.

The dev-only window.qa object supports scripted test setup, positions, time and render counters. Vite removes it from production. Screenshots in tests/play.mjs are real rendered frames. Change tests alongside new interaction labels.

## Character and market revision

Use Blender 5.3.1 in a separate factory-startup background process from the repository root. Run sh tools/blender/build.sh with BLENDER set to the Blender executable on other platforms. This regenerates the editable wardrobe and two GLBs from tools/assets. Commit or copy manual wardrobe edits first because this script overwrites its generated files. The .blend contains layered geometry. Browser code assigns the materials, skin weights, skeleton, animation and garment visibility. The asset is not a standalone, animated Blender character. No existing user scene is opened by the build.

tools/assets/anatomy.py reads OBJ positions, faces, UVs and adult shape deltas. tools/blender/tailor.py fits anatomical and accessory meshes, builds garments from cross sections with eased seams and pleats, then exports near and distant meshes. src/people.ts selects parts, attaches joint weights and changes geometry beyond nine metres. Drivers and passengers use the same family of meshes. src/coachwork.ts builds shared parametric panel, glass, tyre and trim geometries. src/market.ts handles the shop treatments. src/core.ts loads the HDR environment and normal and packed occlusion/roughness maps.

For an optional asset rebuild, run python3 get.py from tools/assets to obtain missing Poly Haven originals. Run tools/blender/tree.py and tools/blender/produce.py with Blender in factory-startup background mode from the project root. The game build does not require these scripts or network calls. tests/look.mjs records the opening and additional inspection viewpoints. No photograph or personal recording is sent to any service.
