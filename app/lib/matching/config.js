export const GPA_BASE_SCALE = 5;

export const VALID_GPA_SCALES = [4, 5, 10, 100];

export const GPA_TOLERANCE_5 = 0.25;

export const STATUS_CAPS = {
  ineligible: 30,
  needs_info: 79,
  likely_eligible: 89,
  eligible: 100,
};

export const OUTSIDE_FIELD_CAP = 45;

/** Rule score for each field relationship. */
export const FIELD_SCORES = {
  match: 100,
  related: 85,
  adjacent: 60,
  outside: 15,
  open: 75,
  unspecified: 70,
  unknown: 70,
};

export const STATUS_LABELS = {
  eligible: "Eligible",
  likely_eligible: "Likely eligible",
  needs_info: "Needs your info",
  ineligible: "Not eligible",
};

// Semantic matching (Phase 5)
export const SEMANTIC_WEIGHT = 0.3;

export const SEMANTIC_RANGE = { low: 0.55, high: 0.8 };

export const MIN_SEMANTIC_TEXT_CHARS = 25;

export const CANDIDATES = { vector: 150, recent: 100, numCandidates: 500 };

export const AI_SCOPE = "borderline";

// ── Study-year rules (100L, final year, penultimate, ...)
export const STUDY_YEAR = {
  applicableLevel: "Bachelors",
  minYear: 1,
  maxYear: 8,
  borderlineYearsAhead: 1,
  borderlinePenalty: 15,
};

export const WEIGHTS = {
  eligibility: 0.33,
  fit: 0.2,
  academic: 0.13,
  destination: 0.12,
  criteria: 0.12,
  strength: 0.06,
  timing: 0.04,
};

export const SELECTION_CRITERIA = [
  "merit",
  "need",
  "leadership",
  "research",
  "community",
  "innovation",
  "women",
  "disability",
  "other",
];

export const CRITERIA_FIT = {
  neutralScore: 70,
  minTextChars: 20,
  meritBands: [
    [4.5, 100],
    [4.0, 85],
    [3.5, 70],
    [3.0, 55],
    [0, 40],
  ], // CGPA on 5-point scale
  needScores: { High: 100, Medium: 70, Low: 25 },
  innovationMinSkills: 3,
  innovationScore: 80,
  womenScores: { female: 100, male: 35 },
  warnBelow: 50,
};

export const WHY_MATCHED = { minScore: 75, max: 3 };

export const PROFILE_ACCURACY = { good: 55, high: 80 };

export const AI_STORY = { minSignals: 2, minChars: 20 };

export const UNLOCK_HINTS_MAX = 5;

// Graduate programmes and internships
export const CAREER_TYPES = ["internship", "graduate_programme"];
export const isCareer = (s) => CAREER_TYPES.includes(s?.opportunityType);

export const CAREER_WEIGHTS = {
  eligibility: 0.4,
  fit: 0.3,
  academic: 0.05,
  destination: 0.05,
  criteria: 0.05,
  strength: 0.05,
  timing: 0.1,
};

export const weightsFor = (s) => (isCareer(s) ? CAREER_WEIGHTS : WEIGHTS);

export const DEGREE_CLASS_MIN_CGPA = [4.5, 3.5, 2.4, 1.5, 1.0];

export const CAREER_CANDIDATES = { vector: 0, recent: 300, numCandidates: 0 };

export const SECONDARY = "Secondary School (High School)";
