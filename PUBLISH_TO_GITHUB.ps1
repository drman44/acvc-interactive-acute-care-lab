$ErrorActionPreference = "Stop"

function Fail($msg) {
    Write-Host ""
    Write-Host "ERROR: $msg" -ForegroundColor Red
    exit 1
}

Write-Host "ACVC Interactive Acute Cardiovascular Care Lab" -ForegroundColor Cyan
Write-Host "One-action GitHub publisher" -ForegroundColor Cyan
Write-Host ""

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Fail "Git is not installed or not on PATH. Install Git, then run this file again."
}
if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
    Fail "GitHub CLI (gh) is not installed or not on PATH. Install it from https://cli.github.com/ and run 'gh auth login' once."
}

gh auth status 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "GitHub CLI is installed but not authenticated." -ForegroundColor Yellow
    Write-Host "Launching: gh auth login" -ForegroundColor Yellow
    gh auth login
    if ($LASTEXITCODE -ne 0) { Fail "GitHub authentication did not complete." }
}

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root

Write-Host "Running preflight..." -ForegroundColor Cyan
python scripts/preflight.py
if ($LASTEXITCODE -ne 0) { Fail "Preflight failed. Fix the reported issue before publishing." }

$defaultRepo = "acvc-interactive-acute-care-lab"
$repoName = Read-Host "Repository name [$defaultRepo]"
if ([string]::IsNullOrWhiteSpace($repoName)) { $repoName = $defaultRepo }

$visibility = Read-Host "Visibility: public or private [public]"
if ([string]::IsNullOrWhiteSpace($visibility)) { $visibility = "public" }
$visibility = $visibility.ToLower()
if ($visibility -ne "public" -and $visibility -ne "private") {
    Fail "Visibility must be 'public' or 'private'."
}

$owner = gh api user --jq .login
if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($owner)) { Fail "Could not determine GitHub username." }
$fullRepo = "$owner/$repoName"

if (-not (Test-Path ".git")) {
    git init -b main
    git add .
    git commit -m "Initial ACVC interactive lab executive demo"
} else {
    $currentBranch = git branch --show-current
    if ([string]::IsNullOrWhiteSpace($currentBranch)) {
        git checkout -b main
    } elseif ($currentBranch -ne "main") {
        git branch -M main
    }
    git add .
    $changes = git status --porcelain
    if (-not [string]::IsNullOrWhiteSpace($changes)) {
        git commit -m "Prepare ACVC interactive lab GitHub Pages package"
    }
}

Write-Host ""
Write-Host "Creating GitHub repository: $fullRepo" -ForegroundColor Cyan

gh repo view $fullRepo *> $null
$repoExists = ($LASTEXITCODE -eq 0)

if (-not $repoExists) {
    if ($visibility -eq "private") {
        gh repo create $fullRepo --private --source=. --remote=origin --push --description "Unofficial ACVC Interactive Acute Cardiovascular Care Lab concept demonstrator"
    } else {
        gh repo create $fullRepo --public --source=. --remote=origin --push --description "Unofficial ACVC Interactive Acute Cardiovascular Care Lab concept demonstrator"
    }
    if ($LASTEXITCODE -ne 0) { Fail "Repository creation/push failed." }
} else {
    Write-Host "Repository already exists; pushing current main branch." -ForegroundColor Yellow
    $remote = git remote get-url origin 2>$null
    if ($LASTEXITCODE -ne 0) {
        git remote add origin "https://github.com/$fullRepo.git"
    }
    git push -u origin main
    if ($LASTEXITCODE -ne 0) { Fail "Push failed." }
}

Write-Host "Enabling GitHub Pages workflow mode..." -ForegroundColor Cyan
gh api --method POST "repos/$fullRepo/pages" -f build_type=workflow *> $null
if ($LASTEXITCODE -ne 0) {
    # Usually means Pages already exists; update it to workflow mode.
    gh api --method PUT "repos/$fullRepo/pages" -f build_type=workflow *> $null
    if ($LASTEXITCODE -ne 0) {
        Fail "Could not configure GitHub Pages. You may need repository admin permissions."
    }
}

Write-Host "Triggering Pages workflow..." -ForegroundColor Cyan
gh workflow run pages.yml --repo $fullRepo --ref main
if ($LASTEXITCODE -ne 0) {
    Write-Host "Manual workflow trigger failed; the push-triggered workflow may still be running." -ForegroundColor Yellow
}

$pagesUrl = gh api "repos/$fullRepo/pages" --jq .html_url 2>$null
$repoUrl = "https://github.com/$fullRepo"

Write-Host ""
Write-Host "PUBLISHED PACKAGE PUSHED" -ForegroundColor Green
Write-Host "Repository: $repoUrl" -ForegroundColor Green
if (-not [string]::IsNullOrWhiteSpace($pagesUrl)) {
    Write-Host "Pages URL: $pagesUrl" -ForegroundColor Green
    gh repo edit $fullRepo --homepage $pagesUrl *> $null
}
Write-Host ""
Write-Host "Check Actions in the repository for the deployment result." -ForegroundColor Cyan
Write-Host "Clinical status remains: evidence checked / faculty validation pending." -ForegroundColor Yellow
