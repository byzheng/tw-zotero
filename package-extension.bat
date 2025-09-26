@echo off
echo Creating TW-Zotero extension package...

rem Create a temporary directory for packaging
if exist temp-package rmdir /s /q temp-package
mkdir temp-package

rem Copy all necessary files
copy manifest.json temp-package\
copy bootstrap.js temp-package\
copy tw-zotero.js temp-package\
copy preferences.xhtml temp-package\
copy preferences.js temp-package\
copy prefs.js temp-package\
copy style.css temp-package\
copy README.md temp-package\

rem Copy locale directory if it exists
if exist locale xcopy locale temp-package\locale\ /e /i

rem Create XPI file (which is just a ZIP with .xpi extension)
cd temp-package
powershell Compress-Archive -Path * -DestinationPath ..\tw-zotero.xpi -Force
cd ..

rem Clean up
rmdir /s /q temp-package

echo Extension package created: tw-zotero.xpi
echo You can now install this XPI file in Zotero.
pause