import { GPA_BASE_SCALE, VALID_GPA_SCALES } from "./config.js";

const isValidScale = (n) => VALID_GPA_SCALES.includes(Number(n));

/** Convert a grade on `scale` to the 5-point base scale. Returns null when unusable. */
export function toBaseScale(value, scale) {
  const v = Number(value);
  const s = Number(scale);
  if (!Number.isFinite(v) || v <= 0 || !Number.isFinite(s) || s <= 0) return null;
  if (v > s) return null;
  return Math.min(GPA_BASE_SCALE, (v / s) * GPA_BASE_SCALE);
}

/**
 * Applicant CGPA on the 5-point scale. Nexea profiles are 5-point by default,
 * so a missing scale means 5. A value above 5 with no scale is read as /10 or /100.
 */
export function applicantGpa5(cgpa, scale) {
  const v = Number(cgpa);
  if (!Number.isFinite(v) || v <= 0) return null;
  let s = Number(scale);
  const assumed = !isValidScale(s);
  if (assumed) s = v <= 5 ? 5 : v <= 10 ? 10 : v <= 100 ? 100 : NaN;
  const value = toBaseScale(v, s);
  return value == null ? null : { value, scale: s, assumed };
}

/**
 * A scholarship's minimum GPA on the 5-point scale.
 * Legacy records have no scale and were extracted on a 4.0 scale, so a value
 * above 4 can only be /5. `inferred` marks that guess so callers stay lenient.
 */
export function scholarshipMinGpa5(scholarship) {
  const min = Number(scholarship?.minGPA);
  if (!Number.isFinite(min) || min <= 0) return null;
  const stated = isValidScale(scholarship?.minGPAScale);
  const scale = stated ? Number(scholarship.minGPAScale) : min > 4 ? 5 : 4;
  const value = toBaseScale(min, scale);
  return value == null ? null : { value, scale, inferred: !stated, raw: min };
}

export const formatGpa5 = (n) => Number(n).toFixed(2);
