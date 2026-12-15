// All students and scholarships here are made up for demonstration.
import { evaluateEligibility, deriveStatus } from "../index.js";

const student = {
  personal: { gender: "female", stateOfOrigin: "Lagos", nationality: "Nigerian" },
  academic: { cgpa: 4.2, gpaScale: 5 },
};

const scholarships = [
  { title: "Sample Lagos Indigene Award", stateOfOriginRestrictions: ["Lagos"], minGPA: 3.5, minGPAScale: 5 },
  { title: "Sample Kano Indigene Award", stateOfOriginRestrictions: ["Kano"] },
  { title: "Sample Age-Limited Grant", maxAge: 25 },
];

for (const scholarship of scholarships) {
  const result = evaluateEligibility(scholarship, student);
  console.log(`\n${scholarship.title}: ${deriveStatus(result)}`);
  for (const reason of result.blockers) console.log(`  - ${reason}`);
  for (const note of result.notes) console.log(`  - ${note.text}`);
}
