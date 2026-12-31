# ASH Open World Game — Updated Edition

A browser-based 3D island exploration game built with JavaScript, Three.js and Rapier. It uses code-generated scenery and vehicles and is designed for GitHub Pages. No Unity or Godot is used.

## Run

1. Upload the contents of this folder to a GitHub repository.
2. Enable GitHub Pages for the repository (deploy from the root or `/docs`, depending on where you place the files).
3. Open the published HTTPS page. The game loads Three.js and Rapier from jsDelivr, so an internet connection is required.

You can also run a local static server from this folder, for example `python -m http.server 8000`, then open `http://localhost:8000`.

## Controls

- PC: WASD to move/drive, Shift to run, Space to jump/brake, E to enter/exit, H for horn, F for the cartoon pulse.
- Touch: on-screen movement, drive, bike, brake, jump/run and horn controls.
- Use the phone/menu panels for map, settings, clothes, face styles and cheat codes.

## Included in this update

- Code-built motorcycle model and a player motorcycle spawn button.
- Motorcycle traffic mixed into the three city road loops, alongside NPC cars.
- Walking NPCs with simple roaming animation.
- Player vehicle selection, basic vehicle physics, wheel rotation and vehicle audio generated with Web Audio.
- Procedural horn tones, train movement, rain particles, day/night lighting, shadows, fog and generated environment geometry.
- Existing island map, three road bridges, rail route, city districts, missions, police wanted state and local progress saving.

## Known limitations — not full simulation

This is a lightweight browser game prototype, not a AAA simulation. Vehicle handling uses simplified Rapier rigid bodies rather than a full tire/suspension model. Motorcycle leaning and suspension are visual approximations. NPC traffic follows predefined road splines; NPCs do not yet use full obstacle-aware pathfinding or traffic rules. Pedestrian animation is simple roaming, not detailed skeletal animation. Audio is synthesized and does not provide fully realistic recorded 3D sound libraries. Global illumination, screen-space reflections, volumetric fog and true ambient occlusion are not implemented as full rendering techniques; the project uses Three.js lighting, shadows, fog and material effects. Rain and weather are particle/fog approximations.

The source has been checked for JavaScript syntax and archive integrity. A browser/device playtest is still needed to verify actual gameplay, touch ergonomics, performance and CDN availability.
