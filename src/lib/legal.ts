/**
 * The facts the legal pages and the footer need from the seller. Each `pending(...)` is one the
 * seller hasn't given yet: it shows on the page as a marked gap (`data-pending`), and
 * `scripts/check.mjs` lists them and exits with an error until none is left.
 */

export type Pending = { pending: string };
export type Fact = string | Pending;
/** Every fact is filled in now; wrap a new one in this until the seller gives it. */
export const pending = (what: string): Pending => ({ pending: what });

export const isPending = (f: Fact): f is Pending => typeof f !== "string";

export const LEGAL = {
  /** Shown at the top of each page. Change it whenever a page's text changes. */
  updated: "2 December 2026",
  year: "2026",
  /** Who makes and licenses the app (Polar is the legal seller of each purchase). */
  seller: "IC SERVIS s.r.o." as Fact,
  /** The company's registered office, for the legal notice and the privacy policy. */
  address: "Okružní 759, 251 68 Sulice, Czechia" as Fact,
  /** IČO, the Czech company identification number. */
  companyId: "25658417" as Fact,
  /**
   * A Czech company's website must also name its entry in the commercial register, section and
   * insert included (Civil Code § 435). Name, office and entry as the register (ARES) has them, 2026-12-02.
   */
  register: "Municipal Court in Prague, section C, insert 58793" as Fact,
  /** Whose law the terms follow. */
  law: "Czechia" as Fact,
  /** Where buyers write for help, refunds and privacy requests. */
  email: "sebastian.kucera@icloud.com" as Fact,
  /** How long after buying a refund is given. */
  refundWindow: "7 days" as Fact,
  /** What a license includes: "Your license includes …". */
  updates: "every future update" as Fact,
};

export const LEGAL_PAGES = [
  { slug: "terms", label: "Terms of use" },
  { slug: "privacy", label: "Privacy policy" },
  { slug: "refunds", label: "Refunds" },
  { slug: "contact", label: "Contact" },
] as const;
export type LegalSlug = (typeof LEGAL_PAGES)[number]["slug"];
export const legalHref = (slug: LegalSlug) => `/${slug}/`;
