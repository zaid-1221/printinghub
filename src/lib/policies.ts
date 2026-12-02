import fs from "fs";
import path from "path";

const POLICIES_DIR = path.join(process.cwd(), "reference", "policies");

export type PolicySlug = "privacy-policy" | "terms-of-service";

const POLICY_SLUGS: readonly PolicySlug[] = [
  "privacy-policy",
  "terms-of-service",
];

export const POLICY_TITLES: Record<PolicySlug, string> = {
  "privacy-policy": "Privacy Policy",
  "terms-of-service": "Terms of Service",
};

function isPolicySlug(slug: string): slug is PolicySlug {
  return (POLICY_SLUGS as readonly string[]).includes(slug);
}

/** Policy HTML mirrored from the live storefront, with internal legal links wired up. */
export function readPolicyBody(slug: PolicySlug): string {
  if (!isPolicySlug(slug)) {
    throw new Error(`Unknown policy slug: ${slug}`);
  }
  const filePath = path.join(POLICIES_DIR, `${slug}.html`);
  const raw = fs.readFileSync(filePath, "utf8");

  return raw
    .replace(
      /our Privacy Policy \./g,
      'our <a href="/policies/privacy-policy">Privacy Policy</a>.',
    )
    .replace(
      /our Refund Policy \./g,
      'our <a href="/contact-us">Refund Policy</a>.',
    );
}