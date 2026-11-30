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
- English, Kannada, Hindi and Telugu controls for common interface text. Government scheme rules and names remain in their source language where a translation could change policy meaning.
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

No Aadhaar, bank account, password, income-certificate number or account credentials are requested. The profile, bookmarks, checklist, application status and language preference are saved only in the browser's LocalStorage for this site. They are not uploaded to a server. Use **Reset profile** to clear locally stored project data from this browser; the language preference remains.

ScholarMatch is a VTU academic demonstration, not a government service. It may omit schemes, use information that becomes outdated, and cannot determine official eligibility. Income, community, disability, institution, document and course rules vary across schemes and academic years. Always follow the linked official source and portal before applying. If this public GitHub Pages project is updated, review the data and source dates again.

## Future enhancements

- Add deeper Karnataka SSP eligibility rules after current department guidelines are confirmed.
- Have Kannada, Hindi and Telugu interface text reviewed by fluent speakers; official scheme wording remains linked in its source language.
- Add a repeatable source-review schedule and verified institution lookup.

## Platform workspace features

The added workspace in `features.js` uses the same `data/scholarships.json` records as the eligibility checker:

- Compare up to three records side by side, including benefits, known criteria, income limits, categories, education levels, documents, deadlines and source dates.
- View per-scheme document lists, tick items, see completion percentage and reset a checklist.
- Sort deadline records into upcoming, closing soon, expired and date-unverified states. The saved-only filter follows bookmarked schemes; no date is inferred.
- Ask the local scholarship assistant about a scheme, eligibility, documents and application steps. It responds from the database, keeps chat only for the current page session and has a clear-chat control.
- Track eight application states with private notes and an optional submitted date.
- Review database counts by category, education level, state scope, provider and whether a benefit description includes a rupee amount. These are record counts, not award or impact statistics.
- See a criteria-count score and alternatives with no known failed mandatory condition. The score is not a probability or promise of approval.
- Filter regional discovery by a manually selected state. Central records are shown alongside state records; the browser never requests location permission.
- Open scheme-specific general application steps, required documents and official source/portal links. Steps are explicitly labeled as guidance unless confirmed on the official portal.
- Print the eligibility report through the browser print dialog and save it as PDF.
- Submit a seven-question anonymous scholarship awareness survey, before-and-after task measurements, usability ratings, and consent-based anonymized field notes. The charts show only real responses saved in the current browser; no sample response or impact figure is inserted.
- Use the rural student assistance toggle for larger text and controls, simple step-by-step directions and term definitions.
- Review official source metadata, eligibility sources, last-verified dates, application portals and missing conditions for each record; report outdated information locally.
- Read the explainable matching flow, illustrative non-real profiles, community-impact plan and six-outcome VTU mapping in the website's project report section.
- Expand FAQs for common scholarship and application questions.

## Updated architecture and browser storage

`features.js` renders the comparison, checklist, deadline, assistant, tracker, insight, report, guide, feedback, regional discovery, survey and FAQ components. It consumes the existing `window.ScholarMatch` matcher API and the centralized JSON records; it does not maintain a second scheme list. `features.css` extends the existing design system and includes mobile and print layouts. The language picker supports English, Kannada, Hindi and Telugu for interface text; translation coverage is partial and should be reviewed before formal use.

LocalStorage keys include `scholarmatch.profile.v1`, `scholarmatch.saved.v1`, `scholarmatch.compare.v1`, `scholarmatch.checklists.v1`, `scholarmatch.applications.v1`, `scholarmatch.feedback.v1`, `scholarmatch.survey.v1`, `scholarmatch.impact.v1`, `scholarmatch.usability.v1`, `scholarmatch.fieldwork.v1` and `scholarmatch.ruralMode.v1`. These values remain in the user's browser and are not aggregated by a server. Clearing browser site data removes them. **Reset profile** clears project data for the current site while keeping the language and rural-mode preferences.

## Testing and limitations

For this update, `node --check` passed on all three JavaScript files; static checks passed for JSON, ten unique scheme IDs, required record fields, unique fixed component IDs and required form/report sections. Matcher cases passed for a missing PM-USP requirement, an income threshold failure and a Karnataka category mismatch. Full interactive browser, print-preview, persistence and mobile testing remain a manual follow-up.

## Societal impact

The project addresses the difficulty of finding and understanding education-support programs spread across government portals. It aims to help students and families, especially first-time applicants, identify useful starting points, understand known and unresolved criteria, prepare documents and find official application routes. The optional survey asks about awareness and barriers. Its figures are local prototype responses only and must not be presented as representative research or measured project impact.

## Academic project report

See [PROJECT_DOCUMENTATION.md](PROJECT_DOCUMENTATION.md) for the 18-section VTU project report outline, survey and fieldwork methodology, cost and feasibility discussion, testing/evidence status, limitations, sustainability and explicit CO1–CO6 mapping. It distinguishes implemented tools from field activities that have not yet been evidenced. The same outline is available under **Project report** on the website.

The awareness, impact and usability charts begin empty and summarize only submissions in the active browser. There is no shared backend, and responses on another device are not visible here. Collect and document student data only with consent; do not describe the local prototype totals as population statistics.
