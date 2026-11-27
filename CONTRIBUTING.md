# Contributing

This is a clinical-education concept repository. Changes to educational claims require stricter review than ordinary UI changes.

## UI / technical changes
Before merging:
1. run `python scripts/preflight.py`;
2. run the JavaScript tests if Node is installed;
3. verify the working flow;
4. avoid weakening the visible unofficial/faculty-pending status.

## Clinical-content changes
Every new or modified clinical claim must:
1. be mapped to a current authoritative source;
2. avoid fabricated DOI/PMID/URL information;
3. preserve the synthetic-case status;
4. be marked `faculty validation pending` until review;
5. not be presented as ACVC/ESC policy without documented approval.

## Prohibited
- real patient identifiers;
- invented citations;
- unsupported treatment thresholds;
- AI-generated text presented as authoritative clinical guidance;
- claims of ACVC certification/exam alignment without confirmation.
