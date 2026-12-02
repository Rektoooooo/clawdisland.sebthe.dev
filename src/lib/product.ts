/**
 * What Clawd Island is and sells for, in one place: the app's Product.swift and its Polar products.
 * Checked in Polar on 2026-12-02: three one-time products on one checkout link, keys that never expire.
 */

/** The public repo for downloads, release notes and issues (no source). */
const RELEASES = "https://github.com/Rektoooooo/clawd-island-releases";
/** The release script uploads a fixed-name copy of each DMG, so this always serves the newest release. */
export const DOWNLOAD_URL = `${RELEASES}/releases/latest/download/ClawdIsland.dmg`;
/** A new issue: bug report or idea. The app's "Report a Problem…" opens the bug form with its details filled in. */
export const ISSUES_URL = `${RELEASES}/issues/new/choose`;
/** Polar's checkout, offering all three tiers. */
export const BUY_URL = "https://buy.polar.sh/polar_cl_KtEBSMr5BEVVQVHYOSi2d5hjpHhQRxB59aNVT0kGTdg";
/** Where buyers find their key, receipts and invoices: they sign in with the email they bought with. */
export const PORTAL_URL = "https://polar.sh/sebs-apps/portal";

/** The oldest macOS the release runs on. The build is arm64 only. */
export const MIN_MACOS = "14";
export const MACOS_LINE = `macOS ${MIN_MACOS} or later · Apple silicon`;

export const TRIAL_DAYS = 3;
export const TRIAL_LINE = `Free for ${TRIAL_DAYS} days, then a one-time license`;

/** Each tier is its own product in Polar; its key activates on that many Macs. */
export const TIERS = [
  { macs: 1, price: "$9.99" },
  { macs: 2, price: "$14.99" },
  { macs: 4, price: "$24.99" },
] as const;
export const PRICE_FROM = TIERS[0].price;
