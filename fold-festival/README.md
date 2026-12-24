# FOLD — Mountain Film Festival (reference reconstruction)

A standalone, static microsite built with HTML, CSS, vanilla JavaScript, and a dependency-free WebGL 2 renderer. It is an independent visual interpretation of the supplied festival reference, not the official source website. The existing portfolio in the parent folder is unchanged.

## Run locally

Open `index.html` in a WebGL 2-capable browser, or serve this folder with any static file server. No dependencies, build step, API, or backend are required. If WebGL 2 is unavailable, the original local SVG scenery is used; reduced-motion preferences also use that static composition.

## Edit the content

Edit `festival-content.js` to update festival details, navigation, copy, themes, venue facts, FAQ entries, footer links, and preview-form labels. Add confirmed film listings to `films.entries` and venue details to `venue.locations`. Film titles and screening details are intentionally left as a clearly labeled placeholder because they were not readable in the supplied media.

Edit `webgl-scene.js` to adjust the procedural mountain meshes, faceted pines, volumetric cloud shapes, balloon, lighting, and scroll-linked camera/sky states. Replace the SVGs in `assets/` with assets you have rights to use, keeping the filenames and viewBox proportions to preserve the fallback layout. The WebGL scene uses browser-native APIs; no external 3D assets or services are required.

The newsletter form is a local preview only and never stores or transmits an address. Replace it with a real, privacy-reviewed service before collecting data.

## Publish

The folder can be deployed as a static site, including from a GitHub Pages repository or project subdirectory. Keep all asset paths relative so the page works at the domain root or under a repository path.
