import rawProfile from "./profile-data.json";

export interface BenchmarkRow {
  id: string;
  label: string;
  nativeP50: string;
  nativeNote: string;
  browserAvg: string;
  browserNote: string;
  detail: string;
  featured: boolean;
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
  summaryBullets: string[];
  concise: string;
  highlights: string[];
  tags: string[];
}

export interface ClaimEvidence {
  claim: string;
  scope: string;
  provenance: string;
  sourceUrl: string;
}

export interface CaseStudyPart {
  step: string;
  text: string;
}

export interface ProfileData {
  schemaVersion: string;
  videoUploadDate: string;
  person: {
    name: string;
    monogram: string;
    handle: string;
    canonicalTitle: string;
    heroBadge: string;
    siteTitle: string;
    siteDescription: string;
    location: string;
    timezone: string;
    availabilityPrimary: string;
    availabilitySecondary: string;
    education: {
      degree: string;
      institution: string;
      graduated: string;
      cgpa: string;
    };
    currentEmployer: string;
    email: string;
    githubUrl: string;
    linkedinUrl: string;
    siteUrl: string;
    resumeUrl: string;
    ogImage: string;
    provenanceNote: string;
  };
  caseStudies: {
    l2Rendering: {
      title: string;
      metricHeadline: string;
      baselineHeadline: string;
      measurementBoundary: string;
      parts: CaseStudyPart[];
      transcript: string;
    };
    qaCertification: {
      title: string;
      metricHeadline: string;
      turnaround: string;
      measurementNote: string;
      parts: CaseStudyPart[];
      videoTranscript: string;
    };
  };
  claimsAndEvidence: ClaimEvidence[];
  benchmarks: {
    environment: string;
    safeguardUrl: string;
    rows: BenchmarkRow[];
  };
  career: CareerRole[];
  repos: RepoItem[];
  ossReelTranscript: string;
}

export const PROFILE_DATA = rawProfile as ProfileData;
