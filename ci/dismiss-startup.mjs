/** Existing synthetic journeys choose the normal device opt-out by using the
 * actual startup controls. Older baseline packages have no such window. */
export async function dismissStartup(page) {
  const intro=page.locator('#stromscript-intro');
  if(await intro.count()) {
    await intro.getByLabel('Beim Start anzeigen').uncheck();
    await intro.getByRole('button',{name:'Weiter',exact:true}).click();
  }
}

/** Existing creative-workflow journeys explicitly choose their required tools.
 * This is a real UI choice; genuinely fresh defaults are tested separately. */
export async function enableCreativeTools(page) {
 if(!await page.locator('#extensions-open').count())return;
 await page.getByText('Werkzeuge',{exact:true}).click();await page.locator('#extensions-open').click();
 const d=page.getByRole('dialog',{name:'Erweiterungen',exact:true});
 for(const name of ['Idea Lab','Ideenpool','Story Forge','George & Steven']){await d.getByRole('switch',{name,exact:true}).check();await page.waitForFunction(label=>{const el=[...document.querySelectorAll('dialog[open] input[role=switch]')].find(e=>e.getAttribute('aria-label')===label);return el&&!el.disabled;},name);}
 await d.getByRole('button',{name:'Schließen',exact:true}).click();
}
