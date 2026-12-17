param([ValidateSet('prepare','zip')][string]$Stage)
$ErrorActionPreference = 'Stop'
$source = $env:GITHUB_SHA
if ($source -cnotmatch '^[a-f0-9]{40}$') { throw 'Missing source identity' }
$root = [IO.Path]::GetFullPath('dist/STROMSCRIPT')
$gdi = Get-ChildItem "$root/gdi" -File -Recurse | Get-FileHash -Algorithm SHA256 | ConvertTo-Json
if ($gdi.Trim() -ne (Get-Content "$env:RUNNER_TEMP/publication-gdi-before.json" -Raw).Trim()) { throw 'Native components changed' }
if ($Stage -eq 'prepare') {
  Copy-Item desktop-tauri/src-tauri/target/release/stromscript-desktop.exe "$root/STROMSCRIPT.exe" -Force
  "Build-Commit: $source" | Set-Content "$root/VERSION.txt"
  @'
STROMSCRIPT · DEV-Vorabversion · Story Room und Dateimenü

ZIP vollständig entpacken und STROMSCRIPT.exe mit allen Unterordnern starten.
Windows 10 ab 1809 / Windows 11 mit vorhandener WebView2-Laufzeit.
Die reguläre Drive-/Picker-Konfiguration ist enthalten; Anmeldung nur auf dem
eigenen Gerät im Systembrowser. Schreiben und Analysen funktionieren offline.

Der bestehende GDI-Schriftweg ist unverändert. Seine allgemeine Leistungsabnahme
bei getakteter Eingabe und paralleler PDF-Ausgabe bleibt offen. Der optionale
Spielzeitvergleich ist nicht empirisch kalibriert. Kein manueller Prüfauftrag.
'@ | Set-Content "$root/START-HERE.txt"
  $exeHash = (Get-FileHash "$root/STROMSCRIPT.exe" -Algorithm SHA256).Hash.ToLowerInvariant()
  "$exeHash STROMSCRIPT.exe" | Set-Content "$root/SHA256.txt" -Encoding ascii
  Write-Host "PUBLIC_WINDOWS_SOURCE $source EXE_SHA256 $exeHash"
  exit 0
}
if ((Get-Content "$root/VERSION.txt" -Raw).Trim() -ne "Build-Commit: $source") { throw 'Wrong version' }
$files = @(Get-ChildItem $root -File -Recurse | Where-Object Name -ne 'PACKAGE-CONTENTS.json' | Sort-Object FullName | ForEach-Object {
  @{ path = [IO.Path]::GetRelativePath($root, $_.FullName).Replace([char]92,[char]47); sha256 = (Get-FileHash $_.FullName -Algorithm SHA256).Hash.ToLowerInvariant() }
})
@{sourceCommit=$source;files=$files} | ConvertTo-Json -Depth 5 | Set-Content "$root/PACKAGE-CONTENTS.json"
$name = 'STROMSCRIPT-DEV-Story-Room-Menue-Windows-x64.zip'
Compress-Archive -Path "$root/*" -DestinationPath "dist/$name" -CompressionLevel Optimal
$zipHash = (Get-FileHash "dist/$name" -Algorithm SHA256).Hash.ToLowerInvariant()
"$zipHash  $name" | Set-Content "dist/$name.sha256" -Encoding ascii
$verify = Join-Path $env:RUNNER_TEMP ('stromscript-publication-' + [guid]::NewGuid().ToString())
Expand-Archive "dist/$name" -DestinationPath $verify
foreach ($file in $files) {
  if ((Get-FileHash (Join-Path $verify $file.path) -Algorithm SHA256).Hash.ToLowerInvariant() -ne $file.sha256) { throw "Archive mismatch: $($file.path)" }
}
if (@(Get-ChildItem $verify -File -Recurse).Count -ne $files.Count + 1) { throw 'Unexpected archive contents' }
$exeHash = (Get-FileHash "$verify/STROMSCRIPT.exe" -Algorithm SHA256).Hash.ToLowerInvariant()
@{sourceCommit=$source;executable='STROMSCRIPT.exe';exeSHA256=$exeHash;zipSHA256=$zipHash;mode='production';gdiBaseCommit='0363e40df71c28ddf5b7551b4586b2df3a63d53d';producerRun=$env:GITHUB_RUN_ID;webURL='https://larseickstaedt.de/Stromscript/'} | ConvertTo-Json | Set-Content dist/STROMSCRIPT-build.json
"root=$verify" | Add-Content $env:GITHUB_OUTPUT
