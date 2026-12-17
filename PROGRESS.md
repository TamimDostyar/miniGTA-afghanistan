# Progress · playable first release

## Implemented

* Desktop Three.js world spanning roughly 596 m per side, five north-south arterial roads, cross streets, a seasonal river, road and foot bridges, hillside, park, mosque exterior, commercial streets, garage, courtyard house and bakery interior.
* Animated title view, time cycle, localized evening light, Arabic-script signs, imported Blender naan, produce displays, fabric and carpet stands.
* Articulated player, six clothing combinations, 94 civilian agents, 24 ambient vehicles, player taxi and sedan. Daylight, fog, spot headlights, positional effects and four recorded voice lines.
* Walking, sprinting, jumping, driving, collision probes, vehicle recovery, inventory, nine foods, jobs, tea seating, repair and fuel menus, map and manual markers, photo download, settings, local save and continue.

## Known gaps and next priorities

1. Blender garments and MakeHuman anatomy improved silhouettes. Faces repeat, fabric may intersect, and many buildings still share modular parts. See ASSET_AUDIT.md.
2. Four mid-block walkers, two cart vendors, six junction walkers and other local routes share the market. Crowd avoidance is approximate. Drivers can still bunch up at intersections.
3. Vehicles use custom arcade physics. There is no full wheel suspension, deformation, door animation or continuous boarding animation. Enter and exit switch poses instantly. Minor scenery, furniture, roof edges and some road boundaries have incomplete collision. Use R to recover a car.
4. Only the designated sedan and taxi are playable. There are no rideable motorcycles, trucks, playable woman, rooftop routes, weather, touch interface, full localization or conversational AI. Most shops are exterior sets. The hillside has straight inclines. Each taxi fare requires a new start.
5. Market chatter is generic. Dedicated Dari vendor and passenger lines remain open. Four player-supplied voice cues are integrated.
6. The whole district is assembled on load. Rendering uses batching and distance limits. Streaming and low-end device qualification remain open. Long play sessions and other browsers need further QA.
