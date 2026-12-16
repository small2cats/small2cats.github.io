import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SOURCE_PATH = path.join(ROOT, "src", "data", "profile-data.json");
const PUBLIC_DIR = path.join(ROOT, "public");

const data = JSON.parse(fs.readFileSync(SOURCE_PATH, "utf8"));
const lastUpdated = new Date().toISOString().slice(0, 10);
const { person, caseStudies, claimsAndEvidence, benchmarks, career, repos } = data;
const flagshipRepos = repos.filter((r) => r.category === "flagship");

function generateLlmsTxt() {
  const careerLines = career
    .map((c) => `- **${c.period} — ${c.role}, ${c.org}** (${c.location}): ${c.headline}.`)
    .join("\n");

  const flagshipLines = flagshipRepos
    .map((r) => `- [${r.name} (${r.version}, ${r.license})](${r.url}): ${r.summary}`)
    .join("\n");

  return `# ${person.name}

> ${person.canonicalTitle} (\`${person.handle}\`). Last updated: ${lastUpdated}.

## Quick Facts

- **Name:** ${person.name}
- **Canonical Title:** ${person.canonicalTitle}
- **Current Employer:** ${person.currentEmployer}
- **Experience:** 7+ years across bank treasury portals (HBL Infinity®, HBL Symphony®, UBL) and institutional equities/options OMS/EMS platforms (${person.currentEmployer}, Jami Partners)
- **Education:** ${person.education.degree}, ${person.education.institution} (${person.education.graduated}, CGPA ${person.education.cgpa})
- **Location & Timezone:** ${person.location} · ${person.timezone}
- **Availability:** Remote worldwide & open to global relocation (${person.availabilityPrimary})
- **Resume PDF:** ${person.siteUrl}${person.resumeUrl}
- **Contact:** \`${person.email}\` | [LinkedIn](${person.linkedinUrl}) | [GitHub](${person.githubUrl})

## Career Summary (Jun 2019 – Present)

${careerLines}

## Flagship Case Studies & Live Prototypes

- **Level 2 Order-Entry Responsiveness (${caseStudies.l2Rendering.metricHeadline}):** ${caseStudies.l2Rendering.measurementBoundary} See [Case Study 01](${person.siteUrl}/#l2-proof).
- **Automated QA Certification (${caseStudies.qaCertification.metricHeadline}, ${caseStudies.qaCertification.turnaround}):** ${caseStudies.qaCertification.measurementNote} See [Case Study 02](${person.siteUrl}/#qa-loop).
- [Live Options Greeks Engine (WASM v1.0.3)](${person.siteUrl}/apps/greeks/): Clean-room client-side Rust/WebAssembly 11-Greek terminal (\`833 ns\` 1T native p50 / \`3.18 µs\` 1T Chrome WASM avg incl. JS<->WASM JSON; \`521 µs\` 1T native / \`929 µs\` 1T Chrome WASM for 500-contract BSM chain).
- [Live Options Payoff Studio (WASM v1.1.1)](${person.siteUrl}/apps/payoff/): Clean-room multi-leg payoff analyzer, scenario matrix, and Reg T (Cboe Rule 10.3) & TIMS-style portfolio margin calculator (\`2.32 ms\` native / \`3.87 ms\` 1T Chrome WASM full 4-leg IC report).

## Flagship GPL-Licensed Repositories

${flagshipLines}

## Machine-Readable & Printable Links

- [Resume PDF](${person.siteUrl}${person.resumeUrl})
- [Full Profile & Claims Dossier](${person.siteUrl}/llms-full.txt)
- [Structured Profile JSON](${person.siteUrl}/profile.json)
`;
}

function generateLlmsFullTxt() {
  const careerSections = career
    .map((c, idx) => {
      const bullets = c.highlights.map((h) => `   - ${h}`).join("\n");
      return `${idx + 1}. **${c.role} — ${c.org} (${c.period}, ${c.location})**\n${bullets}`;
    })
    .join("\n\n");

  const claimsRows = claimsAndEvidence
    .map((row) => `| ${row.claim} | ${row.scope} | ${row.provenance} | ${row.sourceUrl} |`)
    .join("\n");

  const benchRows = benchmarks.rows
    .map(
      (r) =>
        `- **${r.label}**: \`${r.nativeP50}\` native p50 (${r.nativeNote}) | \`${r.browserAvg}\` Chrome WASM (${r.browserNote}) — ${r.detail}`
    )
    .join("\n");

  const repoLines = repos
    .map((r) => `- \`${r.slug}\` (${r.license}, ${r.version}${r.category === "upstream-fork" ? ", upstream fork" : ""}): ${r.summary} (${r.url})`)
    .join("\n");

  return `# ${person.name} — Full Profile, Evidence-Backed Claims & GPL Open-Source Catalog

Last updated: ${lastUpdated}

## Quick Facts

- **Name:** ${person.name}
- **Handle:** ${person.handle}
- **Canonical Title:** ${person.canonicalTitle}
- **Current Employer:** ${person.currentEmployer}
- **Education:** ${person.education.degree}, ${person.education.institution} (${person.education.graduated}, CGPA ${person.education.cgpa})
- **Location & Timezone:** ${person.location} · ${person.timezone}
- **Availability:** Remote worldwide & open to global relocation — ${person.availabilityPrimary}; ${person.availabilitySecondary}
- **Resume PDF:** ${person.siteUrl}${person.resumeUrl}
- **Email:** ${person.email}
- **LinkedIn:** ${person.linkedinUrl}
- **GitHub:** ${person.githubUrl}
- **Website:** ${person.siteUrl}
- **Structured Profile JSON:** ${person.siteUrl}/profile.json

> **Provenance:** ${person.provenanceNote}

## 1. Career Track Record (Jun 2019 – Present)

${careerSections}

## 2. Flagship Case Studies

### ${caseStudies.l2Rendering.title} (${caseStudies.l2Rendering.metricHeadline})
${caseStudies.l2Rendering.parts.map((p) => `- **${p.step}:** ${p.text}`).join("\n")}
- **Measurement Boundary:** ${caseStudies.l2Rendering.measurementBoundary}

### ${caseStudies.qaCertification.title} (${caseStudies.qaCertification.metricHeadline}, ${caseStudies.qaCertification.turnaround})
${caseStudies.qaCertification.parts.map((p) => `- **${p.step}:** ${p.text}`).join("\n")}
- **Measurement Methodology:** ${caseStudies.qaCertification.measurementNote}

## 3. Claims & Evidence Methodology

| Claim | Scope & Limits | Provenance | Source |
| :--- | :--- | :--- | :--- |
${claimsRows}

## 4. Clean-Room Reference Prototypes & Two-Tier Benchmarks

> ${benchmarks.environment}

- **Options Greeks Engine (\`v1.0.3\`, GPLv3):** ${person.siteUrl}/apps/greeks/ | Repo: ${person.githubUrl}/options-greeks-engine | [PERFORMANCE_BENCHMARKS.md](${person.githubUrl}/options-greeks-engine/blob/main/docs/PERFORMANCE_BENCHMARKS.md) | [BENCHMARK_RESULTS.json](${person.githubUrl}/options-greeks-engine/blob/main/BENCHMARK_RESULTS.json) | [Spec §5.4 Safeguard](${benchmarks.safeguardUrl})
- **Options Payoff Studio (\`v1.1.1\`, GPLv3):** ${person.siteUrl}/apps/payoff/ | Repo: ${person.githubUrl}/options-payoff-studio | [PERFORMANCE_BENCHMARKS.md](${person.githubUrl}/options-payoff-studio/blob/main/docs/PERFORMANCE_BENCHMARKS.md) | [BENCHMARK_RESULTS.json](${person.githubUrl}/options-payoff-studio/blob/main/BENCHMARK_RESULTS.json)

${benchRows}

## 5. AI Delivery Governance Tooling (Clean-Room GPLv3)

- **Claude Harness OS (\`v1.0.0\`, GPLv3):** ${person.githubUrl}/claude-harness-os — Clean-room, zero-dependency Node.js (\`>=20\`, ESM) control plane for Claude Code featuring 16 lifecycle governance hooks, external context-budget supervision, loop guards, and a field guide documenting 45+ autonomous coding agent failure classes ([FAILURE-MODES.md](${person.githubUrl}/claude-harness-os/blob/main/docs/FAILURE-MODES.md)) so AI-assisted teams fail closed rather than silently breaking delivery gates.
- **Atlassian MCP Bridge (\`v1.0.0\`, GPLv3):** ${person.githubUrl}/atlassian-mcp-bridge — Lightweight local STDIO Node.js MCP server for Jira & Confluence (13 tools + attachment CLI) enforcing bidirectional ADF/Markdown conversion, truncation refusal on epic exports, lightweight Confluence version staleness probes, post-write read-back checks, and hard read-only mode.

## 6. GPL-Licensed Open-Source Catalog (13 Original Tools + 2 Upstream Forks)

${repoLines}

## 7. Availability & Contact

Open to full-time Product Lead / Senior Product Owner roles (remote worldwide or open to global relocation) across equities/options OMS/EMS and bank treasury, plus select advisory and quantitative/QA prototyping.

- **Resume PDF:** ${person.siteUrl}${person.resumeUrl}
- **Email:** ${person.email}
- **LinkedIn:** ${person.linkedinUrl}
- **GitHub:** ${person.githubUrl}
`;
}

function generateProfileJson() {
  const payload = {
    schemaVersion: data.schemaVersion,
    lastUpdated,
    person: {
      name: person.name,
      handle: person.handle,
      canonicalTitle: person.canonicalTitle,
      currentEmployer: person.currentEmployer,
      education: `${person.education.degree}, ${person.education.institution} (${person.education.graduated}, CGPA ${person.education.cgpa})`,
      location: person.location,
      timezone: person.timezone,
      email: person.email,
      linkedin: person.linkedinUrl,
      github: person.githubUrl,
      website: person.siteUrl,
      resumeUrl: `${person.siteUrl}${person.resumeUrl}`,
      availability: {
        primary: person.availabilityPrimary,
        secondary: person.availabilitySecondary,
      },
      provenanceNote: person.provenanceNote,
    },
    career: career.map((c) => ({
      period: c.period,
      role: c.role,
      organization: c.org,
      location: c.location,
      headline: c.headline,
      summary: c.summaryBullets,
      highlights: c.highlights,
    })),
    claimsAndEvidence,
    benchmarks: {
      environment: benchmarks.environment,
      safeguardUrl: benchmarks.safeguardUrl,
      measurements: benchmarks.rows.map((r) => ({
        operation: r.label,
        nativeP50: `${r.nativeP50} (${r.nativeNote})`,
        browserWasmAvg: `${r.browserAvg} (${r.browserNote})`,
      })),
    },
    openSourceSummary: "13 original GPL-licensed tools and 2 upstream forks (GPLv3 / GPLv2 / AGPLv3)",
    repositories: repos.map((r) => ({
      name: r.slug,
      displayName: r.name,
      type: r.category === "upstream-fork" ? "upstream-fork" : "original",
      tier: r.category === "flagship" ? "flagship" : "personal-hardware",
      version: r.version,
      license: r.license,
      stack: r.stack,
      url: r.url,
      ...(r.liveUrl ? { liveDemo: `${person.siteUrl}${r.liveUrl}` } : {}),
    })),
  };
  return JSON.stringify(payload, null, 2) + "\n";
}

function generateSitemapXml() {
  const urls = [
    { loc: `${person.siteUrl}/`, changefreq: "monthly", priority: "1.0" },
    { loc: `${person.siteUrl}/resume.pdf`, changefreq: "monthly", priority: "0.9" },
    { loc: `${person.siteUrl}/apps/greeks/`, changefreq: "monthly", priority: "0.85" },
    { loc: `${person.siteUrl}/apps/payoff/`, changefreq: "monthly", priority: "0.85" },
    { loc: `${person.siteUrl}/llms.txt`, changefreq: "monthly", priority: "0.7" },
    { loc: `${person.siteUrl}/llms-full.txt`, changefreq: "monthly", priority: "0.7" },
    { loc: `${person.siteUrl}/profile.json`, changefreq: "monthly", priority: "0.7" },
  ];

  const entries = urls
    .map(
      (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${lastUpdated}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;
}

fs.writeFileSync(path.join(PUBLIC_DIR, "llms.txt"), generateLlmsTxt(), "utf8");
fs.writeFileSync(path.join(PUBLIC_DIR, "llms-full.txt"), generateLlmsFullTxt(), "utf8");
fs.writeFileSync(path.join(PUBLIC_DIR, "profile.json"), generateProfileJson(), "utf8");
fs.writeFileSync(path.join(PUBLIC_DIR, "sitemap.xml"), generateSitemapXml(), "utf8");

console.log(`Generated llms.txt, llms-full.txt, profile.json, and sitemap.xml from src/data/profile-data.json (lastUpdated=${lastUpdated})`);
