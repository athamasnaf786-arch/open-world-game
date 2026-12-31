# Island Game

A procedural 3D open-world browser game built with JavaScript, Three.js and Rapier 3D. No Unity or Godot. The world is generated from code; no paid models or texture packs are required.

## Run locally
1. Extract the ZIP.
2. Open the folder in a terminal.
3. Run a static server, for example:
   - Python: `py -m http.server 8000`
   - or Node: `npx serve .`
4. Open `http://localhost:8000`.

Do not open `index.html` directly with `file://`; ES modules and browser security rules require a web server.

## Publish on GitHub Pages
Upload the contents of this folder to the root of a GitHub repository. In repository Settings → Pages, select deploy from the `main` branch and `/ (root)`. Wait for deployment, then open the Pages URL. The game loads Three.js and Rapier from jsDelivr, so the first load requires internet access.

## Android / APK
This ZIP is a mobile-friendly web game / PWA-style site, not a signed APK. GitHub Pages hosts the web version. To make an APK, package the deployed URL with a trusted Android WebView wrapper or Capacitor project and build it with Android Studio. APK signing and store distribution are separate Android build steps; they cannot be produced by GitHub Pages itself.

## Controls
- PC: WASD move/drive, Shift run, Space jump/brake, E enter/exit car, H horn, F pulse.
- Phone: on-screen direction and action buttons.
- Phone menu: map, graphics quality, volume, outfit, face and cheat codes.
- Cheat codes: 1001–1010 luxury unlocks; 2001–2010 everyday unlocks; 5000 adds visitors.
- Menu: missions, delivery reward and vehicle spawn.

## Current implementation notes
The game is a playable procedural prototype with three island districts, bridges, road networks, one continuous rail spline, moving train, simple traffic, generated buildings, player, car, day/night lighting, weather transition notification, basic audio synthesis, missions, money, health/fuel HUD, wanted timer, and touch controls.

## Known limitations
- This is not a AAA-scale simulation. Car physics use Rapier rigid bodies with steering and wheel rotation, not a complete tire/suspension solver.
- A simple animated parachute canopy is included for the landing/respawn sequence.
- Basic walking NPCs, a Qard patrol character, a wanted-state police pursuit vehicle, face-style changes and a cartoon energy pulse are included; they are prototype behaviours, not advanced AI or a full weapon inventory.
- Rain drops appear during the rain portion of the weather cycle. Puddle physics, thunder/lightning and wet-road reflections are not implemented.
- True ambient occlusion, global illumination, dynamic headlight shadows, detailed damage/debris/skid marks and realistic glass break are not implemented.
- Several sound categories are synthesized tones; spatialized engine, train, siren and environment recordings are not included.
- The city layout is an approximate procedural interpretation of the supplied map, not a pixel-perfect conversion.
- Buildings and road layout are generated with simple meshes; pedestrian animation is basic.
- Mission objectives use proximity checks; the bank robbery is triggered with the B key rather than a complete bank interior sequence.
- The police pursuit and Qard patrol are simplified scripted behaviours; no full police dispatch or boss-combat system exists yet.
- The web page needs internet access to download the open-source Three.js and Rapier runtime libraries.


## Fix update
- Island terrain collision height, road deck elevation, and player foot alignment were adjusted.
- First vehicle spawn is positioned beside the player on the left island.
- Vehicle body/visual vertical alignment and Rapier quaternion-to-yaw steering conversion were corrected.
- Walkable island slabs and static building collision volumes were added.
- Basic parachute landing, face styles, walking NPCs, Qard patrol, wanted-state police pursuit, rain drops, and a cartoon energy pulse were added.
- Bridge decks were rotated to span the channel between the islands.

The project has passed JavaScript syntax checks and ZIP integrity checks. A full browser/device playtest is still required; these checks do not prove collision feel, touch usability, or performance on every phone.


## Latest bridge, vehicle and cheat-code fixes
- Added fixed Rapier deck colliders for all three road bridges, aligned to the visible bridge deck.
- Adjusted bridge deck height to meet the island walking surface closely.
- Corrected vehicle forward movement to use the model's nose direction and corrected steering sign.
- Cheat codes 1001–1010 and 2001–2010 now select and immediately spawn visibly different vehicle silhouettes and colours.
- Cheat code 5000 now creates 5,000 visible residents using instanced rendering rather than only changing a counter.

Static JavaScript syntax and ZIP integrity checks are not a substitute for a real browser and phone playtest. Bridge crossing should be tested from both directions, including while driving.
