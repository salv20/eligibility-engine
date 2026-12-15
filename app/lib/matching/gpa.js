import { GPA_BASE_SCALE, VALID_GPA_SCALES } from "./config.js";

const isValidScale = (n) => VALID_GPA_SCALES.includes(Number(n));

export function toBaseScale(value, scale) {
  const v = Number(value);
  const s = Number(scale);
  if (!Number.isFinite(v) || v <= 0 || !Number.isFinite(s) || s <= 0)
    return null;
  if (v > s) return null;
  return Math.min(GPA_BASE_SCALE, (v / s) * GPA_BASE_SCALE);
}

export function applicantGpa5(cgpa, scale) {
  const v = Number(cgpa);
  if (!Number.isFinite(v) || v <= 0) return null;
  let s = Number(scale);
  const assumed = !isValidScale(s);
  if (assumed) s = v <= 5 ? 5 : v <= 10 ? 10 : v <= 100 ? 100 : NaN;
  const value = toBaseScale(v, s);
  return value == null ? null : { value, scale: s, assumed };
}

export function scholarshipMinGpa5(scholarship) {
  const min = Number(scholarship?.minGPA);
  if (!Number.isFinite(min) || min <= 0) return null;
  const stated = isValidScale(scholarship?.minGPAScale);
  const scale = stated ? Number(scholarship.minGPAScale) : min > 4 ? 5 : 4;
  const value = toBaseScale(min, scale);
  return value == null ? null : { value, scale, inferred: !stated, raw: min };
}

export const formatGpa5 = (n) => Number(n).toFixed(2);
