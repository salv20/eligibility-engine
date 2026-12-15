import { DEGREE_CLASSES, isGraduated } from "../graduate.js";
import { DEGREE_CLASS_MIN_CGPA } from "./config.js";
import { applicantGpa5 } from "./gpa.js";

const pro = (text) => ({ type: "pro", text });
const warn = (text) => ({ type: "warn", text });
const req = (text) => ({ type: "req", text });
const isNigerian = (n) => /^\s*nigeria/i.test(String(n ?? ""));

export function classIndexFromCgpa5(value) {
  const i = DEGREE_CLASS_MIN_CGPA.findIndex((min) => value >= min);
  return i === -1 ? DEGREE_CLASSES.length - 1 : i;
}

export function evaluateGraduateRules(s, profile, now = Date.now()) {
  const p = profile?.personal || {};
  const a = profile?.academic || {};
  const out = { blockers: [], needsInfo: [], notes: [], soft: [], verified: 0 };
  const graduated = isGraduated(a);

  if (s.audience === "students" && graduated) {
    out.blockers.push("Open to current students only, and you have graduated.");
  } else if (s.audience === "graduates" && !graduated) {
    out.soft.push(15);
    out.notes.push(
      warn("Aimed at graduates. Check whether final-year students can apply."),
    );
  } else if (s.audience) {
    out.verified++;
    out.notes.push(
      pro(
        s.audience === "graduates"
          ? "It is open to graduates like you."
          : "It is open to current students.",
      ),
    );
  }

  const need = DEGREE_CLASSES.indexOf(s.minDegreeClass);
  if (need >= 0) {
    const declared = graduated ? DEGREE_CLASSES.indexOf(a.degreeClass) : -1;
    const gpa = applicantGpa5(a.cgpa, a.gpaScale);
    const have =
      declared >= 0 ? declared : gpa ? classIndexFromCgpa5(gpa.value) : -1;

    if (have < 0) {
      out.needsInfo.push({
        field: graduated ? "academic.degreeClass" : "academic.cgpa",
        label: graduated ? "Degree class" : "CGPA",
      });
      out.notes.push(
        req(
          `It needs at least a ${s.minDegreeClass} degree. Add your ${graduated ? "degree class" : "CGPA"} to your profile.`,
        ),
      );
    } else if (have <= need) {
      out.verified++;
      out.notes.push(pro(`You meet the ${s.minDegreeClass} requirement.`));
    } else if (graduated) {
      out.blockers.push(
        `It needs at least a ${s.minDegreeClass} degree, and yours is ${DEGREE_CLASSES[have]}.`,
      );
    } else {
      out.soft.push(20);
      out.notes.push(
        warn(
          `It needs at least a ${s.minDegreeClass} degree. Your CGPA points to ${DEGREE_CLASSES[have]} right now.`,
        ),
      );
    }
  }

  // NYSC (Nigerian applicants only)
  if (s.nyscRequired === true && isNigerian(p.nationality)) {
    const st = a.nyscStatus;
    if (st === "completed" || st === "exempted") {
      out.verified++;
      out.notes.push(
        pro("You have completed NYSC or are exempted, as it requires."),
      );
    } else if (st === "serving") {
      out.soft.push(10);
      out.notes.push(
        warn(
          "It requires completed NYSC. You are still serving, so check the start date.",
        ),
      );
    } else if (!st && graduated) {
      out.needsInfo.push({
        field: "academic.nyscStatus",
        label: "NYSC status",
      });
      out.notes.push(
        req(
          "It requires completed NYSC. Add your NYSC status to your profile.",
        ),
      );
    } else {
      out.soft.push(25);
      out.notes.push(
        req("It requires completed NYSC, which you have not done yet."),
      );
    }
  }

  // How recently they graduated
  const max = Number(s.maxYearsSinceGraduation) || null;
  if (max && graduated) {
    const gradYear = Number(a.graduationYear);
    const window = `${max} year${max === 1 ? "" : "s"}`;
    if (!gradYear) {
      out.needsInfo.push({
        field: "academic.graduationYear",
        label: "Graduation year",
      });
      out.notes.push(
        req(
          `It is for people who graduated within ${window}. Add your graduation year to your profile.`,
        ),
      );
    } else {
      const ago = new Date(now).getFullYear() - gradYear;
      if (ago <= max) {
        out.verified++;
        out.notes.push(pro(`You graduated within its ${window} window.`));
      } else if (ago === max + 1) {
        out.soft.push(15);
        out.notes.push(
          warn(
            `It prefers graduates of the last ${window}, and you graduated in ${gradYear}.`,
          ),
        );
      } else {
        out.blockers.push(
          `It is for people who graduated within the last ${window}, and you graduated in ${gradYear}.`,
        );
      }
    }
  }

  return out;
}
