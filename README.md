# ScholarMatch — Scholarship & Government Scheme Eligibility Checker

**VTU Community Project / Societal Project · 2025 Scheme · Course Code 1BCP308 · Topic 46**

## Problem statement

Students often have to search several government and institutional websites to learn what scholarships may fit their circumstances. Scheme rules can be difficult to compare, and eligibility, documents and application windows change over time. ScholarMatch is a local-first discovery tool that gives students one place to enter a basic study profile, compare it with a small reference library and follow official links for confirmation.

## Project objectives

- Demonstrate how structured public information can make scholarship discovery easier.
- Match a student's profile against explicit eligibility rules.
- Explain which known criteria fit, fail or still need checking.
- Keep the interface accessible to students without requiring an account or collecting highly sensitive identifiers.
- Direct students to the scheme provider for authoritative, current information.

## Proposed solution

ScholarMatch is a responsive static website. Students enter their state, category, gender/disability status where relevant, education level, course, year, college type, percentage and approximate annual family income. The browser compares those answers with the criteria in `data/scholarships.json`, shows a reasoned status for each scheme and links to the relevant official site. Profile and saved-scheme tracking data are stored in that browser's LocalStorage.

## Technology stack

- HTML5 for semantic page structure and form controls.
- CSS3 for responsive layouts, visual design, motion preferences and print styling.
- Plain JavaScript for form validation, matching, filtering, details, bookmarks and application tracking.
- JSON for the scheme library.
- LocalStorage for the student profile and saved application statuses.

No account, server-side database, Firebase or paid API is used. Scheme information is loaded with `fetch`, so the website should be served over HTTP rather than opened as a `file://` URL.

## System architecture

```text
index.html ── page sections and form
     │
     ├── styles.css ── responsive layout, components and print rules
     │
     └── app.js ── validation, matching, filters, details and LocalStorage
             │
             └── data/scholarships.json ── scheme records, rules and sources
```

### Scheme data structure

Each item in `data/scholarships.json` has an `id`, name and provider, category, education levels, summary, benefit description, explicit `criteria`, document checklist, application steps, deadline information, official source and portal links, and a verification note. `criteria` contains only rules the matcher can evaluate from collected answers. Conditions such as an institution list, admission route or certificate threshold that the form cannot verify are recorded in `unknownCriteria` and keep a passing result in **Potentially eligible** status.

The library intentionally leaves `deadline` empty where a stable, current closing date was not confirmed. A null deadline is presented as “check official portal,” not inferred from a previous cycle. Benefit summaries point students back to the current scheme rules where amounts or components depend on course, state or year.

## How the matching algorithm works

For every scheme, `app.js` evaluates its structured criteria against the submitted profile:

1. Explicit rules such as annual income ceiling, category, state, education level and gender become pass or fail checks.
2. A hard failure on a listed mandatory condition gives **Not eligible**, with the failed condition shown as the reason.
3. If no evaluated mandatory condition fails but the record or profile has criteria that still need verification, the result is **Potentially eligible**. Missing or uncollected information is not treated as a pass.
4. **Eligible** is reserved for records where every evaluated mandatory check passes and no unresolved condition remains. The included government schemes deliberately retain unresolved conditions, so students are directed to verify them before applying.

This is a first-pass information aid, not the provider's decision engine. It does not award a scholarship, determine merit rank, validate certificates or replace portal checks.

## Features implemented

- Responsive home page, navigation, process guide, benefits, scheme cards and footer.
- Three-step form with required-field, numeric and percentage validation.
- Rule-based matching with reasons for passed, failed and unresolved conditions.
- Results counts, text search, status/category/education filters and sorting.
- Scheme detail dialogs with source, documents, steps, deadline caveat and official portal link.
- Save/remove bookmarks, local application status (Not Started, Application In Progress, Applied) and saved-only results view.
- Browser print flow for saving results as PDF.
- Reset control to clear profile and saved data.
- Reduced-motion support and mobile navigation.
- Eight discovery records for central and Karnataka scholarship programs. Records include official links and explicitly disclose where individual current-year rules need confirmation.

## Run locally

Use Python's built-in static server from the project directory:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000>. You can also use another static web server. A modern browser with JavaScript enabled is required. Google Fonts are an optional network resource; fallback fonts are declared in CSS.

## Project structure

```text
ScholarMatch/
├── index.html
├── styles.css
├── app.js
├── data/
│   └── scholarships.json
└── README.md
```

## Future enhancements

- Verify and version each scheme against its latest official guidelines with a dated source log.
- Add per-state departmental records and a maintained institution directory.
- Add language choices, stronger accessibility testing and optional downloadable checklists.
- Add user-reviewed opportunity updates without storing unnecessary personal data.

## Limitations and disclaimer

This is an academic demonstration and is not affiliated with a government department, AICTE or the National Scholarship Portal. Scheme rules, funding, institution lists and dates can change and may vary by state, course, academic year or applicant circumstances. Some records are discovery entries rather than fully verified scheme rules. The matcher cannot verify documents, board percentile, admission route, institution approval, family composition or certificate thresholds. It may miss schemes that are not in its small dataset. Students must read current official guidelines and confirm all details with the scheme authority before applying. No Aadhaar number, bank account, password or user account is requested. The site stores the profile and bookmarks locally in the browser; clearing browser storage removes them.
