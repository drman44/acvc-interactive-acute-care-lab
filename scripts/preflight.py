#!/usr/bin/env python3
from pathlib import Path
import re, sys

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site" / "index.html"

errors = []
warnings = []

if not SITE.exists():
    errors.append("site/index.html is missing.")
else:
    text = SITE.read_text(encoding="utf-8", errors="replace")

    required = [
        "Not an official ACVC product",
        "Faculty validation",
        "AI Critical Appraisal Lab",
        "Post-test",
        "localStorage",
        'name="robots"',
    ]
    for item in required:
        if item not in text:
            errors.append(f"Required marker missing from site/index.html: {item}")

    if len(re.findall(r"<h1\b", text, flags=re.I)) != 1:
        errors.append("Expected exactly one <h1> in site/index.html.")

    ids = re.findall(r'\bid=["\']([^"\']+)["\']', text)
    dupes = sorted({x for x in ids if ids.count(x) > 1})
    if dupes:
        errors.append(f"Duplicate HTML ids: {dupes}")

    hrefs = re.findall(r'href=["\']([^"\']+)["\']', text)
    anchors = [x[1:] for x in hrefs if x.startswith("#")]
    missing = [a for a in anchors if a and a not in ids]
    if missing:
        errors.append(f"Broken internal anchors: {missing}")

    # Basic secret-pattern scan. Conservative; false positives are warnings.
    secret_patterns = {
        "OpenAI-style API key": r"\\bsk-[A-Za-z0-9_-]{20,}\\b",
        "GitHub classic token": r"\\bghp_[A-Za-z0-9]{20,}\\b",
        "GitHub fine-grained token": r"\\bgithub_pat_[A-Za-z0-9_]{20,}\\b",
        "Private key": r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----",
    }
    for label, pat in secret_patterns.items():
        if re.search(pat, text):
            errors.append(f"Possible secret found in site/index.html: {label}")

for path in ROOT.rglob("*"):
    if not path.is_file() or ".git" in path.parts:
        continue
    if path.stat().st_size > 15 * 1024 * 1024:
        warnings.append(f"Large file >15MB: {path.relative_to(ROOT)}")

if not (ROOT / ".github" / "workflows" / "pages.yml").exists():
    errors.append(".github/workflows/pages.yml is missing.")

print("ACVC GitHub preflight")
print("====================")
if warnings:
    print("\\nWarnings:")
    for w in warnings:
        print(" -", w)
if errors:
    print("\\nFAILED:")
    for e in errors:
        print(" -", e)
    sys.exit(1)

print("\\nPASS: repository structure and static safety markers look valid.")
