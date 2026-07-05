# Sarah M. — Cosmic Journey Portfolio

Scroll-driven cinematic 3D portfolio built with **React + Vite + React Three Fiber + drei + Tailwind v4**.
One continuous scene: the camera launches from a shader-banded **Jupiter**, falls into a
**black hole** (accretion-disk shader, infalling matter, chromatic-aberration warp), emerges
in **Andromeda** (22k-particle spiral galaxy with labeled skill constellations), and docks at a
**living blockchain network** (self-assembling blocks with animated data pulses) where the
project panels float — ending on a calm wide shot for contact.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build → dist/
```

## Edit your content

Everything lives in **`src/content.js`** — name, bio, skills, the 5 project cards
(names, descriptions, tags, GitHub/live links), and contact links.
Swap the `YOUR_DEMO_URL` placeholders for real demo links (or set `live: ''` to hide the button).

Colors/fonts: `src/index.css`. Camera path & section heights: `src/layout.js`.
Shaders (Jupiter bands, accretion disk, glows): `src/shaders.js`.

## Deploy to Vercel (free)

**Option A — via GitHub (recommended):**
1. Create an empty repo on GitHub (e.g. `portfolio`).
2. In this folder:
   ```bash
   git remote add origin https://github.com/SARA-MAHMOOD20/portfolio.git
   git push -u origin main
   ```
3. Go to [vercel.com/new](https://vercel.com/new), sign in with GitHub, import the repo.
4. Vercel auto-detects Vite — just click **Deploy**. Done: `https://portfolio-xxx.vercel.app`.
   Every future `git push` redeploys automatically.

**Option B — CLI, no GitHub:**
```bash
npm i -g vercel
vercel           # answer the prompts, get a live URL
vercel --prod    # promote to production
```

## Performance notes

- Mobile automatically degrades: fewer particles (7k vs 22k galaxy stars), no post-processing,
  simpler geometry, 2D chip lists instead of 3D constellation labels.
- All star/galaxy/dust systems are single-draw-call point clouds.
- The 3D canvas is lazy-loaded behind the branded loading screen.
