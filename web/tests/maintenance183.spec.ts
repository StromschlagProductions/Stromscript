import {test, expect} from '@playwright/test';
import {ready} from './helpers/drive';
import {openFileSubmenu,selectLayoutProfile} from './helpers/menus';
import {readFileSync} from 'node:fs';

test('navigation order is a device preference and dragging never opens the destination',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('stromscript-workshop-open','true'));
  await ready(page);
  const rows=page.locator('#workshop nav button'), script=page.locator('#workshop-section-0'),lab=page.locator('#workshop-section-7');
  await expect(rows.first()).toHaveId('workshop-section-7');
  await script.dragTo(lab,{targetPosition:{x:18,y:6}});
  await expect(rows.first()).toHaveId('workshop-section-0');
  await expect(script).toHaveAttribute('aria-current','true');
  await page.reload();await expect(rows.first()).toHaveId('workshop-section-0');
  await page.evaluate(async()=>{const {setCore}=await import('/Stromscript/src/extensions/core.ts' as string);await setCore('idea-lab',false);});
  await expect(lab).toHaveCount(0);
  await page.evaluate(async()=>{const {setCore}=await import('/Stromscript/src/extensions/core.ts' as string);await setCore('idea-lab',true);});
  await expect(rows.nth(1)).toHaveId('workshop-section-7');
  await script.focus();await page.keyboard.press('Alt+ArrowDown');
  await expect(rows.first()).toHaveId('workshop-section-7');
  await expect(script).toBeFocused();
  await page.keyboard.press('ArrowUp');await expect(lab).toBeFocused();
  await lab.hover();
  const r=(await lab.boundingBox())!,s=(await script.boundingBox())!;
  await page.mouse.move(r.x+20,r.y+10);await page.mouse.down();
  await page.mouse.move(s.x+20,s.y+s.height-4,{steps:5});
  await expect(script).toHaveAttribute('data-nav-drop','after');
  await page.keyboard.press('Escape');await page.mouse.up();
  await expect(page.locator('[data-nav-drop],.nav-moving')).toHaveCount(0);
  await expect(rows.first()).toHaveId('workshop-section-7');
  await lab.click();await expect(lab).toHaveAttribute('aria-current','true');
});

test('rapid reload restores pending typing in the same tab and clears the transient copy',async({page})=>{
  await ready(page);
  page.on('dialog',d=>d.accept());
  await page.locator('.tiptap').click();
  await page.keyboard.insertText('ZEILE BEIM NEULADEN');
  await page.reload();
  await expect(page.locator('.tiptap')).toContainText('ZEILE BEIM NEULADEN');
  await expect(page.locator('#status')).toHaveText('Lokal bereit');
  expect(await page.evaluate(()=>sessionStorage.getItem('stromscript-tab-reload-v1'))).toBeNull();
  await page.reload();await expect(page.locator('.tiptap')).toContainText('ZEILE BEIM NEULADEN');
  await expect(page.locator('#status')).toHaveText('Lokal bereit');
  await page.locator('.tiptap').click();await page.keyboard.press('Control+End');
  await page.keyboard.type(' ZWEI');
  await page.reload();
  await expect(page.locator('.tiptap')).toContainText('NEULADEN ZWEI');
  await page.reload();
  await expect(page.locator('.tiptap')).toContainText('NEULADEN ZWEI');
});

test('offline font receipt survives restart with the setup dialog closed',async({page})=>{
  await ready(page);
  await selectLayoutProfile(page,'compact');
  await page.getByText('Datei',{exact:true}).click();
  await openFileSubmenu(page,'Google Drive');await page.locator('#font-import').click();
  await page.locator('#font-file').setInputFiles({name:'SYNTHETIC.ttf',mimeType:'font/ttf',buffer:readFileSync('tests/fixtures/synthetic-bohemian-a.ttf')});
  await expect(page.locator('body')).toHaveAttribute('data-bohemian-offline','true');
  await page.locator('dialog[open] .window-close').click();
  await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
  await page.reload();
  await expect(page.locator('body')).toHaveAttribute('data-bohemian','ready');
  await expect(page.locator('body')).toHaveAttribute('data-bohemian-offline','true');
});
