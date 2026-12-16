import { PROFILE_DATA } from "../data/profile";

export const SITE_CONFIG = {
  siteUrl: PROFILE_DATA.person.siteUrl,
  name: PROFILE_DATA.person.name,
  monogram: PROFILE_DATA.person.monogram,
  handle: PROFILE_DATA.person.handle,
  email: PROFILE_DATA.person.email,
  location: PROFILE_DATA.person.location,
  timezone: PROFILE_DATA.person.timezone,
  githubUrl: PROFILE_DATA.person.githubUrl,
  linkedinUrl: PROFILE_DATA.person.linkedinUrl,
  resumeUrl: PROFILE_DATA.person.resumeUrl,
  title: PROFILE_DATA.person.siteTitle,
  description: PROFILE_DATA.person.siteDescription,
  ogImage: PROFILE_DATA.person.ogImage,
  apps: {
    greeks: "/apps/greeks/",
    payoff: "/apps/payoff/",
  },
} as const;
