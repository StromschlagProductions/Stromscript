import {expect,type Page} from '@playwright/test';
/** The authorized common Forge replaces the old two-view controls. */
export async function showForge(page:Page,graphic=true){const navigation=page.locator('#workshop-toggle');if(await navigation.getAttribute('aria-expanded')==='false')await navigation.click();await page.locator('#workshop-section-6').click();const toggle=page.locator('.forge-compact-toggle');if((await toggle.getAttribute('aria-pressed')==='true')!==graphic)await toggle.click();await expect(toggle).toHaveAttribute('aria-pressed',String(graphic));}
export async function notesView(page:Page,label:'Nur Skript'|'Nur Notizen'|'Skript und Notizen'){await page.locator('#script-notes-toggle').click();await page.getByRole('menuitemradio',{name:label,exact:true}).click();}
export async function noteAction(page:Page,label:string){await page.locator('.script-note').first().getByRole('button',{name:'Skriptnotiz-Aktionen',exact:true}).click();await page.getByRole('menuitem',{name:label,exact:true}).click();}
export async function ideaContext(page:Page){await page.locator('.ideas-doc').press('Shift+F10');}
