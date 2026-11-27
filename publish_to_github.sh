#!/usr/bin/env bash
set -euo pipefail

fail() { echo "ERROR: $1" >&2; exit 1; }

echo "ACVC Interactive Acute Cardiovascular Care Lab"
echo "One-action GitHub publisher"
echo

command -v git >/dev/null 2>&1 || fail "Git is not installed."
command -v gh >/dev/null 2>&1 || fail "GitHub CLI (gh) is not installed. Install from https://cli.github.com/ then run 'gh auth login'."
command -v python3 >/dev/null 2>&1 || fail "python3 is required for preflight checks."

if ! gh auth status >/dev/null 2>&1; then
  echo "GitHub CLI is not authenticated; launching gh auth login..."
  gh auth login
fi

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT"

python3 scripts/preflight.py

DEFAULT_REPO="acvc-interactive-acute-care-lab"
read -r -p "Repository name [$DEFAULT_REPO]: " REPO_NAME
REPO_NAME="${REPO_NAME:-$DEFAULT_REPO}"

read -r -p "Visibility: public or private [public]: " VISIBILITY
VISIBILITY="${VISIBILITY:-public}"
[[ "$VISIBILITY" == "public" || "$VISIBILITY" == "private" ]] || fail "Visibility must be public or private."

OWNER="$(gh api user --jq .login)"
FULL_REPO="$OWNER/$REPO_NAME"

if [[ ! -d .git ]]; then
  git init -b main
  git add .
  git commit -m "Initial ACVC interactive lab executive demo"
else
  git branch -M main
  git add .
  if [[ -n "$(git status --porcelain)" ]]; then
    git commit -m "Prepare ACVC interactive lab GitHub Pages package"
  fi
fi

if gh repo view "$FULL_REPO" >/dev/null 2>&1; then
  echo "Repository exists; pushing current main branch."
  if ! git remote get-url origin >/dev/null 2>&1; then
    git remote add origin "https://github.com/$FULL_REPO.git"
  fi
  git push -u origin main
else
  if [[ "$VISIBILITY" == "private" ]]; then
    gh repo create "$FULL_REPO" --private --source=. --remote=origin --push \
      --description "Unofficial ACVC Interactive Acute Cardiovascular Care Lab concept demonstrator"
  else
    gh repo create "$FULL_REPO" --public --source=. --remote=origin --push \
      --description "Unofficial ACVC Interactive Acute Cardiovascular Care Lab concept demonstrator"
  fi
fi

if ! gh api --method POST "repos/$FULL_REPO/pages" -f build_type=workflow >/dev/null 2>&1; then
  gh api --method PUT "repos/$FULL_REPO/pages" -f build_type=workflow >/dev/null
fi

gh workflow run pages.yml --repo "$FULL_REPO" --ref main || true

PAGES_URL="$(gh api "repos/$FULL_REPO/pages" --jq .html_url 2>/dev/null || true)"
echo
echo "PUBLISHED PACKAGE PUSHED"
echo "Repository: https://github.com/$FULL_REPO"
if [[ -n "$PAGES_URL" ]]; then
  echo "Pages URL: $PAGES_URL"
  gh repo edit "$FULL_REPO" --homepage "$PAGES_URL" >/dev/null 2>&1 || true
fi
echo "Check the repository Actions tab for deployment status."
echo "Clinical status remains: evidence checked / faculty validation pending."
