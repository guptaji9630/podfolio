# PayPay India QA Automation Engineer — tailoring notes

Target: [official job 4047588006](https://job-boards.greenhouse.io/pay2dc/jobs/4047588006), Gurugram, reviewed 1 November 2026.

The owner confirmed approximately two years of experience and hands-on Playwright automation in this conversation. The resume describes that experience as spanning QA and web development; it does not present freelance development as paid QA automation experience. The target headline does not replace the recorded employment titles.

## What changed and why

| JD priority | Resume treatment and evidence |
| --- | --- |
| Automation for web applications | Lead with user-confirmed hands-on Playwright; retain Jest from the original resume and trainee work. |
| Test cases, functional testing and defect reporting | Reframe original feature checks and reproducible bug reports into clear QA responsibilities. |
| Regression and application reliability | Highlight the original Agmatix update checks as regression testing. |
| API and backend familiarity | Retain API testing, Postman, JavaScript, Node.js, MySQL and MongoDB from the existing skills. No complex SQL proficiency is asserted. |
| CI/CD and Docker | Retain existing skills without naming an unconfirmed CI platform or claiming production expertise. |
| AI-assisted engineering | Highlight the existing Copilot, Cursor, ChatGPT and Claude Code skills; retain human review. |
| Relevant evidence first | Move skills and experience ahead of education. Remove less relevant marketing coursework, hackathon rankings and traffic-growth claims. |
| Machine-readable application file | Replace image-only export with a native-text, single-column PDF. All formats share the same data source. |

## Items to verify before submitting

- The JD requires 4–10 years of QA/QA-lead experience and at least two years maintaining automated tests. Approximately two years overall does not establish either requirement. Tailoring cannot remove this seniority gap.
- The original resume lists Associate Engineer (QA), May 2025–Present, and Software Engineer Trainee, May–November 2025, at the same employer. The backend biography instead ends the QA role in November 2025. Both titles are grouped under Successive Digital, May 2025–Present, to avoid presenting overlapping entries as separate periods of experience. Confirm the current employer, end dates and exact QA tenure before submission; the unresolved dates were not invented.
- Selenium and Cypress were listed in the original skills but have not been reconfirmed as hands-on. They are omitted from the tailored resume. Add them only if you can explain your actual usage. The JD explicitly names Appium, Selenium or REST Assured/Unirest, so Playwright alone may not satisfy that requirement even though Playwright is included in the application form.
- No evidence establishes Appium, REST Assured/Unirest, Jenkins/Bitrise, complex SQL, Waterfall/Agile-Scrum delivery, ALM/TestRail/TestLink, Android/iOS QA, Kubernetes, microservices QA, JMeter/Gatling/Wrk, financial/payments QA, ISTQB, newcomer training or SME responsibilities. These were not added as experience.
- Validate retained skill and course names against your actual knowledge and certificates. A Java course is not presented as professional Java automation experience.

## Files and regeneration

Use `Abhishek_Gupta_PayPay_QA_Automation_Resume.pdf` for the application, TXT for text entry, and Markdown for editing. Keep these notes separate from the application.

Edit `pod-mac-vite/pod/src/data/resume.ts`, then run `node scripts/export-resume.mjs` from `pod-mac-vite/pod/` to regenerate all three files. The portfolio also renders this content and generates its download from it. No dependency installation is required when the existing project dependencies are present.

## Validation

- Frontend `npm run typecheck`, `npm run build`, `npm test` and `npm run test:browser` passed. The build reports existing large-chunk warnings.
- Browser checks passed for lazy PDF loading, successful download, a controlled PDF failure and successful retry, and resume layout/downloads at 390px and 320px. No page errors were recorded.
- Independently extracted text from both the standalone PDF and browser-downloaded PDF matches the complete TXT resume in reading order. The standalone PDF has one page and contains no raster images. Its rendered page and mobile resume layout were visually inspected.
- Graphify was refreshed locally. No application was submitted, merged or deployed.
