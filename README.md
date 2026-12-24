# Kruthica D — Portfolio

A responsive, single-page personal portfolio built with HTML, CSS, and vanilla JavaScript.

## Files

- `index.html` — portfolio content and semantic page structure
- `style.css` — design system, visual styles, and responsive layouts
- `script.js` — mobile navigation, scroll-linked scene parallax, active navigation, and reduced-motion-aware reveals
- `assets/images/` — original scroll-scene SVG layers and optimized credential previews

## Run locally

Open `index.html` in a browser, or use the VS Code Live Server extension if installed. No build step or package installation is required.

The continuous backdrop uses original local SVG paper-cut scenery—clouds, mountain planes, trees, a balloon, moon, and mist. Vanilla JavaScript interpolates the palette, focal object, and independent layer movement from real page scroll progress using `requestAnimationFrame`; reverse scrolling retraces the same scene. No reference-site artwork, frameworks, WebGL, or animation libraries are used. The page respects `prefers-reduced-motion`; credentials are labeled as badges or participation where the source documents do not establish an award or course certification.

## Deploy with GitHub Pages

1. Create a GitHub repository and add these files to its root.
2. Push the project to the repository's default branch.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the default branch and the `/(root)` folder, then save.
6. Wait for GitHub Pages to publish the site; the resulting URL will appear in the Pages settings.

The site uses relative paths and static files, so it does not require a server, build process, API, external fonts, or environment variables.
