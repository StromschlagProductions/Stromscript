/** Existing synthetic journeys choose the normal device opt-out by using the
 * actual startup controls. Older baseline packages have no such window. */
export async function dismissStartup(page) {
  const intro=page.locator('#stromscript-intro');
  if(await intro.count()) {
    await intro.getByLabel('Beim Start anzeigen').uncheck();
    await intro.getByRole('button',{name:'Weiter',exact:true}).click();
  }
}
