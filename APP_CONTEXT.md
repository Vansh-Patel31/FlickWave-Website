# FlickWave Website Context

This is the official FlickWave v2.6.3 marketing website. It is a React 19 + Vite single-page experience with a procedural Three.js phone, GSAP ScrollTrigger choreography, Lenis smooth scrolling, and a responsive no-backend UI.

## Public assets

- `public/logo.png` is the official FlickWave red wave-note logo copied from the Android project.
- Optional real phone screenshots can be placed in `public/screens/` with these exact names:
  - `home.jpg`
  - `library.jpg`
  - `player.jpg`
  - `lyrics.jpg`
  - `light.jpg`

The 3D phone falls back to high-resolution Canvas2D app mockups until real screenshots are added.

## Content and links

- Repository: https://github.com/Vansh-Patel31/FlickWave
- Direct APK: https://github.com/Vansh-Patel31/FlickWave/releases/latest/download/FlickWave.apk
- Social links come from the FlickWave app Settings screen.

## Run and deploy

```bash
npm install
npm run dev
npm run build
npm run preview
```
