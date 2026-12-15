// lib/ai/genderRestriction.js

export function parseGenderRestriction(raw) {
  const t = String(raw ?? "")
    .toLowerCase()
    .trim();
  if (
    !t ||
    /open to all|all genders|not stated|no restriction|^none$|^any$/.test(t)
  ) {
    return null;
  }

  const female = /\b(female|females|women|woman|girl|girls)\b/.test(t);
  const male = /\b(male|males|men|man|boy|boys)\b/.test(t);

  if (female && male) return null;
  if (female) return "female";
  if (male) return "male";
  return null;
}

// For the Mongoose setter: always store "female", "male" or "".
export const normalizeGenderRestriction = (raw) =>
  parseGenderRestriction(raw) ?? "";
