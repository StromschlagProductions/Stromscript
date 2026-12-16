# B17: dieselbe Courier-Prime-Datei über GDI und GDI+ zeichnen (24 px Schriftgrad = 12 pt bei 150 %).
# Nur synthetischer Text. Ausgabe: PNG je Verfahren und Textprobe.
param([string]$Font, [string]$Out)
Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Windows.Forms
Add-Type @"
using System; using System.Runtime.InteropServices;
public static class Native { [DllImport("gdi32.dll", CharSet=CharSet.Unicode)] public static extern int AddFontResourceEx(string f, uint fl, IntPtr r); }
"@
New-Item -ItemType Directory -Force -Path $Out | Out-Null
$r = [Native]::AddFontResourceEx($Font, 0, [IntPtr]::Zero)
Write-Host "AddFontResourceEx: $r"
Start-Sleep -Seconds 2
$pfc = New-Object System.Drawing.Text.PrivateFontCollection
$pfc.AddFontFile($Font)
$fam = $pfc.Families[0]
$samples = @{ text = "Hamburgefonstiv Hamburgefonstiv"; stems = ("I" * 16) }
$hints = @("SystemDefault","ClearTypeGridFit","AntiAliasGridFit","AntiAlias")
foreach ($k in $samples.Keys) {
  foreach ($h in $hints) {
    $bmp = New-Object System.Drawing.Bitmap 560, 60
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.Clear([System.Drawing.Color]::White)
    $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::$h
    $f = New-Object System.Drawing.Font($fam, 24, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $g.DrawString($samples[$k], $f, [System.Drawing.Brushes]::Black, 4, 8, [System.Drawing.StringFormat]::GenericTypographic)
    $bmp.Save((Join-Path $Out "gdiplus-$h-$k.png"), [System.Drawing.Imaging.ImageFormat]::Png)
    $g.Dispose(); $bmp.Dispose()
  }
  $bmp = New-Object System.Drawing.Bitmap 560, 60
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.Clear([System.Drawing.Color]::White)
  $f = New-Object System.Drawing.Font("Courier Prime", 24, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
  Write-Host ("GDI-Schrift: " + $f.Name + " / " + $f.OriginalFontName)
  [System.Windows.Forms.TextRenderer]::DrawText($g, $samples[$k], $f, (New-Object System.Drawing.Point 4, 8), [System.Drawing.Color]::Black, [System.Windows.Forms.TextFormatFlags]::NoPadding)
  $bmp.Save((Join-Path $Out "gdi-textrenderer-$k.png"), [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}
Get-ChildItem $Out | Select-Object Name, Length | Format-Table | Out-String | Write-Host
