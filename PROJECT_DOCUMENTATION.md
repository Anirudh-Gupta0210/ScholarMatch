# ScholarMatch Academic Project Documentation

**Project:** Scholarship & Government Scheme Eligibility Checker  
**Course:** VTU 1BCP308 — Community Project, 2025 Scheme  
**Topic:** 46

> **Evidence note:** This document describes the implemented prototype and its available research instruments. It does not claim that student interviews, stakeholder meetings, surveys, field observations, or impact tests have already been conducted. Reported counts must come from actual submissions and must include their sample and collection method.

## 1. Project introduction

ScholarMatch is a responsive, static website that helps students explore a small library of Indian government scholarships and education-support schemes. It compares profile answers with recorded rules, explains satisfied, failed and unresolved conditions, and links users to source material and application portals.

## 2. Problem statement

Students may need to search multiple central, state and department portals to discover schemes, interpret eligibility requirements, prepare documents and follow application dates. Those requirements can vary by scheme and year. This is the project's problem framing; the prototype has not measured how common each barrier is.

## 3. Objectives

- Provide a low-friction starting point for scholarship discovery.
- Compare profile answers only against explicit database rules.
- Show reasons and uncertainty rather than imply approval.
- Link users to official sources and application portals.
- Provide private planning tools without mandatory accounts or a backend.
- Offer survey and testing instruments for future evidence collection.

## 4. Existing system and limitations

The existing service landscape is distributed across government portals and scheme guidelines. ScholarMatch does not replace those authorities. The project library contains ten records, including central schemes and Karnataka department discovery records; it is not a complete catalogue. Some Karnataka conditions, benefits, document requirements and dates remain unverified.

## 5. Proposed solution

The prototype combines an eligibility checker, searchable results, source-linked scheme details, comparison, saved items, checklists, deadlines, an application tracker, a database-grounded assistant, regional discovery, a printable report, awareness/usability forms and a community-impact explanation. All matching is a transparent rule-based screen.

## 6. Methodology

1. Inspect official scheme sources and record only conditions supported by those sources.
2. Store scheme data in one JSON file with criteria, documents, process notes, source links, review dates and explicit unknowns.
3. Collect profile answers locally in the browser.
4. Compare answers with the structured rules and assign a status with an explanation.
5. Link students to the authority for current verification and application.
6. Use consent-based surveys and measured tasks for future usability or impact claims; report their method and limitations.

The optional on-site forms are instruments, not proof that fieldwork has occurred.

## 7. Field survey methodology

The awareness survey asks about government-scholarship awareness, NSP familiarity, prior applications, eligibility difficulty, missed opportunities, interest in a finder and regional-language needs. Participation is voluntary. The prototype does not ask for names or contact information and stores answers only in the current browser. Its charts are not shared across devices. A formal study should define its target population and sampling method, obtain informed consent, minimize collected data, document dates and participant counts, and avoid presenting a convenience sample as representative.

The field interaction log is empty by default. It can record an anonymized student interview, stakeholder discussion or observation only after it occurs and with consent. Do not enter identifying details.

## 8. System architecture

```text
index.html                         page structure, navigation and checker
styles.css / improvements.css      visual system and responsive refinements
features.css / student-tools.css   existing tools and student dashboard styling
app.js                             validation, matcher, results and scheme details
features.js                        compare, checklist, tracker, reports and surveys
student-tools.js                   dashboard, local profiles and student features
language.js                        language preference and interface translation
data/scholarships.json             single source of scheme records and rules
privacy.html / disclaimer.html / about.html / help.html / 404.html
```

There is no application server. `fetch` loads the JSON file, so local use requires a static web server. On-device student profiles, bookmarks, documents, tracker and preferences use browser LocalStorage.

## 9. Technology stack

HTML5, CSS3, vanilla JavaScript, JSON, LocalStorage and browser printing. The site has no mandatory login, paid API, database service or third-party JavaScript dependency. Google Fonts are an optional external font resource.

## 10. Eligibility matching algorithm

For each scheme, the matcher evaluates the structured criteria against profile fields such as income, category, state, education level, gender, disability, regular study, application type and other scholarship receipt.

- Any failed known mandatory rule produces **Not eligible** for that record and lists the failed reason.
- With no known failed mandatory rule, any unresolved or uncollected condition produces **Potentially eligible** and lists missing checks.
- **Eligible** is shown only when all listed conditions are resolved and pass.
- Alternative suggestions exclude records with a known mandatory failure.

The score counts satisfied, failed and unverified checks. It is not a statistical probability, an official determination or a guarantee of funding. The checker cannot verify certificates, institute approval, current portal state or award decisions.

## 11. Database structure

Each record includes a unique ID, name, provider, category, education levels, state scope, benefit description, scheme description, structured `criteria`, document list, general process guidance, optional deadline fields, official source URL and label, application portal URL, `addedDate` (first appearance in Git history), verification note, last-verified/review dates, and `unknownCriteria`. Current `addedDate` values represent repository entry on 2026-11-30; they are not scheme announcement dates. Missing deadlines are not inferred. Broad Karnataka SSP records deliberately mark department-level conditions as unresolved.

## 12. Implementation details

The existing checker exports a small in-page API used by the feature module so both use the same records and evaluator. Checklist progress, saved items and tracker fields are local to a browser. Multiple student profiles snapshot the active profile's bookmarks and planning keys separately. Student tools add quick screening through the existing matcher, status-only document readiness, searchable terminology, generated local notifications, share links, accessibility preferences and profile management. No sensitive files are uploaded. The print report contains the profile summary, matched statuses, criteria breakdowns, documents, official links, source dates and a non-approval disclaimer. Feedback and field notes are not transmitted to the project team.

## 13. Testing and results

For the final feature update, `node --check` passed for `app.js`, `features.js`, `language.js` and `student-tools.js`. A temporary jsdom integration harness loaded the site through a local HTTP server and passed the full profile form (required-field error, four-step progress, review and edit retention), matching results, search empty state, bookmarks, comparison, details, share/copy URL, recently viewed, document readiness, application-update notifications, quick screening, dictionary search, accessibility and language settings, profile creation/switch/deletion, reset and print-action wiring. A second instance confirmed a shared scheme URL opens the requested detail dialog. No JavaScript errors were recorded during those flows.

Static checks validated the JSON structure, ten unique scheme IDs, official-source and portal URL formats, unique fixed HTML IDs, local page/assets and matching metadata. The local HTTP server returned 200 for the page, scripts, stylesheets, scholarship JSON, legal pages and 404 document. `git diff --check` passed.

jsdom does not calculate layout or reproduce a real browser, so visual desktop/tablet/mobile rendering, actual native sharing, print preview and device-specific keyboard/screen-reader behavior still need a manual browser pass. No student responses or field-study results are claimed.

## 14. Community impact

The intended benefit is clearer access to scheme starting points, eligibility explanations and official links. Reduced search time, improved awareness or greater satisfaction remain hypotheses until measured with participants. The impact form records self-reported manual and ScholarMatch task results. Local counts are not representative and do not prove causation.

## 15. Cost and feasibility

The prototype requires no paid API or hosted database and can run as static files. Static hosting may be available at no charge under a provider's terms, but this report does not guarantee a provider's current pricing. Internet access, a suitable device and ongoing maintainer time have costs that are not included in a zero-cash prototype estimate. Periodic human source review is essential.

## 16. Limitations

- The ten records do not cover every Indian scholarship.
- Some conditions, dates, documents and benefit details are unverified or year-dependent.
- Sources are not automatically checked for changes.
- LocalStorage is limited to a browser/device and can be cleared by the user.
- Local survey data is not centrally aggregated.
- Kannada, Hindi and Telugu interface translations are partial; scheme policy remains in source language.
- Internet, official portal decisions, certificate checks and institution verification remain outside the application.
- An eligibility screen is not official approval.

## 17. Future scope

Conduct consent-based field research; validate the interface with rural and urban students; review translations with fluent speakers; expand only with sourced current rules; create a repeatable scheme-review process; and consider shared survey aggregation only after privacy, consent, security and governance requirements are addressed.

## 18. Conclusion

ScholarMatch is a working community-oriented prototype that combines sourced scholarship discovery with explainable preliminary screening and local planning tools. It demonstrates a feasible technical response while keeping evidence gaps visible. Its social impact must be established through real, carefully documented community interaction and evaluation.

## Course outcome mapping

| Outcome | Project activity and current evidence status |
| --- | --- |
| **CO1 — Identify and analyze societal problems** | Defines scholarship-information fragmentation as the project problem. This is a project framing; no prevalence statistic is claimed. |
| **CO2 — Planning, field survey, data collection and implementation** | Implements the website and provides anonymous survey and field-note instruments. Field collection has not been evidenced; students must conduct and document it. |
| **CO3 — Social responsibility in engineering** | Uses privacy-first local storage, avoids unnecessary identifiers, exposes unknown criteria and disclaims guaranteed approval. |
| **CO4 — Multidisciplinary learning and stakeholder feedback** | Combines software implementation, scheme-source research and feedback instruments. Stakeholder consultation remains pending until actual interactions are logged. |
| **CO5 — Feasibility and sustainability evaluation** | Uses a static, dependency-light architecture; identifies human source review, connectivity and maintenance as ongoing requirements. |
| **CO6 — Creation of a community-oriented product** | Provides a public scholarship discovery prototype with rule explanations, regional filtering, planning tools and accessible display options. |
