# Verification

Environment: Node 23.11, macOS, local Vite, Playwright with installed headless Chrome at 1100 × 680. The test permits SwiftShader. No specific GPU or software rasterizer was established.

* npm run build passed TypeScript checking and Vite compilation. The main minified JS chunk is about 629 kB, above the Vite 500 kB warning threshold. The compressed JS estimate is about 171 kB.
* npm test passed. The browser started a new game, purchased naan for 15 AFN, accepted and completed a 120 AFN delivery and collected a passenger and fare. Two completed jobs and the changed outfit survived a reload. Continue was disabled when invalid JSON was injected at the title screen.
* The test exercised forward driving, steering, braking, reverse, recovery, both vehicle entries and exits, driver view, lights and horn input, refueling, a bridge crossing and uphill movement. It checked keyboard movement into the bakery and stopped at the oven, jumped, rotated the camera and opened the map and inventory. It used the tea seat, changed graphics quality and received a photo download.
* node tests/production.mjs passed against dist. The title, New Game and taxi entry worked. There were no HTTP failures or page errors in this smoke test. The test-only world interface was absent.
* tests/play.mjs uses a development helper to jump between destinations, set light times and stage viewpoints. Tests drove individual segments, not an entire continuous taxi or delivery route. Day and night screenshots used clock changes. Only the opening and selected streets were sampled for performance. A final short driving sample reported 59.6 frames/s, 191 calls and roughly 1.2 million rendered triangles. Other samples were around 46–48 frames/s. These are observations, not sustained or cross-device targets.
* Screenshot review prompted lane offset corrections, tree placement changes, visibility adjustments, a projecting bakery sign, a less coarse pavement, extra riverfront details and local light pools. A first corrupted-save test was invalid because leaving active play rewrote the sample. It was rerun from the title.
* No exhaustive camera clipping, audio fidelity, voice playback, long-session traffic, complete day cycle, every purchase or paint option, mobile, Safari or Firefox qualification was performed.

## Captures

[Title](screenshots/menu.jpg) · [Start](screenshots/start.jpg) · [Bazaar](screenshots/bazaar.jpg) · [Bakery](screenshots/bakery.jpg) · [Road](screenshots/road.jpg) · [Driving](screenshots/driving.jpg) · [Driver view](screenshots/interior.jpg) · [Crossing](screenshots/bridge.jpg) · [River](screenshots/river.jpg) · [Residential](screenshots/residential.jpg) · [Home](screenshots/home.jpg) · [Mosque](screenshots/mosque.jpg) · [Hill](screenshots/hillside.jpg) · [Sunset](screenshots/sunset.jpg) · [Night](screenshots/night.jpg) · [Map](screenshots/map.jpg)
