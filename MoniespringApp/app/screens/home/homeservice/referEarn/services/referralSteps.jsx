// referralHelpers.js
// Put this in the refer-and-earn utils folder (adjust path as needed)

const MAX_STEPS = 3;
const TIER2_STEPS = 2;

/**
 * Normalizes a single raw invitee row from the server into the
 * minimal shape used by UI and ensures step rules are applied.
 *
 * raw row shape (example): { id, phone, stepsCompleted, verified, ... }
 * ui shape returned: { id, phone, verified, stepsCompleted }
 */
export function normalizeInviteeRow(r = {}) {
  const serverVerified = !!r.verified;
  const rawSteps =
    typeof r.stepsCompleted === "number" ? r.stepsCompleted : 0;

  // serverVerified represents Tier 2 in your rules: ensure at least step 2
  const stepsCompleted = serverVerified
    ? Math.max(rawSteps, TIER2_STEPS)
    : rawSteps;

  // Clamp to valid range [0, MAX_STEPS]
  const clamped = Math.max(0, Math.min(MAX_STEPS, stepsCompleted));

  return {
    id: r.id,
    phone: r.phone || "Unknown",
    verified: serverVerified,
    stepsCompleted: clamped,
  };
}

/**
 * Map an array of raw rows to normalized UI rows.
 */
export function mapInviteesForUI(rows = []) {
  return (rows || []).map((r) => normalizeInviteeRow(r));
}

/**
 * Compute the effective steps to display (already normalized in map,
 * but useful if you pass raw rows directly).
 */
export function computeEffectiveSteps(row = {}) {
  // if row already normalized, this is just a small guard
  const raw = typeof row.stepsCompleted === "number" ? row.stepsCompleted : 0;
  const hasTier2 = !!row.verified;
  const effective = hasTier2 ? Math.max(raw, TIER2_STEPS) : raw;
  return Math.max(0, Math.min(MAX_STEPS, effective));
}

/**
 * Returns whether the invitee is fully verified (i.e., completed all steps)
 * according to UI rules (step >= MAX_STEPS).
 */
export function isFullyVerified(row = {}) {
  return computeEffectiveSteps(row) >= MAX_STEPS;
}
