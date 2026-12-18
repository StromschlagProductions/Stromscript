param([ValidateSet('prepare','zip')][string]$Stage)
$ErrorActionPreference = 'Stop'
$source = $env:GITHUB_SHA
if ($source -cnotmatch '^[a-f0-9]{40}$') { throw 'Missing source identity' }
$root = [IO.Path]::GetFullPath('dist/STROMSCRIPT')
if ($Stage -eq 'prepare') {
  New-Item -ItemType Directory -Force $root | Out-Null
  Copy-Item desktop-tauri/src-tauri/target/release/stromscript-desktop.exe "$root/STROMSCRIPT.exe"
  Copy-Item licenses "$root/licenses" -Recurse
  Copy-Item fonts/OFL.txt "$root/licenses/CourierPrime-OFL.txt"
  Copy-Item README.md "$root/SOURCE-AND-LICENSE.md"
  # Redistributable compiler runtime only; no Qt deployment or font service.
  $vswhere = "${env:ProgramFiles(x86)}/Microsoft Visual Studio/Installer/vswhere.exe"
  $vs = & $vswhere -latest -products '*' -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath
  $crt = Get-ChildItem "$vs/VC/Redist/MSVC/*/x64/Microsoft.VC143.CRT" -Directory | Sort-Object FullName -Descending | Select-Object -First 1
  if (!$crt) { throw 'Redistributable MSVC x64 runtime not found' }
  Copy-Item "$($crt.FullName)/*.dll" $root
  "Build-Commit: $source" | Set-Content "$root/VERSION.txt"
  @'
STROMSCRIPT · Windows DEV · Gemeinsame Browserdarstellung

ZIP vollständig in einen eigenen Ordner entpacken und STROMSCRIPT.exe starten.
Kein Installer. Windows 10/11 x64 mit vorhandener Microsoft-WebView2-Laufzeit.
Die originale Courier Prime ist eingebunden; keine Schriftinstallation nötig.
Kein Qt-/GDI-Zeichendienst. Dokumente, Undo und Projektdaten nutzen denselben
Editor wie die Webfassung. Schreiben, Story Room und Analysen gehen offline.

Google-Anmeldung erfolgt im eigenen Systembrowser. Ist auf diesem Gerät noch
keine Desktop-OAuth-Betreiberkonfiguration hinterlegt, lässt sie sich über die
vorhandene lokale Einrichtung importieren. Zugangsdaten gehören nicht ins ZIP.
Eine Verbindung bestätigt keine Speicherung; den Speicherstatus beachten.
Der optionale statistische Spielzeitvergleich ist nicht empirisch kalibriert.
'@ | Set-Content "$root/START-HERE.txt"
  $hash = (Get-FileHash "$root/STROMSCRIPT.exe" -Algorithm SHA256).Hash.ToLowerInvariant()
  "$hash STROMSCRIPT.exe" | Set-Content "$root/SHA256.txt" -Encoding ascii
  exit 0
}
if ((Get-Content "$root/VERSION.txt" -Raw).Trim() -ne "Build-Commit: $source") { throw 'Wrong version' }
$forbidden = @(Get-ChildItem $root -Recurse | Where-Object { $_.Name -match '(?i)(stromscript-gdi|^Qt[56].*\.dll$|\.zip$|oauth.*\.json$|client_secret)' })
if ($forbidden.Count) { throw 'Forbidden runtime, nested archive or private configuration in product' }
$files = @(Get-ChildItem $root -File -Recurse | Where-Object Name -ne 'PACKAGE-CONTENTS.json' | Sort-Object FullName | ForEach-Object {
  @{ path = [IO.Path]::GetRelativePath($root, $_.FullName).Replace([char]92,[char]47); sha256 = (Get-FileHash $_.FullName -Algorithm SHA256).Hash.ToLowerInvariant() }
})
@{sourceCommit=$source;renderer='shared-browser-dom';files=$files} | ConvertTo-Json -Depth 5 | Set-Content "$root/PACKAGE-CONTENTS.json"
$name = 'STROMSCRIPT-DEV-Windows-x64-' + $source.Substring(0,8) + '.zip'
Compress-Archive -Path "$root/*" -DestinationPath "dist/$name" -CompressionLevel Optimal
$zipHash = (Get-FileHash "dist/$name" -Algorithm SHA256).Hash.ToLowerInvariant()
"$zipHash  $name" | Set-Content "dist/$name.sha256" -Encoding ascii
$verify = Join-Path $env:RUNNER_TEMP ('stromscript-portable-' + [guid]::NewGuid().ToString())
Expand-Archive "dist/$name" -DestinationPath $verify
foreach ($file in $files) {
  if ((Get-FileHash (Join-Path $verify $file.path) -Algorithm SHA256).Hash.ToLowerInvariant() -ne $file.sha256) { throw "Archive mismatch: $($file.path)" }
}
if (@(Get-ChildItem $verify -File -Recurse).Count -ne $files.Count + 1) { throw 'Unexpected archive contents' }
$exeHash = (Get-FileHash "$verify/STROMSCRIPT.exe" -Algorithm SHA256).Hash.ToLowerInvariant()
@{sourceCommit=$source;archive=$name;executable='STROMSCRIPT.exe';exeSHA256=$exeHash;zipSHA256=$zipHash;renderer='shared-browser-dom';producerRun=$env:GITHUB_RUN_ID;qualificationRun=$env:GITHUB_RUN_ID;publicationRun=$env:GITHUB_RUN_ID;webURL='https://larseickstaedt.de/Stromscript/'} | ConvertTo-Json | Set-Content dist/STROMSCRIPT-build.json
"root=$verify" | Add-Content $env:GITHUB_OUTPUT
