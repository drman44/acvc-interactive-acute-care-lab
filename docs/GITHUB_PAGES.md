# GitHub Pages Deployment

The repository contains a custom GitHub Actions workflow at:

`.github/workflows/pages.yml`

It publishes only the `site/` folder.

## One-action scripts
- Windows: `PUBLISH_TO_GITHUB.bat`
- PowerShell directly: `PUBLISH_TO_GITHUB.ps1`
- macOS/Linux: `publish_to_github.sh`

These scripts require:
- Git
- GitHub CLI (`gh`)
- prior `gh auth login`

The scripts create a GitHub repository, push the package, configure GitHub Pages with `build_type=workflow`, and trigger the Pages workflow.

## Manual fallback
GitHub → repository → **Settings → Pages → Source → GitHub Actions**, then run the deployment workflow.
