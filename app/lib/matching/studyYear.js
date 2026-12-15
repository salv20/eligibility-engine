// app/lib/matching/studyYear.js
//
// Year-of-study rules for Nigerian scholarships ("200L only", "300 level and
// above", "newly admitted", "penultimate year", "final year"...).
//
// Everything here is a pure function. No AI, no I/O.
//
// Rule shape (same as Scholarship.yearRules):
//   { exactYears: [Number], minYear: Number|null, maxYear: Number|null,
//     relative: "incoming"|"penultimate"|"final"|"continuing"|null }
// All present parts must hold (AND). Relative rules need the applicant's
// programmeDuration, because "final" means year === duration.
//
// Imports use an explicit ".js" so Node can load this file in tests and scripts.

import { STUDY_YEAR } from "./config.js";

const YEAR_MIN = STUDY_YEAR.minYear;
const YEAR_MAX = STUDY_YEAR.maxYear;

export const RELATIVE_VALUES = ["incoming", "penultimate", "final", "continuing"];
export const ADMISSION_STATUSES = ["", "admitted_not_started", "enrolled", "graduated"];

const inRange = (n) => Number.isInteger(n) && n >= YEAR_MIN && n <= YEAR_MAX;

const WORD_YEARS = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8,
  first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8,
  "1st": 1, "2nd": 2, "3rd": 3, "4th": 4, "5th": 5, "6th": 6, "7th": 7, "8th": 8,
};
const wordToYear = (w) => WORD_YEARS[String(w).toLowerCase()] ?? null;

const ORD_SRC = "first|second|third|fourth|fifth|sixth|seventh|eighth|[1-8](?:st|nd|rd|th)";
const NUM_WORD_SRC = "one|two|three|four|five|six|seven|eight";

// ── Small helpers ───────────────────────────────────────────────────────────

export const emptyYearRules = () => ({
  exactYears: [],
  minYear: null,
  maxYear: null,
  relative: null,
});

export function hasYearRules(rules) {
  return Boolean(
    rules &&
      (rules.exactYears?.length || rules.minYear || rules.maxYear || rules.relative),
  );
}

/** Clean up rules from any source (Gemini, DB, admin form) into the canonical shape. */
export function normalizeYearRules(raw) {
  const out = emptyYearRules();
  if (!raw || typeof raw !== "object") return out;

  const toYear = (v) => {
    if (v == null || v === "") return null;
    const n = typeof v === "number" ? v : parseLegacyYearOfStudy(v);
    return inRange(n) ? n : null;
  };

  const list = Array.isArray(raw.exactYears) ? raw.exactYears : [];
  out.exactYears = [...new Set(list.map(toYear).filter((n) => n !== null))].sort((a, b) => a - b);

  const min = toYear(raw.minYear);
  const max = toYear(raw.maxYear);
  if (min && max && min > max) {
    // contradictory, trust neither
  } else {
    out.minYear = min;
    out.maxYear = max;
  }

  const rel = typeof raw.relative === "string" ? raw.relative.trim().toLowerCase() : "";
  out.relative = RELATIVE_VALUES.includes(rel) ? rel : null;
  return out;
}

export function sameYearRules(a, b) {
  const x = normalizeYearRules(a);
  const y = normalizeYearRules(b);
  return (
    x.minYear === y.minYear &&
    x.maxYear === y.maxYear &&
    x.relative === y.relative &&
    x.exactYears.join(",") === y.exactYears.join(",")
  );
}

const levelLabel = (y) => `${y}00L`;
const RELATIVE_LABELS = {
  incoming: "newly admitted students",
  penultimate: "penultimate-year students",
  final: "final-year students",
  continuing: "continuing students",
};

function joinOr(items) {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} or ${items[items.length - 1]}`;
}

/** Human-readable summary of a rule set, e.g. "200L and above, final-year students". */
export function describeYearRules(rules) {
  const r = normalizeYearRules(rules);
  const parts = [];
  if (r.exactYears.length) parts.push(joinOr(r.exactYears.map(levelLabel)));
  if (r.minYear && r.maxYear) parts.push(`${levelLabel(r.minYear)} to ${levelLabel(r.maxYear)}`);
  else if (r.minYear) parts.push(`${levelLabel(r.minYear)} and above`);
  else if (r.maxYear) parts.push(`up to ${levelLabel(r.maxYear)}`);
  if (r.relative) parts.push(RELATIVE_LABELS[r.relative]);
  return parts.join(", ");
}

const isBachelors = (v) => /^\s*(?:bachelors?|undergraduate)/i.test(String(v ?? ""));

// ── Parsing numbers from profile data ───────────────────────────────────────

/** programmeDuration from "5", 5, "5 years", "5-year", "five years". Null if unusable. */
export function parseProgrammeDuration(value) {
  if (value == null || value === "") return null;
  if (typeof value === "number") return inRange(value) ? value : null;
  const t = String(value).toLowerCase().trim();
  const digit = t.match(/^([1-8])(?:\.0+)?(?:\s*-?\s*(?:years?|yrs?|y))?$/);
  if (digit) return Number(digit[1]);
  const word = t.match(new RegExp(`^(${NUM_WORD_SRC})(?:[\\s-]*(?:years?|yrs?))?$`));
  return word ? WORD_YEARS[word[1]] : null;
}

/**
 * Tolerant parser for currentYearOfStudy, including legacy free-text values.
 * "3", 3, "300L", "300 level", 300, "Year 3", "third year", "3rd year" -> 3
 * "Final year" -> programmeDuration (only if known), "penultimate" -> duration - 1
 * Anything ambiguous or unparseable ("100L - 200L", "2025", "n/a") -> null.
 */
export function parseLegacyYearOfStudy(value, { programmeDuration } = {}) {
  if (value == null || value === "") return null;
  if (typeof value === "number") {
    if (inRange(value)) return value;
    return Number.isInteger(value / 100) && inRange(value / 100) ? value / 100 : null;
  }
  if (typeof value !== "string") return null;

  const t = value.toLowerCase().replace(/[–—]/g, "-").replace(/\s+/g, " ").trim();
  if (!t) return null;

  const plain = t.match(/^(\d{1,3})(?:\.0+)?$/);
  if (plain) {
    const n = Number(plain[1]);
    if (inRange(n)) return n;
    return n % 100 === 0 && inRange(n / 100) ? n / 100 : null;
  }

  const found = new Set();
  for (const m of t.matchAll(/\b([1-8])00\s*-?\s*(?:levels?|lvls?|l)\b/g)) found.add(Number(m[1]));
  for (const m of t.matchAll(new RegExp(`\\b(${ORD_SRC})[\\s-]*(?:year|yr)s?\\b`, "g"))) {
    found.add(wordToYear(m[1]));
  }
  for (const m of t.matchAll(new RegExp(`\\b(?:year|yr)s?[\\s-]*(${NUM_WORD_SRC}|[1-8])\\b`, "g"))) {
    found.add(/^\d$/.test(m[1]) ? Number(m[1]) : wordToYear(m[1]));
  }
  if (/^(?:[1-8])(?:st|nd|rd|th)$/.test(t)) found.add(wordToYear(t));
  if (/\b(?:freshers?|freshmen|freshman)\b/.test(t)) found.add(1);

  const duration = parseProgrammeDuration(programmeDuration);
  if (/\bpenultimate\b/.test(t) && duration && duration >= 2) found.add(duration - 1);
  else if (/\bfinal(?:[\s-]*(?:year|level))?\b/.test(t) && duration) found.add(duration);

  found.delete(null);
  return found.size === 1 ? [...found][0] : null;
}

/**
 * Migration helper for one profile.academic object. Never throws, never guesses:
 * what it cannot parse stays blank. Returns the new values plus `changed`.
 */
export function migrateLegacyAcademic(academic = {}) {
  const a = academic || {};
  const programmeDuration = parseProgrammeDuration(a.programmeDuration);
  const currentYearOfStudy = parseLegacyYearOfStudy(a.currentYearOfStudy, { programmeDuration });

  let admissionStatus = ADMISSION_STATUSES.includes(a.admissionStatus) ? a.admissionStatus : "";
  if (!admissionStatus && typeof a.currentYearOfStudy === "string") {
    const t = a.currentYearOfStudy.toLowerCase().trim();
    if (/^(?:graduated|alumni|alumnus|alumna|completed|finished)\b/.test(t)) {
      admissionStatus = "graduated";
    } else if (/\b(?:newly\s+admitted|admitted|not\s+(?:yet\s+)?started|awaiting\s+resumption)\b/.test(t)) {
      admissionStatus = "admitted_not_started";
    }
  }

  const changed =
    a.currentYearOfStudy !== currentYearOfStudy ||
    (a.programmeDuration ?? null) !== programmeDuration ||
    (a.admissionStatus ?? "") !== admissionStatus;

  return { currentYearOfStudy, programmeDuration, admissionStatus, changed };
}

// ── Extraction (deterministic, regex only) ──────────────────────────────────

const MARK = (n) => `«${n}»`;

const NEG_BEFORE =
  /\b(?:not|never|except|excluding|excludes?|excluded|ineligible|cannot|can't|other\s+than|apart\s+from)\b/i;
const NEG_AFTER =
  /\b(?:not\s+(?:eligible|allowed|qualified|open|permitted|accepted)|ineligible|cannot\s+apply|can't\s+apply|are\s+excluded|excluded)\b/i;

/** True when the phrase at [idx, idx+len) sits in a negated clause ("not open to 100L"). */
function isNegated(str, idx, len) {
  const before = str.slice(Math.max(0, idx - 40), idx).split(/[.,;:()]/).pop();
  const after = str.slice(idx + len, idx + len + 40).split(/[.,;:()]/)[0];
  return NEG_BEFORE.test(before) || NEG_AFTER.test(after);
}

// "first year" is only a student rule when it clearly describes students.
// "first year tuition" and "for the first year only" are about money, not eligibility.
const STUDENT_AFTER =
  /^\s*(?:students?|undergraduates?|candidates?|applicants?|and\s+(?:above|up|higher|beyond|below|lower)|or\s+(?:above|higher|below)|\+)/i;
const STUDENT_BEFORE =
  /\b(?:in|into|currently\s+in|enrolled\s+in|studying\s+in|entering)\s+(?:their\s+|the\s+|your\s+|his\s+|her\s+|a\s+)?$/i;

function looksLikeStudentYear(str, idx, len) {
  const after = str.slice(idx + len, idx + len + 40);
  const before = str.slice(Math.max(0, idx - 30), idx);
  return STUDENT_AFTER.test(after) || STUDENT_BEFORE.test(before);
}

/** Replace every year-of-study expression in a sentence with a «n» marker. */
function markLevels(sentence) {
  let s = sentence;

  // "100 and 200 level", "200/300L", "100 to 300 level": one suffix for several numbers
  s = s.replace(
    /\b[1-8]00(?:\s*(?:,|and|or|&|\/|to|through|-)\s*[1-8]00)+\s*-?\s*(?:levels?|lvls?|l)\b/gi,
    (m) =>
      m
        .replace(/\b([1-8])00\b/g, (_, d) => MARK(d))
        .replace(/\s*-?\s*(?:levels?|lvls?|l)$/i, ""),
  );

  // "100L", "200 level", "300-level", "400 Lvl"
  s = s.replace(/\b([1-8])00\s*-?\s*(?:levels?|lvls?|l)\b/gi, (_, d) => MARK(d));

  // "first year", "first and second year", "3rd year"
  s = s.replace(
    new RegExp(
      `\\b((?:${ORD_SRC})(?:\\s*(?:,|and|or|&|/|to|-)\\s*(?:${ORD_SRC}))*)[\\s-]*years?\\b`,
      "gi",
    ),
    (m, list, offset, str) => {
      if (!looksLikeStudentYear(str, offset, m.length)) return m;
      return list.replace(new RegExp(ORD_SRC, "gi"), (w) => MARK(wordToYear(w)));
    },
  );

  // "year 2 students", "year three and above"
  s = s.replace(
    new RegExp(`\\byears?[\\s-]*(${NUM_WORD_SRC}|[1-8])\\b`, "gi"),
    (m, d, offset, str) => {
      if (!looksLikeStudentYear(str, offset, m.length)) return m;
      return MARK(/^\d$/.test(d) ? d : wordToYear(d));
    },
  );

  return s;
}

const span = (a, b, interval) => {
  if (a > b || b < YEAR_MIN || a > YEAR_MAX) return null;
  const years = new Set();
  for (let y = Math.max(a, YEAR_MIN); y <= Math.min(b, YEAR_MAX); y++) years.add(y);
  return years.size ? { years, interval } : null;
};

const AFTER_UP =
  /^\s*(?:students?\s*)?(?:\+|(?:(?:and|or|&)\s+)?(?:above|up(?:wards?)?(?!\s+to\b)|higher|beyond|onwards?)\b)/i;
const AFTER_DOWN =
  /^\s*(?:students?\s*)?(?:(?:and|or|&)\s+(?:below|lower|under)|downwards?)\b/i;
const BEFORE_MIN_INCL =
  /(?:\bfrom|\bat\s+least|\bminimum(?:\s+of)?|\bno\s+lower\s+than|\bstarting(?:\s+from|\s+at)?|\bbeginning(?:\s+from|\s+at)?)\s*$/i;
const BEFORE_MIN_EXCL = /(?:\babove|\bbeyond|\bhigher\s+than|\bafter|\bover)\s*$/i;
const BEFORE_MAX_INCL =
  /(?:\bup\s+to|\bno\s+higher\s+than|\bat\s+most|\bmaximum(?:\s+of)?|\buntil|\btill|\bthrough)\s*$/i;
const BEFORE_MAX_EXCL = /(?:\bbelow|\bbefore|\blower\s+than|\bunder)\s*$/i;

function classify(y, before, after) {
  if (AFTER_UP.test(after)) return span(y, YEAR_MAX, true);
  if (AFTER_DOWN.test(after)) return span(YEAR_MIN, y, true);
  if (BEFORE_MIN_INCL.test(before)) return span(y, YEAR_MAX, true);
  if (BEFORE_MIN_EXCL.test(before)) return span(y + 1, YEAR_MAX, true);
  if (BEFORE_MAX_INCL.test(before)) return span(YEAR_MIN, y, true);
  if (BEFORE_MAX_EXCL.test(before)) return span(YEAR_MIN, y - 1, true);
  return { years: new Set([y]), interval: false };
}

const RANGE_CONNECTOR = String.raw`(?:-|to|through|until|till|(?:and|or)\s+up\s+to)`;

const FINAL_BLOCKERS =
  "project|thesis|dissertation|results?|cgpa|gpa|grades?|transcripts?|fees?|tuition|exams?|examinations?|research|essay|papers?|courses?";

const STUDENT_WORD =
  /\b(?:students?|undergraduates?|universit\w*|degree|bachelor\w*|polytechnic|college|programme|program|course)\b/i;
const CONTEST_WORD =
  /\b(?:interview|shortlist\w*|selected|notified|announce\w*|stage|round|winners?|prize|contest|competition|panel)\b/i;

const RELATIVE_PATTERNS = [
  [
    "incoming",
    /\b(?:freshers?|freshmen|freshman)\b|\bfresh\s+(?:students?|undergraduates?|intake|entrants?)\b|\bnewly[\s-]*(?:admitted|enrolled|matriculated)\b|\bnew\s+(?:students?|undergraduates?|entrants?|intake)\b|\bincoming\s+(?:students?|undergraduates?|freshmen|class|intake)\b|\bjust\s+(?:got\s+)?admitted\b/gi,
  ],
  ["penultimate", /\bpenultimate\b|\b(?:second|next)[\s-]to[\s-]last\b/gi],
  [
    "continuing",
    /\b(?:continuing|returning|existing)\s+(?:students?|undergraduates?)\b/gi,
  ],
  [
    "final",
    new RegExp(
      `\\bfinal[\\s-]*(?:year|level)\\b(?!\\s*(?:${FINAL_BLOCKERS})\\b)|\\blast\\s+year\\s+of\\s+(?:study|their|undergraduate|the\\s+(?:programme|program|degree|course))|\\bfinalists?\\b`,
      "gi",
    ),
  ],
];

function findRelatives(sentence) {
  const found = new Set();
  for (const [name, re] of RELATIVE_PATTERNS) {
    for (const m of sentence.matchAll(re)) {
      if (isNegated(sentence, m.index, m[0].length)) continue;
      if (/finalist/i.test(m[0]) && (!STUDENT_WORD.test(sentence) || CONTEST_WORD.test(sentence))) {
        continue;
      }
      found.add(name);
    }
  }
  return found;
}

function analyseSentence(raw) {
  const sets = [];
  let s = markLevels(raw);

  // "between 200L and 400L"
  s = s.replace(/\bbetween\s+«([1-8])»\s+and\s+«([1-8])»/gi, (m, a, b, offset, str) => {
    if (!isNegated(str, offset, m.length)) {
      sets.push(span(Math.min(+a, +b), Math.max(+a, +b), true));
    }
    return " ";
  });

  // "200L - 400L", "100L to 300L", "200L and up to 400L"
  s = s.replace(
    new RegExp(String.raw`«([1-8])»\s*${RANGE_CONNECTOR}\s*«([1-8])»`, "gi"),
    (m, a, b, offset, str) => {
      if (!isNegated(str, offset, m.length)) {
        sets.push(span(Math.min(+a, +b), Math.max(+a, +b), true));
      }
      return " ";
    },
  );

  for (const m of s.matchAll(/«([1-8])»/g)) {
    if (isNegated(s, m.index, m[0].length)) continue;
    const before = s.slice(Math.max(0, m.index - 30), m.index);
    const after = s.slice(m.index + m[0].length, m.index + m[0].length + 30);
    sets.push(classify(Number(m[1]), before, after));
  }

  return { sets: sets.filter(Boolean), relatives: findRelatives(raw) };
}

function collectStrings(input) {
  if (input == null) return [];
  if (typeof input === "string") return [input];
  if (Array.isArray(input)) return input.flatMap(collectStrings);
  if (typeof input === "object") {
    return [input.title, input.description, input.eligibility].flatMap(collectStrings);
  }
  return [];
}

const toSentences = (input) =>
  collectStrings(input)
    .flatMap((t) => t.split(/(?<=[.!?;])\s+|\n+|•/))
    .map((t) => t.replace(/[–—]/g, "-").trim())
    .filter(Boolean);

/**
 * Pull year-of-study rules out of free text. Accepts a string, an array of
 * strings, or { title, description, eligibility }.
 *
 * Conservative by design: a phrase inside a negated clause is ignored, and when
 * the text states different years in different places the widest set wins, so a
 * parsing doubt never wrongly rules out an applicant.
 */
export function extractYearRules(input) {
  const years = new Set();
  let anyInterval = false;
  const relatives = new Set();

  for (const sentence of toSentences(input)) {
    const { sets, relatives: rel } = analyseSentence(sentence);
    for (const set of sets) {
      set.years.forEach((y) => years.add(y));
      if (set.interval) anyInterval = true;
    }
    rel.forEach((r) => relatives.add(r));
  }

  const rules = emptyYearRules();
  if (years.size) {
    const sorted = [...years].sort((a, b) => a - b);
    const contiguous = sorted[sorted.length - 1] - sorted[0] + 1 === sorted.length;
    if (anyInterval && contiguous) {
      rules.minYear = sorted[0] > YEAR_MIN ? sorted[0] : null;
      rules.maxYear = sorted[sorted.length - 1] < YEAR_MAX ? sorted[sorted.length - 1] : null;
    } else {
      rules.exactYears = sorted;
    }
  }
  // Two different relative phrases cannot be stored as one value, so store none.
  if (relatives.size === 1) rules.relative = [...relatives][0];
  return rules;
}

const YEAR_HINT = /\b(?:levels?|years?|fresh\w*|final|penultimate|finalists?|newly|[1-8]00\s*l)\b/i;

/**
 * Cross-check AI-extracted rules against the regex result.
 * The regex wins whenever it found anything. AI rules are used only when the
 * regex found nothing AND the source text contains some year-of-study wording.
 * Returns { rules, source: "regex"|"ai"|"none", conflict }.
 */
export function reconcileYearRules(aiRules, regexRules, text) {
  const ai = normalizeYearRules(aiRules);
  const rx = normalizeYearRules(regexRules);

  if (hasYearRules(rx)) {
    return {
      rules: rx,
      source: "regex",
      conflict: hasYearRules(ai) && !sameYearRules(ai, rx),
    };
  }
  const grounded = text === undefined || YEAR_HINT.test(String(text));
  if (hasYearRules(ai) && grounded) return { rules: ai, source: "ai", conflict: false };
  return { rules: emptyYearRules(), source: "none", conflict: false };
}

/** Backfill decision for one stored scholarship. Never overwrites existing rules. */
export function planYearRulesBackfill(doc) {
  if (hasYearRules(normalizeYearRules(doc?.yearRules))) {
    return { action: "skip", reason: "has_rules" };
  }
  const found = extractYearRules({
    title: doc?.title,
    description: doc?.description,
    eligibility: doc?.eligibility,
  });
  if (!hasYearRules(found)) return { action: "skip", reason: "no_match" };
  return { action: "set", rules: found };
}

// ── Evaluation ──────────────────────────────────────────────────────────────

const FIELD_LABELS = {
  studyLevel: "level of study",
  currentYearOfStudy: "current year of study",
  programmeDuration: "programme length",
};

function checkAt(r, y, { duration, admitted }) {
  const fails = [];
  const missing = [];
  if (r.exactYears.length && !r.exactYears.includes(y)) fails.push("exact");
  if (r.minYear && y < r.minYear) fails.push("min");
  if (r.maxYear && y > r.maxYear) fails.push("max");

  if (r.relative === "incoming" && !(admitted || y === 1)) fails.push("incoming");
  if (r.relative === "continuing" && (admitted || y < 2)) fails.push("continuing");
  if (r.relative === "final" || r.relative === "penultimate") {
    if (!duration || y > duration) {
      missing.push("programmeDuration");
    } else if (y !== (r.relative === "final" ? duration : duration - 1)) {
      fails.push(r.relative);
    }
  }
  return { fails, missing };
}

/**
 * Check an applicant's academic profile against a scholarship's year rules.
 *
 * @param rules     Scholarship.yearRules
 * @param academic  { studyLevel, currentYearOfStudy, programmeDuration, admissionStatus }
 * @param options   { levelTags } the scholarship's levelTags. When given, year
 *                  rules apply only if it includes the applicant's level (Bachelors).
 * @returns { status: "ok"|"blocked"|"needs_info"|"borderline", missingField, message, applied }
 *          "borderline" means the applicant would pass after moving up a year.
 *          It is not eligible and must not be shown as a full match.
 */
export function evaluateYear(rules, academic, options = {}) {
  const r = normalizeYearRules(rules);
  const notApplied = { status: "ok", missingField: null, message: "", applied: false };
  if (!hasYearRules(r)) return notApplied;

  const tags = options?.levelTags;
  if (Array.isArray(tags) && !tags.some(isBachelors)) return notApplied;

  const label = describeYearRules(r);
  const result = (status, message, missingField = null) => ({
    status,
    missingField,
    message,
    applied: true,
  });
  const needsInfo = (field) =>
    result(
      "needs_info",
      `Add your ${FIELD_LABELS[field]} to check this scholarship's year rule (${label}).`,
      field,
    );

  const a = academic || {};
  if (!String(a.studyLevel ?? "").trim()) return needsInfo("studyLevel");
  if (!isBachelors(a.studyLevel)) return notApplied;

  const admission = String(a.admissionStatus ?? "").trim();
  if (admission === "graduated") {
    return result("blocked", `Restricted to ${label}. Your profile says you have already graduated.`);
  }

  const duration = parseProgrammeDuration(a.programmeDuration);
  const reported = parseLegacyYearOfStudy(a.currentYearOfStudy, { programmeDuration: duration });
  const admitted = admission === "admitted_not_started";
  const year = reported ?? (admitted ? 1 : null);
  if (year == null) return needsInfo("currentYearOfStudy");

  const ctx = { duration, admitted };
  const yearText = admitted && reported == null ? "newly admitted" : levelLabel(year);
  const now = checkAt(r, year, ctx);

  if (now.fails.length) {
    if (!admitted) {
      for (let k = 1; k <= STUDY_YEAR.borderlineYearsAhead; k++) {
        const next = checkAt(r, year + k, ctx);
        if (!next.fails.length && !next.missing.length) {
          return result(
            "borderline",
            `Restricted to ${label}. You are in ${yearText} and would qualify after moving up to ${levelLabel(year + k)}.`,
          );
        }
      }
    }
    return result("blocked", `Restricted to ${label}. You are in ${yearText}.`);
  }

  if (now.missing.length) {
    if (duration && year > duration) {
      return result(
        "needs_info",
        `Your year of study (${levelLabel(year)}) is higher than your programme length (${duration} years). Please check your profile.`,
        "programmeDuration",
      );
    }
    return needsInfo(now.missing[0]);
  }

  return result("ok", `Your year of study (${yearText}) fits: ${label}.`);
}
