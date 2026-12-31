<div align="center">
  <img src="public/icon.svg" alt="LumaLens icon" width="88" height="88" />
  <h1>LumaLens Version 1</h1>
  <p>An installable camera movement guide, live viewfinder pacer, offline solar clock, scene analyzer, and on-device library built for iPhone creators.</p>
</div>

## Features

- **Guide** — Filter 12 cinematic camera movements by season and lighting condition, with trajectory diagrams and recommended iPhone settings.
- **Viewfinder** — Live camera preview with lens flip, animated pacing reticle, countdown timer, optional audio ticks, horizon level, and pro framing overlays (rule of thirds, golden ratio, cinema bars, safe zone, crosshair).
- **Scene Analysis** — Analyze the live view or an uploaded photo via the server-side `/api/vision/analyze` endpoint for lighting reads, detected subject brackets, practical tips, and one-tap move matching.
- **Sun Clock** — Fully offline NOAA solar position, sunrise/sunset, golden hour, and blue hour calculator with city presets.
- **Shot List** — Pre-shoot iPhone checklist saved locally on your device.
- **Library** — Offline on-device IndexedDB vault for captured frames and notes, with share/save, preview, and JSON backup export/import. No account or cloud sign-in required.

## Free Deployment on Render

This repository includes a `render.yaml` Blueprint configured for Render's free tier and Node 22.

1. Push your latest changes to **GitHub**.
2. Sign in to [Render](https://render.com) and choose **New → Blueprint**.
3. Select this GitHub repository (Render reads `render.yaml` automatically).
4. Enter your `GEMINI_API_KEY` when prompted for environment variables.
5. Click **Apply** to build and deploy. Health checks use `/api/health`.

## Install on iPhone

1. Open your live HTTPS URL (for example, your Render URL) in **Safari** on your iPhone 16 Pro Max.
2. Tap the **Share** button.
3. Select **Add to Home Screen**.
4. Launch **LumaLens** from your home screen for the full-screen app experience and offline support.

> Camera access, motion-based horizon leveling, and home-screen installation require HTTPS (provided automatically by Render).

## Local Development

**Requirements:** Node.js `>=22.18.0`

```bash
npm install
```

Create a `.env` file (or copy `.env.example`) and set your key:

```env
GEMINI_API_KEY="your_api_key_here"
```

Start the development server on `http://localhost:3000`:

```bash
npm run dev
```

### Other Scripts

| Command | Description |
| --- | --- |
| `npm run build` | Build the production frontend bundle into `dist/` |
| `npm start` | Run the production server (`node server.ts`) |
| `npm run lint` | Run TypeScript type checking (`tsc --noEmit`) |
