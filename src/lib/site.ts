export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Prefix root-relative public/ asset URLs cleanly for both root domains and subpath hosting. */
export function asset(path: string): string {
  return `${BASE_PATH}${path}`;
}

export const SITE = {
  name: "BOKIT",
  tagline: "Free, private tools for visas, passports and travel documents",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://bokit.pages.dev").replace(/\/$/, ""),
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "hello@bokit.app",
  /** Legal entity text used in the policies */
  operator: "BOKIT",
  updated: "17 December 2026",
};
