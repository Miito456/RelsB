<div align="center">

<img src="./public/favicon-smiley.png" alt="FLAKKO" width="64" height="64" />

# RELS B — Daniel Heredia Vidal

**Interactive editorial archive, official tour, Flakk Team store, and discography chronology (2014–2026)**

[![Live Demo](https://img.shields.io/badge/LIVE_DEMO-relsb.live-050505?style=for-the-badge)](https://relsb.live)
[![React 19](https://img.shields.io/badge/React-19-050505?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-050505?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite 6](https://img.shields.io/badge/Vite-6-050505?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-050505?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-050505?style=for-the-badge&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)

[Live Demo](https://relsb.live) · [Explore Sections](#section-architecture) · [Tech Stack](#tech-stack--motion-design)

</div>

---

<p align="center">
  <img src="./docs/screenshots/hero-desktop.jpg" alt="Hero — Daniel Heredia Vidal / RELS B with Full HD 1080p live concert video" width="100%" />
</p>

## About the Project

An editorial web experience built on a minimalist **monochrome palette (`#050505` / `#ffffff`)**, allowing official photography, album covers, transparent merch cutouts, and live concert loops to stand out **in full color**.

The site blends the core utilities of an active official tour website (**Tour 2027** with authorized ticketing outlets and the **Official Flakk Team Store** linking to direct checkout) with a documentary journey through the story, stadium milestones, and **14 releases** of **Daniel Heredia Vidal (Rels B / Skinny Flakk)** — available in **Spanish / English (`ES / EN`)**.

### Art Direction & Typography
- **Strict B&W palette**: `#050505` (obsidian) and `#ffffff` (editorial paper) surfaces alternating through organic bubble-style cuts (`clip-path` + SVG *gooey* filter).
- **Typefaces**: [`Syne`](https://fonts.google.com/specimen/Syne) (bold display), [`Instrument Serif`](https://fonts.google.com/specimen/Instrument+Serif) (italic editorial), and [`Hanken Grotesk`](https://fonts.google.com/specimen/Hanken+Grotesk) (body copy and tabular numerals).
- **Media contrast**: A neutral UI keeps the discography, live concert videos, and official apparel as the sole chromatic focal point.

---

## Visual Tour

<table>
  <tr>
    <td width="50%">
      <img src="./docs/screenshots/tour.jpg" alt="Flakk Tour 2027 section with region filters and official ticketing links" />
      <p align="center"><strong>Flakk Tour 2027</strong> — 30 dates filterable by region with direct links to official ticketing outlets.</p>
    </td>
    <td width="50%">
      <img src="./docs/screenshots/shop.jpg" alt="Official Flakk Team Store with transparent cutouts of vinyl records and apparel" />
      <p align="center"><strong>Official Flakk Team Store</strong> — Official vinyl records and apparel with direct purchase redirects.</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="./docs/screenshots/achievements.jpg" alt="Major Milestones with scroll-synced animated counters over live concert video" />
      <p align="center"><strong>Major Milestones</strong> — Scroll-synced counters layered over dual full-color live concert videos.</p>
    </td>
    <td width="50%">
      <img src="./docs/screenshots/discography.jpg" alt="Interactive 3D discography chronology — LA ISLA LP (2020)" />
      <p align="center"><strong>3D Discography (2014–2026)</strong> — 14 releases with cross-dissolve, click-to-flip 180° sleeves, and audio tracklists.</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="./docs/screenshots/collaborations.jpg" alt="Collaborations section with floating 21-video parallax collage" />
      <p align="center"><strong>Collaborations &amp; Anthems</strong> — Floating 21-video parallax collage and expandable spotlight on playback.</p>
    </td>
    <td width="50%">
      <img src="./docs/screenshots/footer.jpg" alt="Editorial footer featuring gracias x venir os amo photo and RELS B wordmark" />
      <p align="center"><strong>Editorial Closing</strong> — Live photograph <em>"gracias x venir / os amo &lt;3"</em> and monumental wordmark.</p>
    </td>
  </tr>
</table>

<details>
  <summary><strong>Mobile view (responsive 390×844)</strong></summary>
  <br />
  <p align="center">
    <img src="./docs/screenshots/hero-mobile.jpg" alt="RELS B Hero mobile view" width="280" />
  </p>
</details>

---

## Section Architecture

| # | Section | Theme | What It Includes |
| :-: | :--- | :---: | :--- |
| 01 | **Home** | `#050505` | Full HD `1920×1080` live video (`+faststart`), header hidden until scroll, and cinematic dissolve. |
| 02 | **Tour 2027** | `#ffffff` | 30 live dates from [`flakkteam.com/tour`](https://flakkteam.com/tour/), region filters (`All`, `Mexico`, `Spain`, `Latin America`), `Sold Out` / `Coming soon` / `Festival` statuses, and links to official ticketing outlets. |
| 03 | **Flakk Team Store** | `#050505` | 7 official items (`Vinyl` & `Apparel`) in transparent `.webp` cutouts over radial studio lighting, linking to **Global / ES** and **Mexico** stores (where available). |
| 04 | **Biography** | `#ffffff` | Full-scale editorial portrait that shrinks and pins on scroll, opening the story of Daniel Heredia. |
| 05 | **Milestones** | `#050505` | Dual tour video *sticky backdrop* and 6 milestones with animated counters (`0 → 65,000`, `6 nights`, `60,000+`, `#1 Global`, `>80%`, `Son Moix`). |
| 06 | **Discography** | `#050505` | 14 chronological releases (2014–2026) with cross-dissolve, 3D flipping sleeves revealing verified tracklists, automatic album playback (including *Change or Die* sourced from YouTube), `<canvas>` visualizer, and direct links to official vinyl editions. |
| 07 | **Collaborations &amp; Anthems** | `#050505` | Filterable index (`All`, `Production`, `Vocals`) over a 21-clip parallax collage + 6 essential anthems with an expandable spotlight panel (large cover art, spinning vinyl, reach, credits, and progress bar). |
| 08 | **Forbes** | `#ffffff` | Authentic *Forbes Spain* cover paired with the closing editorial quote. |
| 09 | **Footer** | `#050505` | Closing live photograph *"gracias x venir / os amo &lt;3"*, official social links, and interactive `RELS B` display typography. |

---

## Tech Stack & Motion Design

| Layer | Technology | Role in the Project |
| :--- | :--- | :--- |
| **Framework** | React 19 + TypeScript 5.7 | Strictly typed components, `StrictMode`-safe effects, and global `MotionConfig`. |
| **Bundler / Styling** | Vite 6 + Tailwind CSS v4 | Vendor code splitting (`react`, `motion`, `icons`) and CSS design tokens in `src/styles/tokens.css`. |
| **Choreography** | Framer Motion 12 + GSAP 3.12 + Lenis 1.2 | Smooth inertia scrolling, `ScrollTrigger`, organic `SectionBubbleReveal` cuts, masked kinetic headings, and micro-interactions (`layoutId`, `.row-invert-sweep`, `.arrow-shoot`). |
| **Media** | `ScrollAwareLoopVideo` + `IntersectionObserver` | Automatic silent playback (`autoPlay muted loop playsInline`), off-screen pausing, and lighter decoding on mobile. |
| **Audio** | Audio API (`HTMLAudioElement` + visualizer) | Official Apple Music previews + 7 *Change or Die* previews (`public/audio/`) and floating playback controls (`FloatingDock`). |
| **Deploy / CDN** | Cloudflare Workers Static Assets | `wrangler.jsonc` + `public/_headers` (1-year `immutable` caching for videos, audio, and images; immediate revalidation for `index.html`). |

---

## Project Structure

```text
RelsB/
├── docs/screenshots/          # Optimized screenshots used in this README
├── public/
│   ├── _headers               # CDN cache rules and security headers
│   ├── audio/                 # Change or Die (2014) audio previews
│   ├── images/
│   │   ├── albums/            # Artwork for all 14 albums and singles
│   │   ├── shop/              # Official transparent merch cutouts (.webp)
│   │   └── user/              # Editorial photography, Forbes cover, and closing photo
│   ├── videos/                # Full HD loops (hero, milestones, and collaborations collage)
│   └── favicon-smiley.png     # Transparent FLAKKO favicon
├── src/
│   ├── components/            # Sections, Navbar, FloatingDock, and motion primitives
│   ├── data/                  # Discography, tracklists, 2027 tour, store items, and ES/EN copy
│   ├── styles/tokens.css      # Monochrome B&W design tokens
│   ├── utils/audioPlayer.ts   # Audio playback engine and visualizer levels
│   └── App.tsx                # Act composition, Lenis setup, and header sync
├── wrangler.jsonc             # Cloudflare Workers deployment config
└── vite.config.ts             # Manual vendor chunks and Vite 6 config
```

---

## Disclaimer & Credits

A **non-profit** interactive portfolio and editorial tribute dedicated to the music and career of **Daniel Heredia Vidal (Rels B / Skinny Flakk)**.

- All ticket and merchandise links redirect exclusively to authorized ticketing outlets, official stores, and [`flakkteam.com`](https://flakkteam.com/).
- All rights to names, photographs, album artwork, audio previews, and video clips belong to their respective owners and record labels.
