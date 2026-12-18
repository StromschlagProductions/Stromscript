import {test,expect} from '@playwright/test';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {launchReal} from './helpers/native-app';

test('K4: actual scripted-dialog process has an explicit native TESTMODUS title',async()=>{
  test.skip(!process.env.STROM_TAURI_EXE||process.platform!=='win32','Actual Windows EXE required');
  const app=await launchReal(mkdtempSync(join(process.env.RUNNER_TEMP??tmpdir(),'audit33-mode-')),9354);
  try{
    await expect(app.page.locator('#status')).toHaveText(/Lokal/,{timeout:60000});
    const info=await app.page.evaluate(()=>(window as any).__TAURI__.core.invoke('native_info'));
    expect(info.scriptedDialogs).toBe(true);
    expect(app.pid).toBeGreaterThan(0);
    const result=spawnSync('powershell',['-NoProfile','-Command',`[Console]::OutputEncoding=[Text.UTF8Encoding]::new(); (Get-Process -Id ${app.pid}).MainWindowTitle`],{encoding:'utf8',timeout:10000});
    expect(result.status).toBe(0);
    expect(result.stdout.trim()).toBe('STROMSCRIPT · TESTMODUS (gesteuerte Dialoge)');
  }finally{await app.stop();}
});
