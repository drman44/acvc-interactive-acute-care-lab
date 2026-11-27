# ACVC Interactive Acute Cardiovascular Care Lab

> **Unofficial concept prototype · Evidence checked · Faculty validation pending**

**Version:** Concept v0.3 · Executive Demo

A browser-based, case-driven educational demonstrator for acute cardiovascular care.  
The current executive demo contains one complete synthetic **Cardiogenic Shock** module.

## What the learner does

**Pre-check → T+00 presentation → Decision I → first-action framework → T+60 reassessment → Decision II → ACS checkpoint → AI Critical Appraisal Lab → Expert Debrief → Post-test → Completion**

The design intentionally makes the learner commit to an interpretation **before** new clinical information is revealed.

## Core educational principle

AI is not presented as a clinical authority. The AI response is deliberately treated as a fallible educational object that must be checked against the clinical state and the evidence layer.

## Current status

| Area | Status |
|---|---|
| Browser demonstrator | Working |
| Synthetic Cardiogenic Shock case | Implemented |
| Evidence layer | Checked to 27 Nov 2026 |
| Automated logic/static tests | Passing |
| Faculty scientific validation | **Pending** |
| ACVC/ESC endorsement | **Not claimed** |
| Certification/exam status | **Not claimed** |
| Real patient data | **None** |
| Live AI API | **None** |
| Live browser visual/accessibility QA | Pending outside the original sandbox |

## Repository structure

```text
.
├── site/                       # GitHub Pages artifact
│   ├── index.html              # self-contained working demo
│   ├── 404.html
│   ├── robots.txt
│   └── .nojekyll
├── src/                        # maintainable source fragments
├── tests/                      # logic/static tests
├── scripts/                    # deployment + preflight helpers
├── docs/                       # evidence, governance, review docs
├── .github/workflows/pages.yml
├── PUBLISH_TO_GITHUB.bat       # Windows one-action launcher
├── PUBLISH_TO_GITHUB.ps1
└── publish_to_github.sh        # macOS/Linux
```

## Fastest publication path

### Windows
1. Install **Git** and **GitHub CLI (`gh`)** and sign in once with `gh auth login`.
2. Double-click **`PUBLISH_TO_GITHUB.bat`**.
3. Accept the default repository name or enter your own.

The script will:
- run local preflight checks;
- initialise Git;
- create the GitHub repository;
- push the package;
- enable GitHub Pages in **workflow** mode;
- trigger the included Pages deployment workflow;
- print the repository URL and Pages URL.

### macOS/Linux
```bash
chmod +x publish_to_github.sh
./publish_to_github.sh
```

## Manual GitHub web route

If you do not use GitHub CLI:
1. Create a repository on GitHub.
2. Upload the **contents of this folder** to the repository root.
3. Go to **Settings → Pages → Build and deployment → Source → GitHub Actions**.
4. Run **Actions → Deploy ACVC demo to GitHub Pages → Run workflow**.

## Important public-repository warning

This repository contains **no identifiable patient data and no secrets**. Do not add patient data, credentials, API keys, tokens, private faculty comments, or unpublished confidential material.

GitHub Pages is a publishing surface. Treat anything placed in `site/` as public web content.

## Clinical governance

Clinical content is **evidence checked but faculty validation pending**. See:
- [`docs/CLINICAL_GOVERNANCE.md`](docs/CLINICAL_GOVERNANCE.md)
- [`docs/EVIDENCE_TRACE.md`](docs/EVIDENCE_TRACE.md)
- [`docs/FACULTY_REVIEW_TEMPLATE.md`](docs/FACULTY_REVIEW_TEMPLATE.md)

## Project ownership / branding

This repository is an **unofficial concept**. It does not imply ACVC or ESC endorsement, official branding approval, clinical-protocol status, accreditation, or examination content.

ACVC/ESC names and marks remain the property of their respective owners.

## License status

No open-source license is granted by this repository at this stage. See [`LICENSE_NOTICE.md`](LICENSE_NOTICE.md).
