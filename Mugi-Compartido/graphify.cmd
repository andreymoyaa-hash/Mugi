@echo off
"%~dp0herramientas\graphify-env\Scripts\python.exe" "%~dp0herramientas\graphify_mugi.py" %*
exit /b %errorlevel%
