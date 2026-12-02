# Gluon Force

Landing page for [Gluon Force](https://gluonforce.com/) — AI workflows and embedded Sri Lankan talent.

Built with Next.js (App Router), React and [Motion](https://motion.dev/). No three.js: the hero atom is drawn by hand on a 2D canvas.

## Run it

Requires Node.js and pnpm.

```bash
pnpm install
pnpm dev      # http://localhost:3000
pnpm build    # production build
pnpm start    # serve the production build
```

## Where things live

| Path | What it holds |
| --- | --- |
| `src/lib/content.ts` | All page copy: nav, services, process steps, Sri Lanka proof points |
| `src/app/fonts.ts` | Fonts — Dela Gothic One (display) and Hubot Sans (body), loaded with `next/font` |
| `src/app/globals.css` | Colour tokens and all styling |
| `src/app/page.tsx` | Section order: Hero, Marquee, Services, Process, Sri Lanka, CTA, Footer |
| `src/components/HeroAtom.tsx` | The interactive atom: three quarks bound by gluon coils, one orbiting node per service |
| `src/lib/motion.ts` | Shared animation easing |

## Before launch

Values in `[square brackets]` in `src/lib/content.ts` are placeholders that still need real details: the booking link, contact email, registered company details, the "[X] days" turnaround and the fourth Sri Lanka proof point.
