# Umer Farooq Baig — Personal Site & Live Trading Lab

[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](./LICENSE)
[![Live Site](https://img.shields.io/badge/Live-small2cats.github.io-10B981.svg)](https://small2cats.github.io)

Personal website, résumé (`/resume.pdf`), and live WebAssembly options reference lab for **Umer Farooq Baig** (`@small2cats`), hosted at **[https://small2cats.github.io](https://small2cats.github.io)**.

## What's Inside

- **Interactive Portfolio Narrative:** Eight-beat story covering Black-Scholes options payoff exploration in the hero, an interactive L2 rendering case study (**SkiaSharp 2D GPU canvas**, `2.4 ms avg / 5 ms p95` tick arrival to draw completion), an **automated QA certification loop** (`-60%` UAT/PO-caught defects/feature across a lean 6-developer squad), live Rust + WebAssembly prototypes, chronological career timeline (`Jun 2019 – Present` across HBL Infinity®, HBL Symphony®, UBL, Jami Partners, and Logiciel Services), 13 original GPL-licensed tools and 2 upstream forks, and personal life off the screens (`cats.webp`, `2004 Santro`, private GPU link).
- **Live Client-Side Reference Prototypes:** Embedded [Options Greeks Engine](https://github.com/small2cats/options-greeks-engine) (`v1.0.3`) and [Options Payoff Studio](https://github.com/small2cats/options-payoff-studio) (`v1.1.1`) running 100% client-side in Rust + WebAssembly with two-way live `BroadcastChannel` sync, Reg T (Cboe Rule 10.3) & TIMS-style portfolio margin stress calculations, and single-thread vs. WASM benchmarks at [`/apps/greeks/`](https://small2cats.github.io/apps/greeks/) and [`/apps/payoff/`](https://small2cats.github.io/apps/payoff/).
- **Single-Source Machine & Print Discovery:** Canonical data in [`src/data/profile-data.json`](./src/data/profile-data.json) drives Astro HTML, Schema.org JSON-LD (`Person`, `ProfilePage`, `SoftwareApplication`, `VideoObject`), and [`scripts/generate-machine-files.mjs`](./scripts/generate-machine-files.mjs) (generating `llms.txt`, `llms-full.txt`, `profile.json`, and `sitemap.xml` on every build), alongside downloadable [`resume.pdf`](https://small2cats.github.io/resume.pdf).

## Local Development

```bash
pnpm install
pnpm dev
```

Production build check (regenerates machine files, type-checks Astro/React, and builds static output):

```bash
pnpm build
```

## Contact

- Email: `umer.f@outlook.com`
- LinkedIn: [linkedin.com/in/ufb](https://www.linkedin.com/in/ufb)
- GitHub: [github.com/small2cats](https://github.com/small2cats)
- Résumé: [small2cats.github.io/resume.pdf](https://small2cats.github.io/resume.pdf)

## License

Licensed under the [GNU General Public License v3.0](./LICENSE).
