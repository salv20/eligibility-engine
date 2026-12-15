// lib/ai/institutionMatch.js

import { NIGERIAN_INSTITUTIONS } from "../../utils/nigerianInstitutions.js";

const ALIAS_TO_CANONICAL = NIGERIAN_INSTITUTIONS.reduce((map, inst) => {
  for (const alias of inst.aliases) {
    map[alias] = inst.name.toLowerCase();
  }
  return map;
}, {});

function normalize(name) {
  return (name || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function expandAlias(name) {
  const n = normalize(name);
  return ALIAS_TO_CANONICAL[n] || n;
}

function stripCommonWords(name) {
  return expandAlias(name)
    .replace(
      /\b(university|state|federal|of|the|technology|and|science|college|education|polytechnic)\b/g,
      " ",
    )
    .replace(/\s+/g, " ")
    .trim();
}

function tokenOverlap(a, b) {
  const setA = new Set(a.split(" ").filter(Boolean));
  const setB = new Set(b.split(" ").filter(Boolean));
  if (!setA.size || !setB.size) return 0;
  let shared = 0;
  for (const t of setA) if (setB.has(t)) shared++;
  return shared / Math.min(setA.size, setB.size);
}

export function institutionsMatch(
  studentInstitution,
  eligibleInstitutions = [],
) {
  if (!studentInstitution || !eligibleInstitutions.length) return false;

  const studentExpanded = expandAlias(studentInstitution);
  const studentStripped = stripCommonWords(studentInstitution);

  return eligibleInstitutions.some((raw) => {
    const targetExpanded = expandAlias(raw);
    const targetStripped = stripCommonWords(raw);

    if (studentExpanded === targetExpanded) return true;
    if (
      studentExpanded.includes(targetExpanded) ||
      targetExpanded.includes(studentExpanded)
    )
      return true;
    if (
      studentStripped &&
      targetStripped &&
      (studentStripped.includes(targetStripped) ||
        targetStripped.includes(studentStripped))
    )
      return true;

    return tokenOverlap(studentStripped, targetStripped) >= 0.6;
  });
}
