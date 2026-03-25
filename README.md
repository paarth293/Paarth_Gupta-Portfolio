# Paarth — Portfolio

Blockchain-themed interactive 3D portfolio. Next.js 14 + Three.js.

## Quick start

```bash
npm install
npm run dev      # → http://localhost:3000
npm run build    # production build
```

## Structure

```
src/
├── app/
│   ├── layout.tsx           # Root layout + metadata
│   ├── page.tsx             # Dynamic import (no SSR for Three.js)
│   ├── globals.css          # All global styles + animation keyframes
│   ├── home/                # Hero Page
│   ├── skills/              # Skills 3D Network Page
│   ├── experience/          # Experience Timeline Page
│   ├── projects/            # Projects Showroom Page
│   └── contact/             # Contact Cube UI Page
│
├── components/
│   ├── landing/             # CubeCanvas, MiniCube, etc.
│   ├── hero/                # Hero section components
│   ├── skills/              # Skill nodes and details
│   └── ...                  # Other feature components
│
└── lib/
    ├── sceneConfig.ts       # ALL constants — colors, geometry, timing
    └── store.ts             # Zustand state: phase, section, hover, transition
```

## User flow

1. **Landing** — large rotating cube, hover to separate layers + hourglass dots
2. **Click layer** — dot burst, cube shrinks to corner, nav bar slides up
3. **Nav bar** — dots gather to corner cube, section switches, dots scatter out
4. **Mini cube click** — returns to landing cube

## Modifying Pages

This portfolio uses the **Next.js 14 App Router**. Each section mapped to the landing page cube corresponds to a physical route directory:
- `app/home/page.tsx`
- `app/skills/page.tsx`
- `app/experience/page.tsx`
- `app/projects/page.tsx`
- `app/contact/page.tsx`

You can edit these files to update your actual portfolio content.

## Tuning

All visual constants live in `src/lib/sceneConfig.ts`:

| Constant   | Effect                     |
|------------|----------------------------|
| `LIFT`     | Layer hover rise amount    |
| `R_WIDE`   | Hourglass rim radius       |
| `R_WAIST`  | Hourglass waist radius     |
| `H_SLICES` | Dot pipe vertical density  |
| `D_PER_SL` | Dots per ring              |
| `TRANS_DUR`| Section switch speed (s)   |
