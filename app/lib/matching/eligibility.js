import { institutionsMatch } from "../ai/Institutionmatch.js";
import { parseGenderRestriction } from "../ai/genderRestriction.js";
import { GPA_TOLERANCE_5, STUDY_YEAR } from "./config.js";
import { applicantGpa5, scholarshipMinGpa5, formatGpa5 } from "./gpa.js";
import { matchNationality, matchState } from "./countries.js";
import { evaluateYear } from "./studyYear.js";
import { evaluateGraduateRules } from "./graduateRules.js";

const pro = (text) => ({ type: "pro", text });
const warn = (text) => ({ type: "warn", text });
const req = (text) => ({ type: "req", text });
const list = (v) =>
  Array.isArray(v) ? v.map((x) => String(x).trim()).filter(Boolean) : [];
const norm = (v) =>
  String(v ?? "")
    .toLowerCase()
    .trim();

const YEAR_FIELD_LABELS = {
  studyLevel: "Study level",
  currentYearOfStudy: "Year of study",
  programmeDuration: "Programme length",
};

function ageFrom(dob, now) {
  if (!dob) return null;
  const d = dob instanceof Date ? dob : new Date(dob);
  if (Number.isNaN(d.getTime())) return null;
  const years = Math.floor((now - d.getTime()) / (365.2425 * 86400000));
  return years > 0 && years < 100 ? years : null;
}

// English tests: only IELTS and TOEFL scores compare safely against one number.
function englishMeetsMinimum(test, score, min) {
  const t = String(test || "").toUpperCase();
  const have = Number(score);
  const need = Number(min);
  if (!Number.isFinite(have) || !Number.isFinite(need) || !need) return null;
  if (t === "IELTS" && need <= 9) return have >= need;
  if (t === "TOEFL" && need > 9 && need <= 120) return have >= need;
  return null;
}

export function evaluateEligibility(s, profile, now = Date.now()) {
  const p = profile?.personal || {};
  const a = profile?.academic || {};
  const l = profile?.language || {};
  const blockers = [];
  const needsInfo = [];
  const notes = [];
  const soft = [];
  let verified = 0;

  const missing = (field, label, text) => {
    needsInfo.push({ field, label });
    notes.push(req(text));
  };

  // Gender
  const neededGender = parseGenderRestriction(s.genderRestrictions);
  if (neededGender) {
    const g = norm(p.gender);
    if (g === "male" || g === "female") {
      if (g === neededGender) {
        verified++;
        notes.push(
          pro(
            `This scholarship is for ${neededGender} applicants, which matches your profile.`,
          ),
        );
      } else
        blockers.push(
          `This scholarship is restricted to ${neededGender} applicants.`,
        );
    } else {
      missing(
        "personal.gender",
        "Gender",
        `This scholarship is restricted to ${neededGender} applicants. Add your gender to your profile so we can check it.`,
      );
    }
  }

  // Institution
  const institutions = list(s.eligibleInstitutions);
  if (institutions.length) {
    if (!a.institution) {
      missing(
        "academic.institution",
        "Institution",
        `Only students at ${institutions.join(", ")} can apply. Add your institution to your profile.`,
      );
    } else if (institutionsMatch(a.institution, institutions)) {
      verified++;
      notes.push(pro("You are enrolled at an eligible institution."));
    } else
      blockers.push(
        `Only students at ${institutions.join(", ")} can apply, not ${a.institution}.`,
      );
  }

  // State of origin
  const states = list(s.stateOfOriginRestrictions);
  if (states.length) {
    const r = matchState(p.stateOfOrigin, states);
    if (r === "no_applicant") {
      missing(
        "personal.stateOfOrigin",
        "State of origin",
        `Only indigenes of ${states.join(", ")} can apply. Add your state of origin to your profile.`,
      );
    } else if (r === "match") {
      verified++;
      notes.push(pro("Your state of origin qualifies you as an indigene."));
    } else blockers.push(`Only indigenes of ${states.join(", ")} can apply.`);
  }

  // Nationality
  const nationalities = list(s.nationalityRestrictions);
  if (nationalities.length) {
    const r = matchNationality(p.nationality, nationalities);
    if (r === "no_applicant") {
      missing(
        "personal.nationality",
        "Nationality",
        `Open to applicants from ${nationalities.join(", ")}. Add your nationality to your profile.`,
      );
    } else if (r === "match") {
      verified++;
      notes.push(pro("Your nationality is eligible."));
    } else if (r === "unknown") {
      needsInfo.push({
        field: "personal.nationality",
        label: "Nationality",
        confirm: true,
      });
      notes.push(
        warn(
          `Open to applicants from ${nationalities.join(", ")}. Check that your country qualifies.`,
        ),
      );
    } else
      blockers.push(
        `Open only to applicants from ${nationalities.join(", ")}.`,
      );
  }

  // Age
  const minAge = Number(s.minAge) || null;
  const maxAge = Number(s.maxAge) || null;
  if (minAge || maxAge) {
    const age = ageFrom(p.dob, now);
    const range =
      minAge && maxAge
        ? `${minAge} to ${maxAge}`
        : minAge
          ? `${minAge} or older`
          : `${maxAge} or younger`;
    if (age == null) {
      missing(
        "personal.dob",
        "Date of birth",
        `Applicants must be ${range}. Add your date of birth to your profile.`,
      );
    } else if ((minAge && age < minAge) || (maxAge && age > maxAge)) {
      blockers.push(`Applicants must be ${range}, and you are ${age}.`);
    } else {
      verified++;
      notes.push(pro(`Your age meets the requirement (${range}).`));
    }
  }

  // Year of study (100L, final year, penultimate...). Only applies to Bachelors
  // applicants and scholarships that list Bachelors; see matching/studyYear.js.
  const year = evaluateYear(s.yearRules, a, { levelTags: s.levelTags });
  if (year.applied) {
    if (year.status === "ok") {
      verified++;
      notes.push(pro(year.message));
    } else if (year.status === "blocked") {
      blockers.push(year.message);
    } else if (year.status === "borderline") {
      // // One year short. Never "eligible": ask the applicant to confirm timing.
      // needsInfo.push({
      //   field: "academic.currentYearOfStudy",
      //   label: "Year of study",
      //   confirm: true,
      // });
      // notes.push(warn(year.message));

      // One year short: lowers the eligibility score but does not block.
      soft.push(STUDY_YEAR.borderlinePenalty);
      notes.push(warn(year.message));
    } else {
      missing(
        `academic.${year.missingField}`,
        YEAR_FIELD_LABELS[year.missingField],
        year.message,
      );
    }
  }

  // GPA (everything compared on the 5-point scale)
  const min = scholarshipMinGpa5(s);
  if (min) {
    const mine = applicantGpa5(a.cgpa, a.gpaScale);
    if (!mine) {
      missing(
        "academic.cgpa",
        "CGPA",
        "Add your CGPA to your profile so we can check the GPA requirement.",
      );
    } else if (mine.value >= min.value) {
      verified++;
      notes.push(
        pro(
          `Your CGPA (${formatGpa5(mine.value)}/5) meets the minimum of ${formatGpa5(min.value)}/5.`,
        ),
      );
    } else {
      const gap = min.value - mine.value;
      const text = `Your CGPA (${formatGpa5(mine.value)}/5) is below the ${formatGpa5(min.value)}/5 minimum (${min.raw} on a ${min.scale}-point scale).`;
      if (gap <= GPA_TOLERANCE_5 || min.inferred) {
        soft.push(15);
        notes.push(warn(text));
      } else blockers.push(text);
    }
  }

  // English test (soft: waivers and retakes are common)
  if (s.requiresEnglishTest === true) {
    const test = norm(l.englishTest);
    if (!test) {
      missing(
        "language.englishTest",
        "English test",
        "An English test (IELTS, TOEFL or similar) is required. Add yours to your profile.",
      );
    } else if (test === "none") {
      soft.push(25);
      notes.push(
        req(
          "An English test (IELTS, TOEFL or similar) is required. Plan to sit one.",
        ),
      );
    } else {
      const meets = englishMeetsMinimum(
        l.englishTest,
        l.englishScore,
        s.minEnglishScore,
      );
      if (meets === false) {
        soft.push(25);
        notes.push(
          warn(
            `Your ${l.englishTest} score of ${l.englishScore} is below the required ${s.minEnglishScore}.`,
          ),
        );
      } else {
        verified++;
        notes.push(
          pro(
            meets === true
              ? `Your ${l.englishTest} score of ${l.englishScore} meets the minimum of ${s.minEnglishScore}.`
              : `You already have an English test (${l.englishTest}).`,
          ),
        );
      }
    }
  }

  const grad = evaluateGraduateRules(s, profile, now);
  blockers.push(...grad.blockers);
  needsInfo.push(...grad.needsInfo);
  notes.push(...grad.notes);
  soft.push(...grad.soft);
  verified += grad.verified;

  return { blockers, needsInfo, notes, soft, verified };
}

export function deriveStatus({
  blockers,
  needsInfo,
  verified,
  enrichmentStatus,
}) {
  if (blockers.length) return "ineligible";
  if (needsInfo.length) return "needs_info";
  if (verified > 0 && enrichmentStatus !== "partial") return "eligible";
  return "likely_eligible";
}

/** Eligibility dimension score (0-100) derived from the checks. */
export function eligibilityScore({ blockers, needsInfo, soft }) {
  if (blockers.length) return 15;
  const penalty =
    Math.min(30, needsInfo.length * 10) + soft.reduce((a, b) => a + b, 0);
  return Math.max(20, 100 - penalty);
}
