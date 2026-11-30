# ScholarMatch — Scholarship & Government Scheme Eligibility Checker

**VTU Community Project / Societal Project · 2025 Scheme · Course Code 1BCP308 · Topic 46**

## Problem statement

Students often have to search multiple government portals to find financial assistance for education. Eligibility requirements and application windows differ by scheme and can change each academic year. ScholarMatch brings a small, documented group of scholarship and welfare-scheme records into one student-friendly discovery tool.

## Project objectives

- Demonstrate a practical response to a student access-to-information problem.
- Compare a student profile with explicit scheme criteria.
- Explain which criteria match, fail, or still need confirmation.
- Link every scheme to a government source or official application portal.
- Keep the first version usable without an account, backend, or sensitive identity numbers.

## Proposed solution and features

- Responsive landing page, three-step eligibility form, results view and scheme detail dialog.
- Matching explanations grouped into **What fits**, **Why this does not fit**, and **Needs official verification**.
- Search, eligibility/category/education filters, sort options and print-to-PDF.
- Fresh/renewal, regular/distance study and other-scholarship questions for relevant rules.
- Karnataka SSP discovery entries for the Social Welfare (SC), Tribal Welfare (ST), and Backward Classes Welfare departments. These are department-specific starting points; current thresholds and award rules must still be checked in SSP.
- Saved schemes, persistent document checklists, official portal shortcuts and application-status tracking.
- English, Kannada and Hindi controls for common interface text. Government scheme rules and names remain in their source language where a translation could change policy meaning.
- Keyboard skip link, visible focus, accessible progress state, modal focus management, mobile navigation and reduced-motion support.
- Project and privacy explanation on the website itself.

## Technology stack

- HTML5, CSS3 and plain JavaScript.
- JSON in `data/scholarships.json` for scheme records, rule conditions, review dates and official sources.
- Browser LocalStorage for the student profile, saved items, checklist progress, tracker state and language choice.

No user accounts, Firebase, paid APIs or backend service are used. JSON is loaded with `fetch`, so run the site through a local web server rather than opening the HTML file directly.

## System architecture

```text
index.html ── structure, navigation, form, results, details and project info
   ├── styles.css ── visual layout and responsive design
   ├── improvements.css ── accessibility and additional interface styles
   ├── app.js ── validation, rules engine, search, details and local saved state
   ├── language.js ── English/Kannada/Hindi interface strings
   └── data/scholarships.json ── scholarship records and reviewed official sources
```

### Scheme record structure

Each record has an ID, provider, category, education levels, state scope, description, benefit notes, explicit `criteria`, documents, application steps, official source and portal URLs, a review date, verification note, and unresolved conditions. Application-window fields are optional. A missing date is shown as a prompt to check the official portal. A known date is automatically labeled as ended after that date, so an old date is not shown as upcoming.

## Eligibility matching algorithm

For each scheme the JavaScript engine compares only fields the form collects. Examples include annual-income ceiling, category, state, education level, study mode, gender, disability status, application type and other scholarship receipt.

1. A condition marked in the dataset is evaluated as a pass or fail when the student's answer is sufficient.
2. A failed mandatory rule gives **Not eligible** for that scheme record and the result shows the failed reason.
3. If no known mandatory rule fails but the scheme or profile has an unresolved condition, the result is **Potentially eligible**. Missing answers and uncollected conditions do not count as passes.
4. **Eligible** is available only when every listed mandatory condition passes and the record has no unresolved conditions.

The tool cannot verify certificates, institution approval, income documents, scheme sub-category, merit lists or portal state. A displayed status is a first-pass screen, not an award decision or application approval.

## Sources and review practice

Scheme sources were reviewed on **30 November 2026** for this academic-project snapshot. Each record stores a review date and a 180-day recheck date; cards/details show the review date and flag an overdue source check. Some source PDFs describe prior-year rules; those records explicitly ask students to confirm the current year's rules before applying. Deadlines and scheme conditions can change without notice.

Key sources include:

- [National Scholarship Portal — 2026–27 scheme listings](https://scholarships.gov.in/All-Scholarships) and [PM-USP CSSS FAQ](https://scholarships.gov.in/public/schemeGuidelines/FAQ_DOHE_CSSS.pdf?v=1).
- [AICTE Pragati/Saksham scheme information](https://aicte-qa.aicte-india.org/sites/default/files/pragatisaksham.pdf) and live listings on NSP. Check current AICTE guidelines for details.
- [Ministry of Social Justice and Empowerment — 2025–26 Annual Report](https://socialjustice.gov.in/writereaddata/UploadFile/71441776233188.pdf), including PM YASASVI Post-Matric.
- [Post-Matric Scholarship for SC students guidelines](https://www.socialjustice.gov.in/writereaddata/UploadFile/PMS_for_SCs_Scheme_Guidelines.pdf) and [Top Class Education for SC Students](https://socialjustice.gov.in/schemes/27).
- [Ministry of Tribal Affairs Post-Matric Scholarship guidelines](https://tribal.nic.in/downloads/guidelines/post-matric/Post-matric-guidelines-15032023.pdf).
- [Karnataka SSP portal](https://ssp.postmatric.karnataka.gov.in/) and the [RGUHS Karnataka SSP departmental directory](https://rguhs.ac.in/departments_details_ssp.html). The SSP records in this project are department-level discovery entries; they do not claim a single statewide income ceiling or deadline.

## Run locally

From the project directory:

```bash
python -m http.server 8000
```

Open <http://localhost:8000>. A modern browser with JavaScript enabled is required. Google Fonts are optional; local system fonts are used as fallbacks.

## Privacy and limitations

No Aadhaar, bank account, password, income-certificate number or account credentials are requested. The profile, bookmarks, checklist, application status and language preference are saved only in the browser's LocalStorage for this site. They are not uploaded to a server. Use **Reset profile** to clear the profile and saved scholarship data from this browser; the language preference remains.

ScholarMatch is a VTU academic demonstration, not a government service. It may omit schemes, use information that becomes outdated, and cannot determine official eligibility. Income, community, disability, institution, document and course rules vary across schemes and academic years. Always follow the linked official source and portal before applying. If this public GitHub Pages project is updated, review the data and source dates again.

## Future enhancements

- Add deeper, per-scheme Karnataka SSP eligibility records once current departmental guidelines are verified.
- Add full professional Kannada/Hindi translations reviewed by fluent speakers, including scheme descriptions and accessibility announcements.
- Add a repeatable source-review schedule and verified institution lookup.
- Add optional downloads of saved document checklists without exposing profile information.
