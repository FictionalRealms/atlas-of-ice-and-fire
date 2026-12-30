# The Known World · An Atlas of Ice and Fire

[**Explore the map**](https://fictionalrealms.github.io/atlas-of-ice-and-fire/) · [Visit Winterfell](https://fictionalrealms.github.io/atlas-of-ice-and-fire/#scene/winterfell/3) · [Browse all nine landmarks](https://fictionalrealms.github.io/atlas-of-ice-and-fire/#landmarks)

[![The Known World, showing Westeros and the Free Cities](overview.jpg)](https://fictionalrealms.github.io/atlas-of-ice-and-fire/)

The Known World is an unofficial, noncommercial fan atlas of George R. R. Martin’s A Song of Ice and Fire. The published site serves the contents of `dist` directly. The browser requests all fonts, art, elevation data, textures, scripts and labels from the same origin. The external reference links are optional.

## Running the site

Serve the built site with `python3 -m http.server 8264 --bind 127.0.0.1 --directory dist`. Open the loopback address printed by the server. To rebuild the JavaScript after an edit, use `npm ci`, then `npm run build` and `npm run check`. The last command exercises the chapter filters, gazetteer, assets and camera projections. It requires no network connection.

The 3D map and nine landmark scenes use WebGL 2. When it is unavailable a landmark opens in its panorama, with the film available in a second tab. A canvas-based overhead map is available automatically when WebGL is unavailable. The controls dialog explains the gestures and keyboard shortcuts. The five novels follow publication order. Chapter limits protect the selected journeys and their route references. Links to the wiki can contain later events.

## Landmark visits

Press L or use **3D landmarks**. Each scene has four framed viewpoints, a panorama and a 20-second film. The map points to these experiences from 24 entries. At the closest map scale an additional deliberate zoom on a featured location descends into it. The atlas camera stays in place for the return.

Drag to orbit. Pinch or scroll to zoom. Double-click or double-tap a surface to approach it. Drag with the right button or hold Shift to pan. Keys 1–4 choose viewpoints, P toggles names, N changes the light, H hides the interface, M toggles sound and S saves a still at higher resolution. On a phone, **Save picture** is in the information sheet. Copying a link records the framing or playback position.

Start with `#landmarks`, `#scene/winterfell/3`, `#scene/castle-black/4`, `#panorama/asshai` or `#film/winterfell/all`. The three-minute playlist uses a single video element. Enable the English captions in the player for the viewpoint names and sounds. Jump from a shot to its viewpoint with the 3D tab. External viewing links open on YouTube and can include later events.

## Editing

- The entry point is `src/main.js`. The public markup and stylesheet are `dist/index.html` and `dist/app.css`.
- `src/view.js` contains the shared perspective, terrain picking, bounds and flight interpolation. `src/navigation.js` handles pointer input. `src/inset.js` implements the optional locator map.
- `src/renderer.js`, `src/shaders.js` and `src/terrain.js` load the relief, atlas textures and local detail tiles. `src/carvings.js` and `src/models.js` construct the original miniatures, forests, ice wall, hulls, lights and shadows. `src/lettering.js` lays out names and paths in screen space.
- `src/panels.js`, `src/flight.js`, `src/icons.js` and `src/lore.js` contain the panels, guided tour and associated content. `src/geography.js` and `src/tiles.js` contain the compiled geographic data.
- `src/realms/index.js` indexes the original geometry builders, lighting, atmosphere, camera poses and text. `optics.js` controls the shared WebGL canvas, `clearance.js` computes flight paths above terrain, and `lens.js` renders the local scenes. `catalogue.js` maps positions and films. `visit.js` and `dist/visits.css` present the gallery and viewer.
- `dist/scenes` contains the AI-assisted illustrated panoramas. `dist/lens` contains the materials for the models. The films, ambient soundtracks, posters and thumbnails are in `dist/film`. The browser loads each film on demand. `captions.js` creates native, optional text tracks.
- The source chart uses fictional east, north and height coordinates. The wide view spans 160 by 112 chart units. The Wall provides an approximate distance scale. Political boundaries refer to the opening of the novels. All inter-stop routes, terrain, landmark heights and most of the eastern shorelines are illustrative.
- Local preferences and bookmarks use the browser’s local storage. Links use URL fragments for a place, a family or a camera angle. No tracking or remote user database is used.

## Optional cartographic rebuild

The precomputed datasets are already in the site. To edit geography or reading gates, work inside `cartography` with the Python dependencies in `requirements.txt`. Run `python3 collect.py` to rebuild place and journey data. The evidence notes include spoilers. Raw research notes remain outside the published folder.

For a fresh elevation bake, start with an empty `cartography/bake` folder. Run `python3 render_all.py`, then `python3 pack.py`, then `python3 roads.py`. Return to the project root and rebuild the JavaScript. The raw assets and baked textures are separate so ordinary browser edits need no terrain rebuild.

The elevation tiles also carry signed coastal distance and river proximity. With the elevation bake still available, `python3 banks.py` rebuilds these layers. Run `node cartography/maquettes.mjs` from the project root after edits to a featured model. `node cartography/shade-carvings.mjs` bakes sunlight and sky occlusion for all 43 map miniatures. Rebuild both after changing any affected geometry.

The four camera paths for each film are stored in `cartography/camera-paths.mjs`. Each of 480 frames calls `frameAt(id, frame / 24)` and renders the returned pose, clock and dusk in a film-quality LocalView at 2560 by 1280. The final MP4 uses 1920 by 960 AVC with a stereo AAC mix. Re-encode the visuals if the corresponding model changes, preserving the shot order in `catalogue.js`.

## Credits

The films are original renders from the models. The site credits also link the field recordings. The [National Park Service Sound Gallery](https://www.nps.gov/subjects/sound/gallery.htm) includes recordings from Bryce Canyon National Park. [Oceanwavescrushing](https://commons.wikimedia.org/wiki/File:Oceanwavescrushing.ogg) by Luftrum is used under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). [Howling wind](https://commons.wikimedia.org/wiki/File:Howling_wind.ogg) by Tvabutzku1234, [Swale](https://commons.wikimedia.org/wiki/File:Swale.ogg) by Ksd5 and [Fire Crackle](https://commons.wikimedia.org/wiki/File:Fire_Crackle.wav) by Dma62 are CC0. Recordings were edited, filtered, retimed and mixed for each place.

The interaction design takes inspiration from [Quartermaester](https://quartermaester.info/). Geographic data adapts [A Song of Ice and Fire Speculative World Map](https://github.com/mapbox/GOT-Inspired-Map/tree/master/GoTRelease), by cadaei, theMountainGoat and Tear, with contributions from Werthead and Other-in-Law, [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/). Original data attribution is included in `cartography/data`. The eastern reconstruction is informed by [Abjiklam’s Known World](https://awoiaf.westeros.org/index.php/File:The_Known_World_-_Coordinates.svg), [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/), and the geography of [The Lands of Ice and Fire](https://www.fantasticmaps.com/2013/03/official-world-map-of-a-song-of-ice-and-fire/).

The geographic adaptation, including reprojected charts, revised shorelines, landmarks, constructed relief, lettering, roads and paths, is shared under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Location notes and routes use the novels and [A Wiki of Ice and Fire](https://awoiaf.westeros.org/) as references. The geographic art and shields are original AI-assisted interpretations. A Song of Ice and Fire, its characters, locations and world are © George R. R. Martin. No affiliation or endorsement is implied. The Three.js and font licenses are included in the published files.

## Publishing updates

GitHub Pages serves the root of the `gh-pages` branch. After testing and committing changes to `dist/` on `main`, run the following commands from the repository root.

```sh
git push origin main
git subtree push --prefix dist origin gh-pages
```
