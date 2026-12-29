# BankLab — Banking Exam Practice

[Open the live simulator](https://muthamizh7125.github.io/bank-exam-portal-or-banking-mock-test/)

BankLab is an independent, English-language practice simulator. It is not an official SBI or IBPS exam, and its questions are original practice, not authenticated previous-year questions.

## Objective mock papers

Each exam/stage has ten numbered mock reference seeds (120 reference forms in total across six exam profiles). Full mocks follow section-level question counts, marks and timing. Live sessions adapt those seeds to the shared no-repeat ledger; selecting the same number again generates unseen questions rather than replaying the reference form. Sectional and topic drills provide further generated practice. Untimed topic mode permits explanations, replacement and pausing; full mocks do not.

| Exam | Prelims (questions / marks / minutes) | Mains (questions / marks / minutes) |
|---|---:|---:|
| SBI Junior Associate | 100 / 100 / 60 | 190 / 200 / 160 |
| SBI PO | 100 / 100 / 60 | 170 / 200 / 180 |
| IBPS CSA (Clerk) | 100 / 100 / 60 | 155 / 200 / 120 |
| IBPS PO | 100 / 100 / 60 | 145 / 200 / 160 |
| RRB Office Assistant | 80 / 80 / 45 | 200 / 200 / 120 |
| RRB Officer Scale I | 80 / 80 / 45 | 200 / 200 / 120 |

Reference patterns are based on 2025 recruitment documents: [IBPS CSA XV](https://www.ibps.in/wp-content/uploads/DetailedNotification_CRP_CSA_XV_Final_for_Website_12.9.2025.pdf), [IBPS PO XV](https://www.ibps.in/wp-content/uploads/Detailed-Notification_CRP-PO-XV_10.7.25.pdf), [IBPS RRB XIV](https://www.ibps.in/wp-content/uploads/CRP-RRBs-XIV_Final_AD-27.09.25.pdf), [SBI JA](https://sbi.co.in/documents/77530/52947104/JA%2B2025%2B-Detailed%2BAdvt.pdf), and [SBI PO Mains handout](https://sbi.co.in/documents/77530/0/SBI%2B%28PO%29%2BMAINS%2BIH%2BEng%2B2025%2B%281%29.pdf). Check the notification for your actual cycle. PO descriptive tests and Hindi-language RRB papers are not included.

## Topic practice

The topic-first lobby provides grouped topics per exam and stage, searchable subject navigation, completion/accuracy filters and individual practice controls. Twenty-three additional individual drills (16 Quant and 7 Reasoning) separate formerly combined topics and add wrong-number-series, code deductions, and direction/ranking practice. The existing numbered mocks are unchanged. Topic progress is based on answered questions in saved local history.

## Quality and behavior

- Linked five-question arrangement sets (linear, circular, floor, box, scheduling, floor/department). A permutation solver counts valid arrangements; a set is accepted only with a unique solution.
- Shared reading passages and linked data-interpretation sets, including visual charts, caselets, missing data and weighted calculations.
- Structural validation rejects empty explanations, equivalent ratio options and repeated stems within a paper. It does not prove the semantic correctness of every legacy question.
- Difficulty is a template-based estimate, not calibrated against candidate data. Reference forms share some stems, especially in English and awareness. Every live full mock, sectional test and topic drill reserves question fingerprints in a single browser-local ledger; no identical normalized stem is automatically presented twice in one revision cycle. When a fresh full mock is impossible, it is not started; smaller drills may offer fewer questions. No filler is added, and resetting the revision cycle explicitly permits repeats. Old full-mock questions from versions before the shared ledger cannot be reconstructed reliably. Synced devices and simultaneous tabs are not supported, and structural validation does not detect every semantic paraphrase or independently verify every answer.
- Timing is deadline-based. Wrong answers deduct one quarter of question marks; unanswered questions score zero. Section totals are matched, but individual mark weights are evenly approximated rather than official undisclosed weights.
- General/financial awareness includes static revision, not a live current-affairs service. The fresh-session supplement adds 64 original conceptual questions across banking, monetary policy, economy and general knowledge, plus 32 original English items. No guaranteed exam cutoffs or results.
- All processing runs client-side. There is no login, server, credential store, token, or cross-device sync. Scores and practice history remain in browser localStorage. Answer keys are accessible in the client bundle: this is personal practice, not a secure proctored assessment.

## Development and verification

The only application source is `bank-exam-portal/`; GitHub Pages deploys this folder. Open its index.html or serve it with a static web server.

- `app.js`: profiles, topic generators, timer, scoring, navigation, review.
- `quality.js`: linked question generation, arrangement solver, validation and selection.
- `fresh-content.js`: 64 original conceptual awareness and 32 English questions for fresh sessions.
- `topic-catalog.js`: subject grouping, search, progress and selection.
- `practice-variants.js`: individual Quant and Reasoning drill generators.
- `reading-sets.js`: original reading comprehension sets.
- `questions_bank.json`: curated legacy bank (300 records).
- `bank-data.js`: generated offline-compatible bank bundle; regenerate after JSON edits.
- `scripts/validate.cjs`: checks all 120 mock forms for correct counts, marks, reproducibility, duplicates, option integrity, arrangement uniqueness and sampled topic generators.

From the repository root, run:

```sh
node scripts/build-bank.cjs
node scripts/validate.cjs
node scripts/validate-session.cjs
node scripts/validate-topics.cjs
node scripts/validate-fresh.cjs
```

Deployment requires the automated validation to pass.
