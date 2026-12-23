@echo off
setlocal
pushd "%~dp0.." || (
    pause
    exit /b 1
)

where npm.cmd >nul 2>&1
if errorlevel 1 (
    echo npm.cmd not found. Install Node.js and add it to PATH. 1>&2
    goto finish
)

if not exist "node_modules\.bin\oxlint.cmd" (
    call npm.cmd ci
    if errorlevel 1 goto finish
)

call npm.cmd run lint %*

:finish
set "EXIT_CODE=%ERRORLEVEL%"
popd
pause
exit /b %EXIT_CODE%
