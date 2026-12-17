# Progress · playable first release

## Implemented

* Desktop Three.js world spanning roughly 596 m per side, five north-south arterial roads, cross streets, a seasonal river, road and foot bridges, hillside, park, mosque exterior, commercial streets, garage, courtyard house and bakery interior.
* Animated title view, time cycle, localized evening light, Arabic-script signs, imported Blender naan, produce displays, fabric and carpet stands.
* Articulated player, six clothing combinations, 94 civilian agents, 24 ambient vehicles, player taxi and sedan. Daylight, fog, spot headlights, simple positional effects and silent optional voice slots.
* Walking, sprinting, jumping, driving, collision probes, vehicle recovery, inventory, nine foods, jobs, tea seating, repair and fuel menus, map and manual markers, photo download, settings, local save and continue.

## Known gaps and next priorities

1. Visual finish is stylized and low-poly. Faces, hands, tree crowns and architecture are simplified. Repeated modular blocks and sparse outskirts are noticeable. Continue with skinned clothing, improved faces, contact shadows, varied street furniture and more storefront interiors.
2. Walkers use short paths, local steering and a pair of crossings. They can bunch up or clip through people, carts or the camera. Traffic follows six closed routes with timed priority. Cars may overlap, stall or cut corners. There is no general route planner or visible traffic-light system.
3. Vehicles use custom arcade physics. There is no full wheel suspension, deformation, door animation or continuous boarding animation. Enter and exit switch poses instantly. Minor scenery, furniture, roof edges and some road boundaries have incomplete collision. Use R to recover a car.
4. Only the designated sedan and taxi are playable. There are no rideable motorcycles, trucks, playable woman, rooftop routes, weather, touch interface, full localization or conversational AI. Most shops are exterior sets. The hillside has straight inclines. Each taxi fare requires a new start.
5. Recordings remain empty by request. Current effects are synthetic. The voice triggers need real playback testing with authorized clips. No call to prayer is bundled.
6. The whole district is assembled on load. Rendering uses batching and distance limits. Streaming and low-end device qualification remain open. Long play sessions and other browsers need further QA.
