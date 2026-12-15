// Constants and helpers for graduates and the study/career goal.
export const DEGREE_CLASSES = [
  "First Class",
  "Second Class Upper",
  "Second Class Lower",
  "Third Class",
  "Pass",
];

export const NYSC_OPTIONS = [
  { value: "not_started", label: "Not yet started" },
  { value: "serving", label: "Currently serving" },
  { value: "completed", label: "Completed" },
  { value: "exempted", label: "Exempted" },
];
export const NYSC_STATUSES = NYSC_OPTIONS.map((o) => o.value);

export const LOOKING_FOR = ["study", "career"];
export const LOOKING_FOR_OPTIONS = [
  { value: "study", label: "Further study" },
  { value: "career", label: "Graduate programmes & internships" },
  { value: "both", label: "Both" },
];

export const WORK_LOCATIONS = [
  "Lagos",
  "Abuja",
  "Port Harcourt",
  "Ibadan",
  "Kano",
  "Enugu",
  "Remote",
];

export const isGraduated = (academic) =>
  academic?.admissionStatus === "graduated";

// Accepts the saved array or the form's single key ("study" | "career" | "both").
export function lookingForList(profile) {
  const v = profile?.preferences?.lookingFor;
  if (Array.isArray(v)) return v;
  if (v === "both") return LOOKING_FOR;
  return v ? [v] : [];
}

export const lookingForToList = (key) =>
  key === "both" ? LOOKING_FOR : key ? [key] : [];

export function lookingForToKey(list) {
  const study = list?.includes("study");
  const career = list?.includes("career");
  return study && career ? "both" : study ? "study" : career ? "career" : "";
}

export const wantsCareer = (profile) =>
  lookingForList(profile).includes("career");

// An empty choice keeps today's behaviour: study.
export const wantsStudy = (profile) => {
  const list = lookingForList(profile);
  return list.length === 0 || list.includes("study");
};
