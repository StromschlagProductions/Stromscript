$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
Add-Type @'
using System;
using System.Runtime.InteropServices;
public class StromDesktop {
 [StructLayout(LayoutKind.Sequential, CharSet=CharSet.Unicode)]
 public struct Mode {
  [MarshalAs(UnmanagedType.ByValTStr,SizeConst=32)] public string device;
  public short spec,driver,size,extra; public int fields;
  public int x,y,orientation,fixedOutput;
  public short color,duplex,yres,tt,collate;
  [MarshalAs(UnmanagedType.ByValTStr,SizeConst=32)] public string form;
  public short logPixels;
  public int bits,width,height,flags,frequency,icmMethod,icmIntent,media,dither,reserved1,reserved2,panningWidth,panningHeight;
 }
 [DllImport("user32.dll",CharSet=CharSet.Unicode,SetLastError=true)] private static extern bool EnumDisplaySettings(string name,int index,ref Mode mode);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)] private static extern int ChangeDisplaySettings(ref Mode mode,int flags);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)] public static extern IntPtr SendMessageTimeout(IntPtr window,uint msg,IntPtr wp,string lp,uint flags,uint timeout,out IntPtr result);
 public static string ConfigureDesktop() {
  var mode = new Mode();
  mode.size = (short)Marshal.SizeOf(typeof(Mode));
  if (!EnumDisplaySettings(null,-1,ref mode))
   throw new Exception("Cannot inspect desktop mode; size="+mode.size+" Win32="+Marshal.GetLastWin32Error());
  var previous = mode.width+"x"+mode.height;
  mode.width=1920; mode.height=1080; mode.fields=0x180000;
  int result=ChangeDisplaySettings(ref mode,0);
  if(result!=0) throw new Exception("Cannot set 1920x1080 desktop: "+result+"; previous="+previous);
  return previous+" -> 1920x1080";
 }
}
'@
try { Write-Host ([StromDesktop]::ConfigureDesktop()) }
catch { Write-Host "::error::$($_.Exception.Message)"; throw }
$key = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Themes\Personalize'
New-Item $key -Force | Out-Null
$old = Get-ItemProperty $key
try {
 foreach ($entry in @(@('Light',1),@('Dark',0))) {
  $name = $entry[0]; $light = [int]$entry[1]
  New-ItemProperty $key -Name AppsUseLightTheme -Value $light -PropertyType DWord -Force | Out-Null
  New-ItemProperty $key -Name SystemUsesLightTheme -Value $light -PropertyType DWord -Force | Out-Null
  $broadcast = [IntPtr]::Zero
  [void][StromDesktop]::SendMessageTimeout([IntPtr]0xffff,0x1a,[IntPtr]::Zero,'ImmersiveColorSet',2,3000,[ref]$broadcast)
  $folder = Join-Path $pwd "ui-proof/$name"
  New-Item -ItemType Directory -Force $folder | Out-Null
  $p = Start-Process verify/Stromscript.exe -ArgumentList @('--ui-proof', $folder) -PassThru -RedirectStandardError "$folder/process.log"
  if (!$p.WaitForExit(180000) -or $p.ExitCode -ne 0) {
    Get-Content @("$folder/process.log","$folder/failure.txt") -ErrorAction SilentlyContinue | Select-Object -Last 20 | ForEach-Object { Write-Host "::error::$_" }
    throw "Actual Windows application proof failed: $name"
  }
  $proof = Get-Content "$folder/evidence.json" -Raw | ConvertFrom-Json
  if ($proof.appsUseLightTheme -ne $light -or $proof.systemUsesLightTheme -ne $light) { throw 'System theme was not applied' }
  if ($proof.style -ne 'fusion' -or $proof.text -ne '#20262c' -or $proof.base -ne '#ffffff' -or !$proof.nativeWindowIcon -or !$proof.scriptUnchangedByUiScale) { throw "Appearance invariant failed: $name" }
  if ($proof.screenWidth * $proof.screenDevicePixelRatio -lt 1600 -or $proof.screenHeight * $proof.screenDevicePixelRatio -lt 1000) { throw 'Desktop too small for visual proof' }
  foreach ($file in Get-ChildItem $folder -File | Where-Object Extension -in '.png','.json','.pdf') {
    Copy-Item $file.FullName "previews/Windows-$name-$($file.Name)"
  }
 }
 # Additional actual Windows starts with Qt's device scaling, independent of UI scale.
 foreach ($factor in @('1.25','1.5','2')) {
  $env:QT_SCALE_FACTOR = $factor
  $dpiName = 'DPI' + ([int]([double]$factor*100))
  $folder = Join-Path $pwd "ui-proof/$dpiName"
  New-Item -ItemType Directory -Force $folder | Out-Null
  $p = Start-Process verify/Stromscript.exe -ArgumentList @('--ui-proof', $folder) -PassThru -RedirectStandardError "$folder/process.log"
  if (!$p.WaitForExit(180000) -or $p.ExitCode -ne 0) {
   Get-Content @("$folder/process.log","$folder/failure.txt") -ErrorAction SilentlyContinue | Select-Object -Last 20 | ForEach-Object { Write-Host "::error::$_" }
   throw "Actual Windows device scaling proof failed: $factor"
  }
  $proof = Get-Content "$folder/evidence.json" -Raw | ConvertFrom-Json
  if ([Math]::Abs($proof.screenDevicePixelRatio - [double]$factor) -gt 0.01) {throw 'Device scaling was not applied'}
  foreach ($file in Get-ChildItem $folder -File | Where-Object Extension -in '.png','.json') {Copy-Item $file.FullName "previews/Windows-$dpiName-$($file.Name)"}
 }
 Remove-Item Env:QT_SCALE_FACTOR -ErrorAction SilentlyContinue
 $exeIcon = [Drawing.Icon]::ExtractAssociatedIcon((Resolve-Path verify/Stromscript.exe))
 if (!$exeIcon) { throw 'EXE icon missing' }
 $exeIcon.ToBitmap().Save("$pwd/previews/Windows-EXE-Icon.png",[Drawing.Imaging.ImageFormat]::Png)
 $exeIcon.Dispose()
} finally {
 Remove-Item Env:QT_SCALE_FACTOR -ErrorAction SilentlyContinue
 foreach($setting in @('AppsUseLightTheme','SystemUsesLightTheme')) {
  if($null -ne $old.$setting) { Set-ItemProperty $key $setting $old.$setting }
  else { Remove-ItemProperty $key $setting -ErrorAction SilentlyContinue }
 }
}
