@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion
echo ================================================================
echo   PajouheshNegar Phase 2 - Full Real Browser QA Runner (Windows)
echo ================================================================
cd /d "%~dp0.."

echo [1/4] Checking Node.js and Python...
where node >nul 2>nul || (echo ERROR: Node.js not found in PATH. & exit /b 1)
where python >nul 2>nul || (echo ERROR: Python not found in PATH. & exit /b 1)

echo [2/4] Installing Python QA dependencies (selenium)...
python -m pip install -r tests\requirements.txt || exit /b 1

echo [3/4] Running 11-table JSON contract and 36 Business Rule tests...
node scripts\validate_contract.mjs || exit /b 1
node scripts\test_business_rules.mjs || exit /b 1

echo [4/4] Running full Chrome E2E, 18-point A11y, WCAG 2.2 AA, 380-state Responsive and 24 Screenshots...
python tests\run_qa_suite.py --require-http
set QA_EC=%ERRORLEVEL%

echo ================================================================
echo   Finished with exit code: %QA_EC%
echo   Results JSON : tests\last_qa_results.json
echo   Screenshots  : tests\screenshots\
echo ================================================================
exit /b %QA_EC%
