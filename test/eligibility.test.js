import test from "node:test";
import assert from "node:assert/strict";
import {
  evaluateEligibility,
  deriveStatus,
} from "../app/lib/matching/eligibility.js";

const student = {
  personal: {
    gender: "female",
    stateOfOrigin: "Lagos",
    nationality: "Nigerian",
  },
  academic: { cgpa: 4.2, gpaScale: 5 },
};

const check = (rules, profile = student) => {
  const result = evaluateEligibility(rules, profile);
  return { ...result, status: deriveStatus(result) };
};

test("qualifies when the state matches", () => {
  assert.equal(
    check({ stateOfOriginRestrictions: ["Lagos"] }).status,
    "eligible",
  );
});

test("is blocked when the state does not match", () => {
  assert.equal(
    check({ stateOfOriginRestrictions: ["Kano"] }).status,
    "ineligible",
  );
});

test("asks for missing information instead of guessing", () => {
  const profile = { personal: {}, academic: {} };
  assert.equal(
    check({ genderRestrictions: "female" }, profile).status,
    "needs_info",
  );
});

test("blocks a CGPA far below the minimum", () => {
  assert.equal(check({ minGPA: 4.8, minGPAScale: 5 }).status, "ineligible");
});

test("never offers a women-only award to a man", () => {
  const man = { personal: { gender: "male" }, academic: {} };
  assert.equal(
    check({ genderRestrictions: "female" }, man).status,
    "ineligible",
  );
});
