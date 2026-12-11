$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$ProjectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $ProjectRoot

Write-Host "================================================================" -ForegroundColor Cyan
Write-Host "  PajouheshNegar Phase 2 - Full Real Browser QA Runner (Windows)" -ForegroundColor Cyan
Write-Host "================================================================" -ForegroundColor Cyan

Write-Host "`n[1/4] Installing Python QA dependencies (tests/requirements.txt)..." -ForegroundColor Yellow
python -m pip install -r tests/requirements.txt

Write-Host "`n[2/4] Validating 11 JSON tables and 19 HTML pages..." -ForegroundColor Yellow
node scripts/validate_contract.mjs

Write-Host "`n[3/4] Running 36 Business Rules & Node HTTP Fetch scenarios..." -ForegroundColor Yellow
node scripts/test_business_rules.mjs

Write-Host "`n[4/4] Running full Selenium Chrome QA (E2E + 18 A11y + WCAG + 380 Responsive + 24 Screenshots)..." -ForegroundColor Yellow
$ErrorActionPreference = "Continue"
python tests/run_qa_suite.py --require-http
$qaExit = $LASTEXITCODE

Write-Host "`n================================================================" -ForegroundColor Cyan
Write-Host "  QA Exit Code : $qaExit"
Write-Host "  JSON Report  : tests/last_qa_results.json"
Write-Host "  Screenshots  : tests/screenshots/"
Write-Host "================================================================" -ForegroundColor Cyan
exit $qaExit
