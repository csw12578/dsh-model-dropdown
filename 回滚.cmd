@echo off
cd /d %~dp0
set "GIT="
where git >nul 2>nul && set "GIT=git"
if not defined GIT (
  for /r "%USERPROFILE%\.dsh\dsh-ops\shells" %%G in (git.exe) do (
    if not defined GIT set "GIT=%%G"
  )
)
if not defined GIT (echo git not found & exit /b 1)
"%GIT%" tag
"%GIT%" log --oneline -10
echo.
set /p target=Press Enter to cancel, or type tag/commit to rollback:
if "%target%"=="" exit /b 0
"%GIT%" reset --hard "%target%"
