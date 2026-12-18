# THE ENTIRE IDEA OF BUILDING THIS WAS TO PLAY AROUND - THIS IS NEITHER MY PERSONAL PROJECT, NOR ITS SOMETHING I SPENT A LOT OF TIME. I UNDERSTAND GAME DEVELOPMENT REQUIRES DIFFERENT TECH STACKS. THANKS! 


# Kabul 2018 — Streets of Afghanistan

A playable 3D desktop browser game about a late afternoon in a fictional Kabul neighborhood. Walk from the naan counter to the fruit cart, earn fares, take deliveries or cross the river. Includes locally stored speech and traffic audio. Vehicle strikes can cause non-graphic pedestrian deaths.

![Opening street in Chrome](screenshots/start.jpg)

## Play locally

Use a modern WebGL 2 desktop browser and a current Node LTS development environment. Run the following from the project folder.

    npm install
    npm run dev

Open the local address Vite prints. Press **New Game**, then **E** for the bakery or **F** for the taxi. Drag to look around, move with **W/S**, turn with **A/D** and open the map with **M**. See [controls](CONTROLS.md).

## Build and test

    npm run build
    npm run preview
    npm test
    npm run contacts
    node tests/production.mjs

The browser tests use an installed Google Chrome and temporary localhost ports. The game itself needs only static HTTP hosting. Opening index.html directly from the filesystem may block asset loading. Storage belongs to the current browser and origin. Switching host or port gives a separate save.

## Static deployment

The build uses relative URLs. Serve all of dist together with index.html at the site root. Keep the license notices.

* **Netlify** — use the dist folder as a manual deploy or set the build command to npm run build and publish directory to dist.
* **Vercel** — import the source as Vite, set the build command to npm run build and output directory to dist.
* **GitHub Pages** — use a Pages workflow running npm ci and npm run build. Upload dist as the Pages artifact and deploy it with the Pages deploy action. The relative asset paths support a repository subdirectory.
* **itch.io** — select an HTML browser project, upload Kabul-2018-web.zip with index.html at its root, enable browser play and allow fullscreen for desktop controls.

No site was deployed. Read [development notes](DEVELOPMENT.md) for voice integration, [progress](PROGRESS.md) for limitations, [research](RESEARCH.md) for visual direction, [asset credits](ASSET_LICENSES.md) and [test report](TEST_REPORT.md).
