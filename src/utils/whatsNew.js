/**
 * What's New catalog.
 *
 * To announce a release, add an entry at the top of WHATS_NEW_ITEMS.
 * Users see unread items once (auto-open) and can reopen anytime from the header.
 *
 * Fields:
 * - id: stable unique key (never reuse after shipping)
 * - title: short headline
 * - summary: one plain sentence of what changed
 * - points: optional short bullets (keep them simple)
 * - date: YYYY-MM-DD
 * - tag: "New" | "Improved" | "Fix"
 * - roles: optional role list (uppercase). Omit to show for everyone.
 * - requireReadAck: optional. When true, an unread item needs its own
 *   "I have read this update" check before the dialog can close.
 */

export const WHATS_NEW_STORAGE_KEY = "tlj-crm:whats-new:seen-ids";

export const WHATS_NEW_ITEMS = [
  {
    id: "recovered-amount-diff-sort-2026-12",
    title: "Sort recovered amount lists",
    summary:
      "Recovered Amount lists can now be sorted by Actual Repayment Amount and Amount Diff.",
    points: [
      "Open PP, DD, or OD on Recovered Amount Breakup.",
      "Click Actual Repayment Amount or Amount Diff to sort the list.",
      "Click again to reverse the order.",
    ],
    date: "2026-12-28",
    tag: "Improved",
    roles: ["ADMIN"],
  },
  {
    id: "recovered-amount-diff-sum-2026-12",
    title: "Amount diff on recovered collections",
    summary:
      "The Recovered Amount list now shows the total amount difference for the selected period.",
    points: [
      "Open PP, DD, or OD on Recovered Amount Breakup.",
      "Amount diff sum appears in red at the top of the list, as a loss.",
    ],
    date: "2026-12-26",
    tag: "New",
    roles: ["ADMIN"],
  },
  {
    id: "additional-document-video-upload-2026-12",
    title: "Upload videos as additional documents",
    summary:
      "Additional document upload now accepts video files along with images and PDFs.",
    points: [
      "Upload from the expanded lead row, Complete Details, or Summary Data.",
      "Supported videos include mp4, mov, and webm.",
      "You can preview a selected video before upload.",
    ],
    date: "2026-12-25",
    tag: "Improved",
  },
  {
    id: "authenticator-login-2026-12-16",
    title: "Sign in with an authenticator app",
    summary:
      "After your password, set up Google Authenticator or Microsoft Authenticator if you have not already. You are signed in once that setup succeeds.",
    points: [
      "The login page still asks only for your email and password.",
      "If no authenticator is set up, the next screen shows a QR code. Scan it with Google Authenticator or Microsoft Authenticator, then enter the 6-digit code.",
      "Later sign-ins ask for the current code from that app after your password.",
      "If you lose the phone, ask an admin to reset your authenticator so you can set it up again.",
    ],
    date: "2026-12-16",
    tag: "New",
    requireReadAck: true,
  },
  {
    id: "crif-report-credit-team-2026-12-09",
    title: "🚨 IMPORTANT: CREDIT TEAM – CRIF REPORT",
    summary:
      "CRIF Bureau is already integrated into the CRM. Credit Executives must use the CRIF Report with CIBIL before a credit approval.",
    points: [
      "Refer to the CRIF Report for additional customer verification and stronger underwriting.",
      "Compare both the CIBIL and CRIF Reports available in the CRM.",
      "Use CRIF insights for eligibility assessment and for Credit Audit and Approval.",
      "📍 PATH: Complete Details → Documents → CRIF REPORT (Download)",
      "⚠️ Ensure effective use of both bureau reports before making credit approval decisions.",
    ],
    date: "2026-12-10",
    tag: "New",
    requireReadAck: false,
  },
  {
    id: "disbursed-banking-link-consent-2026-11-27",
    title: "Banking link on disbursed leads",
    summary:
      "You can send a banking link after a reloan is disbursed so the customer can consent to banking fetches for the next 30 days.",
    points: [
      "Open the lead and use Send Banking Link even when the stage is Disbursed.",
      "Purpose: this is for reloan customers who either prepay their existing loan or receive their current month's salary after the reloan has been disbursed.",
      "The Credit Executive can share the Banking Link after reloan disbursement to obtain the customer's explicit consent for fetching banking transactions for the upcoming 30 days.",
      "Objective: monitor post-disbursement salary credits and banking transactions for the next 30 days, for better credit monitoring and risk assessment on reloan customers.",
    ],
    date: "2026-11-27",
    tag: "New",
    roles: ["ADMIN", "SALES-OPS", "CREDIT-HEAD", "CREDIT-ANALYST", "DISBURSAL-HEAD"],
  },
];

function normalizeRole(role) {
  return String(role || "")
    .trim()
    .toUpperCase()
    .replace(/_/g, "-");
}

export function getWhatsNewItemsForRoles(userRoles = []) {
  const roleSet = new Set(
    (Array.isArray(userRoles) ? userRoles : []).map(normalizeRole)
  );
  return WHATS_NEW_ITEMS.filter((item) => {
    if (!item.roles || item.roles.length === 0) return true;
    return item.roles.some((role) => roleSet.has(normalizeRole(role)));
  });
}

export function readSeenWhatsNewIds() {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(WHATS_NEW_STORAGE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(list) ? list.map(String) : []);
  } catch {
    return new Set();
  }
}

export function writeSeenWhatsNewIds(ids) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      WHATS_NEW_STORAGE_KEY,
      JSON.stringify([...ids])
    );
  } catch {
    // ignore quota / private mode
  }
}

export function getUnreadWhatsNewItems(userRoles = []) {
  const seen = readSeenWhatsNewIds();
  return getWhatsNewItemsForRoles(userRoles).filter((item) => !seen.has(item.id));
}

export function markWhatsNewItemsSeen(items = []) {
  if (!items.length) return;
  const seen = readSeenWhatsNewIds();
  items.forEach((item) => {
    if (item?.id) seen.add(String(item.id));
  });
  writeSeenWhatsNewIds(seen);
}

export function formatWhatsNewDate(value) {
  if (!value) return "";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
