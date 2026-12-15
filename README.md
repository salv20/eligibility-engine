# Eligibility Engine

Rule-based checks that tell a student whether they qualify for a scholarship, and why.
Built with Nigerian and other African applicants in mind. Extracted from [Nexea](https://www.nexeaapp.com).

It checks gender, institution, state of origin, nationality, age, year of study,
CGPA, English test and graduate requirements. It uses no AI model, database or network.

## Run it

Needs Node.js 20 or newer. There are no third-party dependencies.

    npm install
    npm start
    npm test

## Use it

    import { evaluateEligibility, deriveStatus } from "./index.js";

    const result = evaluateEligibility(
      { stateOfOriginRestrictions: ["Lagos"] },
      { personal: { stateOfOrigin: "Lagos" } },
    );
    deriveStatus(result); // "eligible"

The result lists `blockers`, `needsInfo` and `notes` that explain the decision.

## Known limitations

- Results are guidance only. Always confirm with the scholarship provider.
- Scholarship rules must be supplied as structured data. No dataset is included.
- The rules have not been independently audited for bias.
- Test coverage is small.
- `config.js` also holds ranking settings from Nexea that these checks do not use,
  including gender-based criteria scores that need review.

## Planned

- A documented format for scholarship rules.
- A small, verified open dataset.
- An on-device browser version.

## Licence

Apache-2.0
