REM Start Zotero with a clean development profile for plugin testing
REM This creates a separate profile in the dev-profile folder

echo Starting Zotero with development profile...
echo Profile location: %~dp0dev-profile
echo.
echo This profile is separate from your main Zotero library.
echo You can safely test plugins without affecting your main data.
echo.

"C:\Program Files\Zotero\zotero.exe" -profile "%~dp0dev-profile" -ZoteroDebugText -jsdebugger

pause