@echo off
setlocal
pushd "%~dp0" || exit /b 1

where npm.cmd >nul 2>&1
if errorlevel 1 (
    echo npm.cmd not found. Install Node.js and add it to PATH. 1>&2
    popd
    exit /b 1
)

if not exist "node_modules\.bin\vite.cmd" (
    call npm.cmd ci
    if errorlevel 1 (
        popd
        exit /b 1
    )
)

call npm.cmd run dev %*
set "EXIT_CODE=%ERRORLEVEL%"
popd
exit /b %EXIT_CODE%
pause