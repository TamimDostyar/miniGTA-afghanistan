# Asset register

All game files are served from the same origin. No downloaded photograph was used as a street backdrop. Runtime tinting, UV repetition and lighting do not change the source files.

| Local file | Asset and source | Creator | Terms and edits |
|---|---|---|---|
| public/road.jpg | [Worn Asphalt](https://polyhaven.com/a/worn_asphalt) | Amal Kumar | CC0, 1K diffuse renamed |
| public/plaster.jpg | [Rough Plaster 03](https://polyhaven.com/a/rough_plaster_03) | Rob Tuytel | CC0, 1K diffuse renamed |
| public/rocky_terrain_02.jpg | [Rocky Terrain 02](https://polyhaven.com/a/rocky_terrain_02) | Amal Kumar | CC0, 1K diffuse |
| public/weathered_brown_planks.jpg | [Weathered Brown Planks](https://polyhaven.com/a/weathered_brown_planks) | Dimitrios Savva, photography and Rico Cilliers, processing | CC0, 1K diffuse |
| public/flag.svg | [2013–2021 flag](https://commons.wikimedia.org/wiki/File:Flag_of_Afghanistan_(2013%E2%80%932021).svg) | Islamic Republic of Afghanistan, Commons vector contributors per file history | Official national symbol marked public domain on Commons, unedited SVG on animated geometry |
| node_modules/@fontsource/noto-naskh-arabic/files/ → dist/assets | [Noto Naskh Arabic](https://github.com/notofonts/arabic) bold Arabic subset via Fontsource | The Noto Project Authors | SIL OFL 1.1, bundled as supplied with notice in public/licenses/noto.txt |
| node_modules/three → dist/assets | [Three.js](https://github.com/mrdoob/three) and GLTFLoader | Three.js authors | MIT, bundled and minified with notice in public/licenses/three.txt |
| public/models/naan.glb | tools/blender/naan.py | Original project mesh | Generated with Blender, no external attribution |
| src/actors.ts, src/world.ts, src/audio.ts | Figures, clothing, vehicles, architecture, furnishings, signs, vegetation, music-free soundscape | Original project code | Procedural, no external asset attribution |

[Poly Haven asset license](https://polyhaven.com/license) permits redistribution without attribution. Keep the font and library license notices with distributions. Spoken recordings are absent. Confirm recording and redistribution permission from each participant before adding files.

## Photographic reference revision

The original credits above refer to the first build. Human geometry, tree and produce are now derived from the following external assets. All entries below are CC0 and require no attribution. No search-result screenshot, watermark, likeness texture or source photograph was embedded in the game.

| Resource and original source | Author | Files and modifications |
|---|---|---|
| [MakeHuman HM08 base](https://github.com/makehumancommunity/makehuman/tree/master/makehuman/data/3dobjs), [adult targets](https://github.com/makehumancommunity/makehuman/tree/master/makehuman/data/targets/macrodetails), [eyes](https://github.com/makehumancommunity/makehuman/tree/master/makehuman/data/eyes) | MakeHuman contributors including Data Collection AB, Joel Palmius, Jonas Hauquier and Manuel Bastioni | tools/assets/base.obj, adult target files, high-poly.obj, fitting data and brown_eye.png. Body proportions blended, face, neck and hands retained, transparent outer eye surfaces removed, eyes fitted. |
| [MakeHuman system assets](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html) | MakeHuman community | tools/assets/short01, shoes01, eyebrow001 and young and middle-age skin textures. Hair, brows and footwear fitted, selected textures resized or converted into public/people. |
| [Cotton Jersey](https://polyhaven.com/a/cotton_jersey) | colormass, Rico Cilliers | public/cotton_jersey_* 1K colour, OpenGL normal and packed masks, tinted by garment |
| [Concrete Floor Worn 02](https://polyhaven.com/a/concrete_floor_worn_02) | Dimitrios Savva | public/concrete_floor_worn_02_* pavement colour, normal and packed masks |
| [Worn Asphalt](https://polyhaven.com/a/worn_asphalt), [Rough Plaster 03](https://polyhaven.com/a/rough_plaster_03) | Amal Kumar and Rob Tuytel respectively | Added public/worn_asphalt_* and public/rough_plaster_03_* normal and packed masks |
| [Kloofendal 43d Clear](https://polyhaven.com/a/kloofendal_43d_clear) | Greg Zaal | public/day.hdr for indirect light and reflections, renamed |
| [Island Tree 01](https://polyhaven.com/a/island_tree_01) | Rob Tuytel and Rico Cilliers | tools/assets/island_tree_01 processed in Blender into public/models/tree.glb. Reduced texture resolution and geometry for the street. |
| [Wooden Crate 01](https://polyhaven.com/a/wooden_crate_01) | James Ray Cock | public/wooden_crate_01, 1K glTF and textures, cloned and positioned in Three.js |
| [Apple](https://polyhaven.com/a/food_apple_01), [Lime](https://polyhaven.com/a/food_lime_01), [Pomegranate](https://polyhaven.com/a/food_pomegranate_01) | Oliver Harries | Poly Haven glTF sources converted to display meshes under public/models with Blender, then instanced on fruit cart |

[MakeHuman asset licensing](https://github.com/makehumancommunity/makehuman/blob/master/LICENSE.md) and [MPFB core asset FAQ](https://static.makehumancommunity.org/mpfb/faq/build_other_chargen.html) distinguish CC0 data from software. No MakeHuman executable or add-on is shipped. The garments are original Blender meshes. Both public/models/wardrobe.glb and distance.glb contain modified MakeHuman data and original work. The skeletal rig is applied in src/people.ts at runtime.
