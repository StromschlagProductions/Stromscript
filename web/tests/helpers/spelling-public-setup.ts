import { request, type FullConfig } from '@playwright/test';
export default async function setup(config:FullConfig) {
  const expected=process.env.STROM_EXPECTED_COMMIT;
  if (!expected || !/^[a-f0-9]{40}$/.test(expected)) throw Error('Expected spelling deployment commit is required.');
  const baseURL=config.projects[0].use.baseURL!;
  const client=await request.newContext({extraHTTPHeaders:{'Cache-Control':'no-cache'}});
  try {
    const response=await client.get(new URL('build-info.json',baseURL).href);
    if (!response.ok()) throw Error('Spelling deployment identity could not be read.');
    const info=await response.json();
    if (info.sourceCommit!==expected || info.mode!=='production')
      throw Error('Public spelling acceptance must run against the exact production commit.');
    console.log(JSON.stringify({spellingAcceptance:baseURL,sourceCommit:info.sourceCommit,mode:info.mode}));
  } finally {await client.dispose();}
}
