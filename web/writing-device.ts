/** Explicit device choice for existing writing/regression journeys. The new
 * intro acceptance starts with empty storage and tests the enabled default. */
export const writingDevice = { cookies: [], origins: [
  ...[4179, 4187, 5173, 5187, 5188, 5190, 5191, 5192, 5193, 5197, 5198, 5199, 5200, 5203, 5214, 5217].map(port => `http://127.0.0.1:${port}`),
  'https://larseickstaedt.de',
].map(origin => ({ origin, localStorage: [{ name: 'stromscript-show-intro', value: 'false' },{name:'stromscript-core-plugins-v1',value:JSON.stringify({version:1,enabled:{'idea-lab':true,ideas:true,forge:true,assistants:true}})}] })) };
