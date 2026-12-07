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

- Responsive landing page, four-step eligibility form, results view and scheme detail dialog.
- Matching explanations grouped into **What fits**, **Why this does not fit**, and **Needs official verification**.
- Search, eligibility/category/education filters, sort options and print-to-PDF.
- Fresh/renewal, regular/distance study and other-scholarship questions for relevant rules.
- Karnataka SSP discovery entries for the Social Welfare (SC), Tribal Welfare (ST), and Backward Classes Welfare departments. These are department-specific starting points; current thresholds and award rules must still be checked in SSP.
- Private student dashboard with matched schemes, saved items, application progress, deadlines, pending documents and profile completion.
- Five-question quick checker, searchable plain-language dictionary, recent views and recently added records with database-history dates.
- Local notification center for saved deadlines, checklist gaps, application changes and new library records. It does not receive live government updates.
- Multiple browser-local student profiles with separate bookmarks and application planning state; status-only document readiness (no file uploads); share/copy links that open the relevant scheme.
- Privacy, Disclaimer, About and Help pages, settings for accessibility/language/profile management, a custom 404 page and back-to-top control.
- Ctrl+K global search across scholarship records, site sections, FAQs and guides; recent searches and keyboard navigation.
- Persistent light/dark theme, adjustable type size, reduced motion, last-page resume, saved sort order and autosaved eligibility drafts.
- Undo for removed bookmarks, copy/share scheme actions, first-visit guided tour and browser speech read-aloud.
- Validated JSON profile/data export and restore, selective local data clearing, browser storage usage and an offline cache for the app shell and scheme library.
- English, Kannada, Hindi and Telugu controls for common interface text. Government scheme rules and names remain in their source language where a translation could change policy meaning.
- Keyboard skip link, visible focus, accessible progress state, modal focus management, mobile navigation and reduced-motion support.
- Project and privacy explanation on the website itself.

## Technology stack

- HTML5, CSS3 and plain JavaScript.
- JSON in `data/scholarships.json` for scheme records, rule conditions, review dates and official sources.
- Browser LocalStorage for profiles, bookmarks, checklist/readiness states, application records, recent views, preferences and language choice.

There is no online authentication, Firebase, paid API or backend service. The account-type selector creates clearly labelled local demo profiles in this browser; it does not create secure online accounts. JSON is loaded with `fetch`, so run the site through a local web server rather than opening the HTML file directly.

## System architecture

- `index.html`, the original stylesheets and `app.js` provide the landing page, four-step checker, results and scheme details.
- `features.js` and `features.css` provide the existing comparison, checklist, tracker, reports and community tools.
- `student-tools.js` and `student-tools.css` add the dashboard, profile manager and local planning tools.
- `qol.js` and `qol.css` add global search, saved preferences, draft recovery, tour, backup/restore, toasts and accessibility helpers; `sw.js` caches the app shell for offline visits.
- `data/scholarships.json` remains the single source of scholarship records and rules.
- `privacy.html`, `disclaimer.html`, `about.html`, `help.html` and `404.html` are static information pages.

### Scheme record structure

Each record has an ID, provider, category, education levels, state scope, description, benefit notes, explicit `criteria`, documents, application steps, official source and portal URLs, an `addedDate` from the first Git history entry for that record, a review date, verification note, and unresolved conditions. Application-window fields are optional. A missing date is shown as a prompt to check the official portal. A known date is automatically labeled as ended after that date, so an old date is not shown as upcoming.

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

No Aadhaar, bank account, password, income-certificate number or account credentials are requested. Profiles, bookmarks, checklist, application status and language preference are saved only in this browser's LocalStorage; they are not uploaded to a server. Each local demo profile keeps its own planning data. A student may explicitly share an eligibility report with counsellor / mentor profiles on this browser; it omits name and contact details and can be revoked. Anyone with access to this browser may see a shared report. Institution profiles cannot view those reports. Use **Reset profile** to clear the active profile's saved matching and planning data. Use **Settings > Reset all ScholarMatch data** to clear all ScholarMatch LocalStorage entries on this browser.

ScholarMatch is a VTU academic demonstration, not a government service. It may omit schemes, use information that becomes outdated, and cannot determine official eligibility. Income, community, disability, institution, document and course rules vary across schemes and academic years. Always follow the linked official source and portal before applying. If this public GitHub Pages project is updated, review the data and source dates again.

## New private workspace features

The Student dashboard keeps matched counts, saved schemes, application updates, saved deadlines, pending document status and required profile completion together. A quick checker asks five questions and calls the same rule-based evaluator as the full form. Its incomplete answers remain explicitly uncertain. The existing criteria report explains satisfied, failed and unverified rules and suggests alternatives only when no recorded mandatory rule fails.

Notification cards are computed locally from this library and this browser's saved records. They do not poll government sites or claim real-time updates. Document readiness stores only Available, Missing, Expired or Not checked; the product has no document upload field. Recently viewed, notifications and application data are isolated per student profile. Sharing creates a link to a public scheme record and does not include profile data.

The `addedDate` values were derived from the Git commit where each current scheme record first appeared (all current records first appeared on 2026-11-30). They are library-entry dates, not scholarship announcement or update dates.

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

LocalStorage includes the active `scholarmatch.profile.v1` and `scholarmatch.saved.v1` values, profile snapshots in `scholarmatch.profiles.v1`, checklist and application records, document readiness, recently viewed schemes, dismissed local notifications, accessibility preferences and the language setting. Profile-specific values remain in this browser and are not aggregated by a server. `scholarmatch.sharedReports.v1` contains only reports a student explicitly shared with local counsellor profiles; sharing is revocable, and institution profiles cannot view reports. **Reset profile** clears the active profile's matching/planning state; Settings can clear all ScholarMatch LocalStorage values.

## Testing and limitations

`node --check` passed for all four scripts. A temporary jsdom integration run against a local server passed the form validation/review/edit flow, matching, search, bookmarks, comparison, details, copy/share link, recently viewed, document readiness, application notifications, quick checker, dictionary, settings, profile create/switch/delete, reset, print wiring and shared-link detail opening. The local HTTP server returned 200 for site assets, scholarship data and all legal/help/404 pages. JSON and internal-link checks passed for ten unique scheme records, and `git diff --check` passed.

jsdom does not lay out pages like a real browser, so visual desktop/tablet/mobile rendering, native share sheet behavior, print preview and device-specific screen-reader behavior still need a manual browser pass. No student responses or field-study results are claimed.

## Societal impact

The project addresses the difficulty of finding and understanding education-support programs spread across government portals. It aims to help students and families, especially first-time applicants, identify useful starting points, understand known and unresolved criteria, prepare documents and find official application routes. The optional survey asks about awareness and barriers. Its figures are local prototype responses only and must not be presented as representative research or measured project impact.

## Academic project report

See [PROJECT_DOCUMENTATION.md](PROJECT_DOCUMENTATION.md) for the 18-section VTU project report outline, survey and fieldwork methodology, cost and feasibility discussion, testing/evidence status, limitations, sustainability and explicit CO1–CO6 mapping. It distinguishes implemented tools from field activities that have not yet been evidenced. The same outline is available under **Project report** on the website.

The awareness, impact and usability charts begin empty and summarize only submissions in the active browser. There is no shared backend, and responses on another device are not visible here. Collect and document student data only with consent; do not describe the local prototype totals as population statistics.
