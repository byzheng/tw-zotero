REM Reset the development profile (deletes all data in dev profile)
echo WARNING: This will delete your development profile data!
echo Press Ctrl+C to cancel, or
pause

echo Deleting development profile...
if exist "%~dp0dev-profile" (
    rmdir /s /q "%~dp0dev-profile"
    echo Development profile deleted.
) else (
    echo No development profile found.
)

echo Starting fresh development profile...
"C:\Program Files\Zotero\zotero.exe" -profile "%~dp0dev-profile" -ZoteroDebugText

pause