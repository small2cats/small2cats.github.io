# Umer Farooq Baig — Personal Site & Live Trading Lab

[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](./LICENSE)
[![Live Site](https://img.shields.io/badge/Live-small2cats.github.io-10B981.svg)](https://small2cats.github.io)

Personal website and live WebAssembly trading lab for **Umer Farooq Baig** (`@small2cats`), hosted at **[https://small2cats.github.io](https://small2cats.github.io)**.

## What's Inside

- **Career Track Record (`2019–Present`):** Scannable chronological timeline separating ~5 years in bank treasury technology (*HBL Infinity®*, *HBL Symphony®*, *UBL* SmartStream Corona) from 2+ years leading equities/options OMS/EMS products (`~9,000` frontend story ACs + `26` backend FR specs).
- **Product Leadership Case Studies:**
  - *L2 Market-Data Rendering:* Side-by-side pipeline diagram and interactive comparison showing how replacing retained-mode desktop UI grids (`250 ms` queue backlog) with an immediate-mode **Skia / SkiaSharp 2D GPU canvas** achieved **`2.4 ms avg / 5 ms p95`** tick arrival to GPU canvas draw completion (excluding 60 Hz scan-out).
  - *Zero-QA Squad to Automated Certification:* Interactive certification-loop breakdown showing how 170+ headless UI scripts, a 13-tool Jira/Confluence MCP bridge, and 16 lifecycle governance hooks cut QA-caught feature defects by **60%** over ~1 month alongside direct production fixes.
- **Live Client-Side Trading Lab:** Embedded [Options Greeks Engine](https://github.com/small2cats/options-greeks-engine) (`v1.0.3`) and [Options Payoff Studio](https://github.com/small2cats/options-payoff-studio) (`v1.1.1`) running 100% client-side in Rust + WebAssembly with two-way live `BroadcastChannel` sync, Reg T (Cboe Rule 10.3) & OCC TIMS margin rules, and two-tier verified benchmarks (Native Rust `p50` vs. measured Chrome WASM incl. JSON boundary) at [`/apps/greeks/`](https://small2cats.github.io/apps/greeks/) and [`/apps/payoff/`](https://small2cats.github.io/apps/payoff/).
- **Open-Source Builds & Beyond the Screen:** Highlights across 13 original GNU tools and 2 upstream forks plus a 2×2 visual section sharing life outside work: two rescued cats and Karachi animal welfare, a private Sunshine/Moonlight link for a childhood friend, home rack barbell training, and 16 years with one 2004 Hyundai Santro.
- **AI Search & Discovery Metadata:** Self-hosted variable fonts, [`llms.txt`](https://small2cats.github.io/llms.txt), [`llms-full.txt`](https://small2cats.github.io/llms-full.txt), `sitemap.xml`, and Schema.org JSON-LD.

## Local Development

```bash
pnpm install
pnpm dev
```

Production build check:

```bash
pnpm build
```

## Contact

- Email: `umer.f@outlook.com`
- LinkedIn: [linkedin.com/in/ufb](https://www.linkedin.com/in/ufb)
- GitHub: [github.com/small2cats](https://github.com/small2cats)

## License

Licensed under the [GNU General Public License v3.0](./LICENSE).
