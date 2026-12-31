# FlickWave Website

A scroll-driven 3D marketing and download site for **FlickWave v2.6.3**, the open-source, offline-first Android music player.

## Preview

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Add real app screenshots

Drop optional 1080x1920 JPG screenshots into `public/screens/`:

```text
public/screens/home.jpg
public/screens/library.jpg
public/screens/player.jpg
public/screens/lyrics.jpg
public/screens/light.jpg
```

The built-in procedural UI remains available as a sharp fallback, so screenshots are not required.

## GitHub Pages

The Vite base path is set to `/FlickWave-Website/`. Push changes to `main` and the included workflow will build and deploy `dist/`.

In repository Settings > Pages, set Source to **GitHub Actions**.
