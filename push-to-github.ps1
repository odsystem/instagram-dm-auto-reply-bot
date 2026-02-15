# Instagram DM Auto Reply Bot - GitHub upload script
# After installing Git: right-click this file -> Run with PowerShell
# Or in PowerShell: cd c:\Users\RAVEN\Desktop\instagram; .\push-to-github.ps1

$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
Set-Location $PSScriptRoot

Write-Host "Checking for Git..." -ForegroundColor Cyan
try {
    $null = git --version
} catch {
    Write-Host ""
    Write-Host "ERROR: Git is not installed." -ForegroundColor Red
    Write-Host "1. Download Git: https://git-scm.com/download/win" -ForegroundColor Yellow
    Write-Host "2. Install it (default options are fine)" -ForegroundColor Yellow
    Write-Host "3. Close and reopen PowerShell, then run this script again." -ForegroundColor Yellow
    Write-Host ""
    pause
    exit 1
}

if (-not (Test-Path .git)) {
    Write-Host "Initializing Git repo..." -ForegroundColor Cyan
    git init
}

Write-Host "Adding files..." -ForegroundColor Cyan
git add .

Write-Host "Creating commit..." -ForegroundColor Cyan
git commit -m "Initial commit: Instagram DM Auto Reply Bot" 2>$null
if ($LASTEXITCODE -ne 0) {
    # Commit yapıldıysa veya boş değişiklik varsa
    git status
}

$remoteUrl = "https://github.com/odsystem/instagram-dm-auto-reply-bot.git"
$remotes = git remote 2>$null
if ($remotes -notmatch "origin") {
    Write-Host "Adding remote origin..." -ForegroundColor Cyan
    git remote add origin $remoteUrl
} else {
    git remote set-url origin $remoteUrl
}

git branch -M main 2>$null

Write-Host "Pushing to GitHub..." -ForegroundColor Cyan
git push -u origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host "`nDone! Project uploaded to: https://github.com/odsystem/instagram-dm-auto-reply-bot" -ForegroundColor Green
} else {
    Write-Host "`nPush may have failed. You may need to sign in (use a Personal Access Token as password)." -ForegroundColor Yellow
    Write-Host "GitHub -> Settings -> Developer settings -> Personal access tokens" -ForegroundColor Yellow
}
pause
