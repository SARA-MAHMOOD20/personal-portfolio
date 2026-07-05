# Sarah M. — 3D Portfolio

Scroll-driven 3D portfolio built with **React + Vite + React Three Fiber + drei + Tailwind v4**.
The camera flies through a continuous 3D world (neural sphere → orbiting icosahedron → skill
constellations → self-assembling blockchain → calm contact rings) as you scroll.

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

- Mobile automatically degrades: fewer stars/particles, no bloom post-processing,
  simpler sphere geometry, 2D chip lists instead of 3D labels.
- The 3D canvas is lazy-loaded behind the branded loading screen.
