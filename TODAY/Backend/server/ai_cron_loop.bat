@echo off
REM ======================================
REM AI MASTER CRON AUTO LOOP CONTROLLER
REM ======================================

set PHP=C:\xampp\php\php.exe
set SCRIPT=C:\xampp\htdocs\Backend\server\cron_master.php
set LOG=C:\xampp\htdocs\Backend\server\cron_master.log
set STATE=C:\xampp\htdocs\Backend\server\cron_state\loop_count.txt
set MAX_RUNS=150
set DELAY=2

REM ---- get today date in YYYYMMDD format ----
for /f "tokens=2-4 delims=/ " %%a in ('date /t') do set TODAY=%%c%%a%%b

REM ---- load previous state (DATE|COUNT) ----
if exist "%STATE%" (
    for /f "tokens=1,2 delims=|" %%a in ('type "%STATE%"') do (
        set LASTDATE=%%a
        set COUNT=%%b
    )
) else (
    set COUNT=0
    set LASTDATE=%TODAY%
)

REM ---- reset count if day changed ----
if not "%LASTDATE%"=="%TODAY%" (
    set COUNT=0
    set LASTDATE=%TODAY%
)

echo ====================================== >> "%LOG%"
echo [%date% %time%] 🚀 AI CRON LOOP STARTED (resume=#%COUNT%) >> "%LOG%"
echo ====================================== >> "%LOG%"

:LOOP

REM ---- reset daily if date changed mid-loop ----
for /f "tokens=2-4 delims=/ " %%a in ('date /t') do set CURDATE=%%c%%a%%b
if not "%CURDATE%"=="%LASTDATE%" (
    set COUNT=0
    set LASTDATE=%CURDATE%
    echo [%date% %time%] 🔄 DATE CHANGED, COUNTER RESET >> "%LOG%"
)

REM ---- stop if max runs reached ----
if %COUNT% GEQ %MAX_RUNS% (
    echo [%date% %time%] 🛑 MAX RUNS REACHED (%COUNT% / %MAX_RUNS%) >> "%LOG%"
    goto END
)

REM ---- increment count and save state ----
set /A COUNT+=1
echo %LASTDATE%|%COUNT%>"%STATE%"

echo [%date% %time%] 🔁 LOOP RUN #%COUNT% >> "%LOG%"

REM ---- run PHP script and capture output ----
"%PHP%" "%SCRIPT%" >> "%LOG%" 2>&1
if errorlevel 1 (
    echo [%date% %time%] ⚠️ PHP SCRIPT FAILED, CONTINUING >> "%LOG%"
) else (
    echo [%date% %time%] ✅ PHP SCRIPT FINISHED SUCCESSFULLY >> "%LOG%"
)

REM ---- short delay ----
echo [%date% %time%] ⏳ WAITING FOR NEXT CYCLE (%DELAY% sec) >> "%LOG%"
timeout /t %DELAY% /nobreak >nul

REM ---- loop again ----
goto LOOP

:END
echo [%date% %time%] ✅ AI CRON LOOP STOPPED >> "%LOG%"
exit /b
