import { test, expect } from '@playwright/test';
test('personal dictionary converges, deletion survives stale devices, import stays merge-only and validates',async({page})=>{
  await page.goto('./');
  const result=await page.evaluate(async()=>{
    const d=await import('/Stromscript/src/personal-dictionary.ts');
    const empty=d.emptyDictionary();
    const a=d.editDictionary(empty,['Zythralax'],false,'actor-a');
    const b=d.editDictionary(empty,['Tüftelblume'],false,'actor-b');
    const ab=d.mergeDictionaries(a,b),ba=d.mergeDictionaries(b,a);
    const removed=d.editDictionary(ab,['Zythralax'],true,'actor-b');
    const stale=d.mergeDictionaries(a,removed,b);
    const restored=d.editDictionary(stale,['Zythralax'],false,'actor-a');
    const malformed=[null,{}, {schema:'stromscript/personal-words',version:1,words:['mehrere Wörter']},{schema:'stromscript/personal-words',version:1,words:[7]}];
    return {ab:d.dictionaryWords(ab),converges:JSON.stringify(ab)===JSON.stringify(ba),stale:d.dictionaryWords(stale),restored:d.dictionaryWords(restored),
      invalid:malformed.map(value=>{try {d.importWords(JSON.stringify(value));return false;}catch{return true;}}),
      imports:d.importWords(d.exportWords(ab))};
  });
  expect(result.converges).toBe(true);expect(result.ab).toEqual(['Tüftelblume','Zythralax']);
  expect(result.stale).toEqual(['Tüftelblume']);expect(result.restored).toEqual(result.ab);expect(result.imports).toEqual(result.ab);expect(result.invalid).toEqual([true,true,true,true]);
});
test('Drive sidecar uses existing transport, CAS retries and read-back; stale remote deletion and account isolation',async({page})=>{
  let files:any[]=[], body:any, revision=0, conflict=true, writes=0, failed=false;
  const app={ssApp:'stromscript',ssRole:'personal-dictionary-v1'};
  await page.route('https://www.googleapis.com/**',async route=>{
    const req=route.request(),u=new URL(req.url()),path=u.pathname;
    const json=(value:unknown,status=200)=>route.fulfill({status,contentType:'application/json',body:JSON.stringify(value)});
    if(failed)return json({},503);
    if(path==='/drive/v3/files/root')return json({id:'root',mimeType:'application/vnd.google-apps.folder',shared:false,capabilities:{canAddChildren:true}});
    if(path==='/drive/v3/files')return json({files});
    if(path==='/drive/v2/files/dict')return json({id:'dict',etag:`"${revision}"`});
    if(path==='/drive/v3/files/dict')return json(u.searchParams.get('alt')==='media'?body:{id:'dict',shared:false,parents:['root'],appProperties:app});
    if(path.startsWith('/upload/drive/')) {
      writes++;
      if(path.includes('/v2/') && conflict) {conflict=false;return json({},412);}
      if(path.includes('/v2/'))expect(req.headers()['if-match']).toBe(`"${revision}"`);
      const text=req.postData()!;const parts=text.split('\r\n\r\n');
      body=JSON.parse(parts[2].split('\r\n--')[0]);revision++;
      files=[{id:'dict',size:JSON.stringify(body).length,parents:['root'],appProperties:app}];return json({id:'dict'});
    }
    throw Error('Unexpected mocked Drive request '+path);
  });
  await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
  await page.evaluate(async()=>{
    const {DriveApi}=await import('/Stromscript/src/drive-client.ts');const sync=await import('/Stromscript/src/spelling-drive.ts');const d=await import('/Stromscript/src/personal-dictionary.ts');
    await d.readPersonalDictionary();await d.learnWords(['Zythralax']);
    sync.initializeDictionaryDrive(()=>({api:new DriveApi(()=>'synthetic-token'),accountId:'account-a',root:'root',check:()=>{}}));
    await sync.enableDictionarySync();
  });
  await expect.poll(()=>body?.changes?.[0]?.word).toBe('Zythralax');
  // New local removal; simulated 412 must preserve it and retry.
  await page.evaluate(async()=>{const d=await import('/Stromscript/src/personal-dictionary.ts');await d.learnWords(['Zythralax'],true);});
  await expect.poll(()=>body.changes[0].deleted).toBe(true);expect(writes).toBeGreaterThanOrEqual(3);
  // A stale device snapshot cannot resurrect a removed word on download.
  body.changes.push({word:'Tüftelblume',counter:1,actor:'remote-device',deleted:false});revision++;
  await page.evaluate(async()=>{const s=await import('/Stromscript/src/spelling-drive.ts');window.dispatchEvent(new Event('online'));await s.syncPersonalDictionary();});
  await expect.poll(()=>page.evaluate(async()=>{const d=await import('/Stromscript/src/personal-dictionary.ts');return d.personalWords();})).toEqual(['Tüftelblume']);
  await expect.poll(()=>page.evaluate(async()=>(await import('/Stromscript/src/spelling-drive.ts')).dictionarySyncStatus)).toContain('auf Drive abgeglichen');
  const before=writes;
  await page.evaluate(async()=>{
    const {DriveApi}=await import('/Stromscript/src/drive-client.ts');const s=await import('/Stromscript/src/spelling-drive.ts');
    s.initializeDictionaryDrive(()=>({api:new DriveApi(()=>'synthetic-b'),accountId:'account-b',root:'root',check:()=>{}}));
    await s.syncPersonalDictionary();
  });
  expect(writes).toBe(before);
  expect(await page.evaluate(async()=>(await import('/Stromscript/src/spelling-drive.ts')).dictionarySyncStatus)).toContain('anderes Konto');
  failed=true;
  await page.evaluate(async()=>{
    const {DriveApi}=await import('/Stromscript/src/drive-client.ts');const s=await import('/Stromscript/src/spelling-drive.ts');const d=await import('/Stromscript/src/personal-dictionary.ts');
    s.initializeDictionaryDrive(()=>({api:new DriveApi(()=>'synthetic-a'),accountId:'account-a',root:'root',check:()=>{}}));
    await d.learnWords(['Offlineblüte']);
  });
  await expect.poll(()=>page.evaluate(async()=>(await import('/Stromscript/src/spelling-drive.ts')).dictionarySyncStatus)).toContain('ausstehend');
  expect(await page.evaluate(async()=>(await import('/Stromscript/src/personal-dictionary.ts')).personalWords())).toContain('Offlineblüte');
});
test('failed local storage never claims durable learning',async({page})=>{
  await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
  const result=await page.evaluate(async()=>{
    const d=await import('/Stromscript/src/personal-dictionary.ts');await d.readPersonalDictionary();
    const previous=IDBDatabase.prototype.transaction;
    IDBDatabase.prototype.transaction=function(...args:any[]) {if(args[1]==='readwrite')throw Error('synthetic quota');return previous.apply(this,args as any);};
    let rejected=false;try{await d.learnWords(['Nichtgesichert']);}catch{rejected=true;}finally{IDBDatabase.prototype.transaction=previous;}
    return {rejected,words:d.personalWords()};
  });
  expect(result.rejected).toBe(true);expect(result.words).not.toContain('Nichtgesichert');
});
