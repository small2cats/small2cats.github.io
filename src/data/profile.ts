export interface BenchmarkRow {
  id: string;
  label: string;
  nativeP50: string;
  nativeNote: string;
  browserAvg: string;
  browserNote: string;
  detail: string;
  nativeMs: number;
  browserMs: number;
}

export interface RepoItem {
  slug: string;
  name: string;
  category: "flagship" | "hardware" | "upstream-fork";
  version: string;
  license: "GPLv3" | "GPLv2 / GPLv3" | "AGPLv3";
  stack: string;
  summary: string;
  url: string;
  releaseUrl?: string;
  liveUrl?: string;
  extraLink?: { label: string; url: string };
}

export interface CareerRole {
  id: string;
  period: string;
  location: string;
  role: string;
  org: string;
  accent: "emerald" | "sky" | "amber";
  headline: string;
  concise: string;
  highlights: string[];
  links?: { label: string; url: string }[];
  tags: string[];
}

export const PROFILE_DATA = {
  person: {
    name: "Umer Farooq Baig",
    handle: "small2cats",
    roleHeadline: "Product Lead · Equities, Options & Treasury",
    location: "Karachi, Pakistan",
    timezone: "UTC+5 (EU & US-East Overlap)",
    education: "Bachelor of Science in Accounting & Finance, Institute of Business Administration (IBA), Karachi",
    email: "umer.f@outlook.com",
    githubUrl: "https://github.com/small2cats",
    linkedinUrl: "https://www.linkedin.com/in/ufb",
    siteUrl: "https://small2cats.github.io",
  },

  caseStudies: {
    l2Rendering: {
      title: "Retained Desktop UI Grids to SkiaSharp 2D GPU Canvas",
      metricHeadline: "2.4 ms avg / 5 ms p95",
      baselineHeadline: "250 ms L2 queue backlog",
      measurementBoundary:
        "In-process tick arrival to SkiaSharp GPU canvas draw completion (excluding 60 Hz 16.7 ms monitor scan-out), compared directly against the 250 ms cadence queue-backlog baseline.",
      safeguardUrl:
        "https://github.com/small2cats/options-greeks-engine/blob/main/docs/BUSINESS_AND_PRODUCT_SPEC.md#54-production-risk--decision-safety-safeguard",
      parts: [
        {
          step: "1. Business Problem",
          text: "A single open Level 2 window froze click and order-entry latency across the desktop client, backing up queues even on a 250 ms feed and replaying stale ticks after disconnect.",
        },
        {
          step: "2. My Ownership",
          text: "Led market-open reproduction, isolated retained visual-tree layout churn vs. feed bandwidth, and authored acceptance benchmarks for depth, tape, and quote matrices.",
        },
        {
          step: "3. Technical Decision",
          text: "Replaced data-bound control grids with a direct immediate-mode Skia / SkiaSharp 2D GPU canvas to bypass retained visual-tree overhead entirely.",
        },
        {
          step: "4. Delivery & Check",
          text: "Timed tick arrival to GPU canvas draw completion under live bursts and enforced strict display-only vs. continuous-risk isolation (same pattern as Greeks spec §5.4).",
        },
        {
          step: "5. Measured Outcome",
          text: "2.4 ms avg / 5 ms p95 tick arrival to canvas draw completion (excl. 60 Hz 16.7 ms scan-out), zero queue backlog, and responsive order entry across windows.",
        },
      ],
      transcript:
        "Interactive side-by-side canvas simulation comparing a retained-mode desktop UI grid against a direct immediate-mode SkiaSharp 2D GPU canvas. Under a 250 ms market-open L2 burst, the retained grid stalls order clicks and accumulates queued ticks that replay after feed disconnect, whereas the SkiaSharp GPU canvas holds 2.4 ms avg / 5 ms p95 tick arrival to draw completion with zero queue backlog and immediate click response.",
    },

    qaCertification: {
      title: "Zero-QA Squad to Automated End-to-End Certification",
      metricHeadline: "-60% feature defects",
      turnaround: "~1 month turnaround",
      measurementNote:
        "Compared QA-caught defects per delivered feature before vs. after launching the automated certification loop across ~1 month on a 6-developer squad (~20% of cycles unattended overnight). Frontend scope (~9,000 granular story acceptance criteria) and backend scope (26 separate FR specs covering Risk Engine, Admin, Market Data, Order Engine, and synthetic-order algos) are tracked separately.",
      parts: [
        {
          step: "1. Business Problem",
          text: "A 6-developer squad shipping high-velocity AI-assisted code without dedicated QA or consistent developer testing left the Product Owner as the sole manual gate.",
        },
        {
          step: "2. My Ownership",
          text: "Authored ~9,000 granular frontend story acceptance criteria plus 26 backend FR specs (Risk Engine, Admin, Market Data, Order Engine, synthetic algos) and directly coded production fixes and features.",
        },
        {
          step: "3. Technical Decision",
          text: "Built a Claude-driven QA certification loop anchored by 16 governance hooks, a 13-tool Jira/Confluence MCP bridge, and 170+ live headless UI verification scripts.",
        },
        {
          step: "4. Delivery & Check",
          text: "Ran iterative certification cycles across ~1 month (~20% unattended overnight), enforcing read-back ticket parity and 45+ failure-mode checks on every build.",
        },
        {
          step: "5. Measured Outcome",
          text: "Feature defect rate dropped 60% comparing QA-caught defects per delivered feature before vs. after launch, while clean-room hooks and MCP bridge shipped as GPLv3 OSS.",
        },
      ],
      videoTranscript:
        "9-second automated QA certification loop animation showing: (1) Jira & Confluence MCP bridge pulling ~9,000 frontend ACs and 26 backend FR specs with ADF/Markdown parity and version staleness checks; (2) Claude Harness OS activating 16 lifecycle governance hooks and 45+ failure-mode guards (~20% overnight); (3) 170+ headless UI scripts certifying order routing, risk checks, and market data flows; (4) verified 60% reduction in QA-caught feature defects across a 6-developer squad over ~1 month.",
    },
  },

  benchmarks: {
    environment:
      "Native Rust p50 via Criterion & CountingAllocator (x86_64 Linux, 8 threads, --release opt-level=3, lto='thin', codegen-units=1) vs. Chrome 159.0.8154.58 Browser WASM on i7-1165G7 (incl. JS<->WASM JSON boundary).",
    rows: [
      {
        id: "single-bsm",
        label: "Single BSM IV + 11 Greeks",
        nativeP50: "833 ns",
        nativeNote: "0 B alloc (mean 896 ns)",
        browserAvg: "3.18 µs",
        browserNote: "314k/s incl. JSON boundary",
        detail: "Warm ChainBook tick: 692 ns native p50 / 2.11 µs browser WASM.",
        nativeMs: 0.000833,
        browserMs: 0.00318,
      },
      {
        id: "warm-tick",
        label: "Warm Option Tick (ChainBook)",
        nativeP50: "692 ns",
        nativeNote: "0 B alloc · 1.34M ticks/s",
        browserAvg: "2.11 µs",
        browserNote: "473k ticks/s (WasmChainBook)",
        detail: "In-place sticky update without reallocating option chain slabs.",
        nativeMs: 0.000692,
        browserMs: 0.00211,
      },
      {
        id: "chain-500",
        label: "500-Contract BSM Chain",
        nativeP50: "137 µs (8T) / 521 µs (1T)",
        nativeNote: "0 B alloc sequential",
        browserAvg: "929 µs (< 1 ms)",
        browserNote: "Single-thread Chrome 159 WASM",
        detail: "1,000-contract sticky spot reprice: 185.4 µs native / 1.34 ms browser.",
        nativeMs: 0.137,
        browserMs: 0.929,
      },
      {
        id: "spot-1000",
        label: "1,000-Contract Sticky Spot Tick",
        nativeP50: "185.4 µs",
        nativeNote: "0 B alloc (on_underlying_tick)",
        browserAvg: "1.34 ms",
        browserNote: "744/s incl. JSON return",
        detail: "Full 1,000-contract book reprice on underlying move.",
        nativeMs: 0.1854,
        browserMs: 1.34,
      },
      {
        id: "straddle-sweep",
        label: "2-Leg Straddle Expiration Sweep",
        nativeP50: "47 ns",
        nativeNote: "0 B alloc · 20.8M sweeps/s",
        browserAvg: "6.72 µs",
        browserNote: "148.7k/s incl. JSON marshaling",
        detail: "Exact expiration kink sweep-line geometry via PayoffScratch.",
        nativeMs: 0.000047,
        browserMs: 0.00672,
      },
      {
        id: "ic-sweep",
        label: "4-Leg Iron Condor Sweep Only",
        nativeP50: "68 ns",
        nativeNote: "0 B alloc · 14.4M sweeps/s",
        browserAvg: "9.89 µs",
        browserNote: "101.1k/s incl. JSON marshaling",
        detail: "Sweep-line step only; paired below with full 4-leg IC analysis.",
        nativeMs: 0.000068,
        browserMs: 0.00989,
      },
      {
        id: "ic-full",
        label: "Full 4-Leg IC Analysis Report",
        nativeP50: "2.32 ms",
        nativeNote: "430.5 full reports/s",
        browserAvg: "3.87 ms",
        browserNote: "258.6 full reports/s",
        detail: "Greeks + Reg T (Cboe Rule 10.3) & OCC TIMS margin + multi-venue routing + T+0 + geometry.",
        nativeMs: 2.32,
        browserMs: 3.87,
      },
    ] as BenchmarkRow[],
  },

  career: [
    {
      id: "oms-ems",
      period: "2024 – Present",
      location: "Remote (UTC+5)",
      role: "Product Owner",
      org: "Institutional Equities & Options Execution Platform",
      accent: "emerald",
      headline: "Owning order lifecycle, algos, risk checks, margin rules & market-data flows.",
      concise:
        "Partnering with a 6-developer squad while directly writing production fixes, SkiaSharp L2 specs, Rust/WASM prototypes, and automated QA certification loops.",
      highlights: [
        "Authored ~9,000 granular acceptance criteria across frontend user stories, plus 26 separate backend feature specs covering the Risk Engine, Admin, Market Data, Order Engine, and server-side synthetic-order algorithms.",
        "Diagnosed UI-thread and GPU saturation across retained-mode desktop UI grids (250 ms L2 backlog and stale offline replay), championed immediate-mode SkiaSharp 2D GPU canvas rendering, and reached 2.4 ms avg / 5 ms p95 tick arrival to canvas draw completion (excl. 60 Hz scan-out).",
        "Built an automated Claude QA certification loop (170+ headless UI scripts, 13-tool Jira/Confluence MCP bridge, 16 governance hooks) over ~1 month alongside direct code contributions, cutting feature defects by 60% (~20% unattended overnight).",
        "Defined options Greeks parity specs and reference Rust/WASM prototypes enforcing display-vs.-risk isolation (§5.4 safeguard).",
      ],
      tags: ["OMS / EMS", "FIX Protocol", "Equities & Options", "Algo / Risk Specs", "Automated QA & MCP"],
    },
    {
      id: "ubl",
      period: "2024",
      location: "Karachi, PK",
      role: "Project Manager",
      org: "United Bank Limited (UBL) · Treasury Technology",
      accent: "sky",
      headline: "Stabilized SmartStream Corona institutional reconciliation within 1 month.",
      concise:
        "Took ownership of treasury reconciliation operations and drove fixed-income and Investor Portfolio Securities (IPS) account digitization workflows.",
      highlights: [
        "Stabilized SmartStream Corona institutional reconciliation operations within 1 month of taking ownership.",
        "Drove fixed-income and IPS account digitization workflows across treasury operations.",
      ],
      tags: ["SmartStream Corona", "Fixed Income & IPS", "Treasury Reconciliation"],
    },
    {
      id: "hbl",
      period: "2019 – 2024",
      location: "Pakistan & UAE",
      role: "Project Manager & Product Manager",
      org: "Habib Bank Limited (HBL) · Treasury & Global Markets",
      accent: "amber",
      headline: "Led 30+ treasury initiatives including HBL Infinity® and HBL Symphony®.",
      concise:
        "Shipped Pakistan's first—and still the only—digital corporate FX portal and online government-securities trading platform across Pakistan and the UAE.",
      highlights: [
        "Shipped HBL Infinity®, Pakistan's first—and still the only—digital corporate and institutional FX portal (PK & UAE, Refinitiv ETS), handling large-scale corporate and institutional FX volume across live two-way spot, forwards, and swaps.",
        "Shipped HBL Symphony®, Pakistan's first—and still the only—online government-securities platform enabling click-and-trade T-Bills/PIBs/Floaters and direct SBP central-bank auction bidding.",
        "Delivered a web-based ALM blotter eliminating regulatory breach risk and automated Refinitiv DataScope workflows, cutting manual reporting hours by 35%.",
        "Cut HBL Islamic digital car-finance approval turnaround by 99% (weeks to same-day); recognized with a Spot Award.",
      ],
      links: [
        { label: "HBL Infinity®", url: "https://www.hbl.com/business/treasury-and-global-markets/hbl-infinity" },
        { label: "HBL Symphony®", url: "https://www.hbl.com/business/treasury-and-global-markets/hbl-symphony" },
      ],
      tags: ["FX & Fixed Income", "Refinitiv ETS / DataScope", "Finastra", "Bloomberg", "Treasury ALM"],
    },
  ] as CareerRole[],

  repos: [
    {
      slug: "options-greeks-engine",
      name: "Options Greeks Engine",
      category: "flagship",
      version: "v1.0.3",
      license: "GPLv3",
      stack: "Rust · WASM · C/C#/Python FFI",
      summary: "Zero-alloc options pricing, IV solver, SVI surface & ChainBook with display-vs.-risk parity safeguard (§5.4).",
      url: "https://github.com/small2cats/options-greeks-engine",
      releaseUrl: "https://github.com/small2cats/options-greeks-engine/releases/latest",
      liveUrl: "/apps/greeks/",
    },
    {
      slug: "options-payoff-studio",
      name: "Options Payoff Studio",
      category: "flagship",
      version: "v1.1.1",
      license: "GPLv3",
      stack: "Rust · WASM · C/C#/Python FFI",
      summary: "Exact expiration sweeps, pre-expiry T+0 curves, Reg T (Cboe Rule 10.3) & OCC TIMS margin shocks, and COB routing.",
      url: "https://github.com/small2cats/options-payoff-studio",
      releaseUrl: "https://github.com/small2cats/options-payoff-studio/releases/latest",
      liveUrl: "/apps/payoff/",
    },
    {
      slug: "claude-harness-os",
      name: "Claude Harness OS",
      category: "flagship",
      version: "v1.0.0",
      license: "GPLv3",
      stack: "Node.js >= 20 · Zero-Dep ESM",
      summary: "16 lifecycle governance hooks keeping autonomous coding turns concise (345 -> 161 median words) plus a 45+ failure-mode guide.",
      url: "https://github.com/small2cats/claude-harness-os",
      releaseUrl: "https://github.com/small2cats/claude-harness-os/releases/latest",
      extraLink: {
        label: "FAILURE-MODES.md",
        url: "https://github.com/small2cats/claude-harness-os/blob/main/docs/FAILURE-MODES.md",
      },
    },
    {
      slug: "atlassian-mcp-bridge",
      name: "Atlassian MCP Bridge",
      category: "flagship",
      version: "v1.0.0",
      license: "GPLv3",
      stack: "Node.js STDIO MCP · Jira & Confluence",
      summary: "13-tool local MCP server + attachment CLI with ADF/Markdown sync, truncation refusal, version checks & read-back verification.",
      url: "https://github.com/small2cats/atlassian-mcp-bridge",
      releaseUrl: "https://github.com/small2cats/atlassian-mcp-bridge/releases/latest",
    },
    {
      slug: "watch-companion",
      name: "Watch Companion",
      category: "hardware",
      version: "v0.3.4",
      license: "GPLv3",
      stack: "Kotlin · Compose · Health Connect",
      summary: "Rootless Android biometric dashboard syncing Xiaomi wearables without vendor cloud lock-in.",
      url: "https://github.com/small2cats/watch-companion",
      releaseUrl: "https://github.com/small2cats/watch-companion/releases/latest",
    },
    {
      slug: "xiaomi-watchface-toolkit",
      name: "Xiaomi Watchface Toolkit",
      category: "hardware",
      version: "v1.0.0",
      license: "GPLv3",
      stack: "Python · EasyFace Binary Fixer",
      summary: "OLED watchface designer and binary post-processor for Redmi Watch 5 Lite.",
      url: "https://github.com/small2cats/xiaomi-watchface-toolkit",
      releaseUrl: "https://github.com/small2cats/xiaomi-watchface-toolkit/releases/latest",
    },
    {
      slug: "solarshift-live",
      name: "SolarShift Live",
      category: "hardware",
      version: "v1.0.0",
      license: "GPLv3",
      stack: "KDE Plasma 6 · GLSL Shaders",
      summary: "Real-time solar-elevation dynamic Linux desktop shader engine tracking sunrise, twilight & seasons.",
      url: "https://github.com/small2cats/solarshift-live",
      releaseUrl: "https://github.com/small2cats/solarshift-live/releases/latest",
    },
    {
      slug: "zong-pill",
      name: "Zong Pill",
      category: "hardware",
      version: "v1.0.2",
      license: "GPLv3",
      stack: "Kotlin · Android Quick Settings",
      summary: "Lightweight Android quick-settings carrier usage tile built for one-tap glanceability.",
      url: "https://github.com/small2cats/zong-pill",
      releaseUrl: "https://github.com/small2cats/zong-pill/releases/latest",
    },
    {
      slug: "mt8163-headunit-toolkit",
      name: "MT8163 Headunit Toolkit",
      category: "hardware",
      version: "v1.0.0",
      license: "GPLv2 / GPLv3",
      stack: "ARM Linux Kernel · I2C DSP",
      summary: "Kernel module (fix_bootmode.ko) ending ACC sleep bootloops on a 2004 Santro headunit + zero-libc -18 dB CD3313 preamp control.",
      url: "https://github.com/small2cats/mt8163-headunit-toolkit",
      releaseUrl: "https://github.com/small2cats/mt8163-headunit-toolkit/releases/latest",
    },
    {
      slug: "sunshine-multiseat-guard",
      name: "Sunshine Multi-Seat Guard",
      category: "hardware",
      version: "v1.0.0",
      license: "GPLv3",
      stack: "C LD_PRELOAD · udev · Ryzen CCX",
      summary: "Input isolation and CCX cache pinning so a friend can stream games off a home GPU concurrently on an isolated Linux seat.",
      url: "https://github.com/small2cats/sunshine-multiseat-guard",
      releaseUrl: "https://github.com/small2cats/sunshine-multiseat-guard/releases/latest",
    },
    {
      slug: "voiceprint-gate",
      name: "Voiceprint Gate",
      category: "hardware",
      version: "v1.0.0",
      license: "GPLv3",
      stack: "C LADSPA Plugin · Python / ONNX",
      summary: "Real-time PipeWire microphone firewall using Silero VAD & CAM++ speaker verification.",
      url: "https://github.com/small2cats/voiceprint-gate",
      releaseUrl: "https://github.com/small2cats/voiceprint-gate/releases/latest",
    },
    {
      slug: "tv-p2p-quiet",
      name: "TV P2P Quiet",
      category: "hardware",
      version: "v1.0.0",
      license: "GPLv3",
      stack: "Kotlin · Rootless Android TV",
      summary: "Rootless utility suppressing unsolicited Wi-Fi Direct discovery prompts on Android TV.",
      url: "https://github.com/small2cats/tv-p2p-quiet",
      releaseUrl: "https://github.com/small2cats/tv-p2p-quiet/releases/latest",
    },
    {
      slug: "agy-sync-distill",
      name: "AGY Sync & Distill",
      category: "hardware",
      version: "v1.0.0",
      license: "GPLv3",
      stack: "Python · SQLite FTS5 WAL",
      summary: "Cross-workstation AI session memory distillation and fast cold-history full-text search.",
      url: "https://github.com/small2cats/agy-sync-distill",
      releaseUrl: "https://github.com/small2cats/agy-sync-distill/releases/latest",
    },
    {
      slug: "StradaOS",
      name: "StradaOS (Custom Fork)",
      category: "upstream-fork",
      version: "v2.50.0-custom",
      license: "GPLv3",
      stack: "Android Automotive Cockpit UI",
      summary: "Custom dark-cockpit automotive launcher additions built for the 2004 Santro headunit.",
      url: "https://github.com/small2cats/StradaOS",
      releaseUrl: "https://github.com/small2cats/StradaOS/releases/latest",
    },
    {
      slug: "Gadgetbridge",
      name: "Gadgetbridge (Xiaomi Bridge Fork)",
      category: "upstream-fork",
      version: "v2026.11.1-xiaomi-bridge",
      license: "AGPLv3",
      stack: "Java / Kotlin · Bluetooth SPP",
      summary: "Xiaomi SPP V2 pacing and bridge receiver patches feeding local wearable telemetry.",
      url: "https://github.com/small2cats/Gadgetbridge",
      releaseUrl: "https://github.com/small2cats/Gadgetbridge/releases/latest",
    },
  ] as RepoItem[],

  ossReelTranscript:
    "14-second silent open-source product showcase reel in 5 chapters: (1) Options Greeks Engine v1.0.3 and Options Payoff Studio v1.1.1 live Rust+WebAssembly analytics terminals; (2) Claude Harness OS v1.0.0 and Atlassian MCP Bridge v1.0.0 enforcing 16 hooks, 13 Jira/Confluence tools, read-back verification, and -60% feature defects; (3) Watch Companion v0.3.4 and Xiaomi Watchface Toolkit custom OLED dials; (4) SolarShift Live KDE Plasma 6 shaders and Zong Pill Android quick tile; (5) 2004 Hyundai Santro StradaOS cockpit paired with fix_bootmode.ko kernel module and -18 dB CD3313 preamp DSP.",
} as const;
