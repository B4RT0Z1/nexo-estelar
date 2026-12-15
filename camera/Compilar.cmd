@echo off
setlocal
pushd "%~dp0"
"%WINDIR%\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /optimize+ /platform:x64 /target:winexe /codepage:65001 /win32icon:src\icon.ico /reference:System.Drawing.dll /reference:System.Windows.Forms.dll /out:Orbita.exe src\Orbita.cs
if errorlevel 1 exit /b 1
start "" /wait Orbita.exe --test
if errorlevel 1 exit /b 1
popd
endlocal
