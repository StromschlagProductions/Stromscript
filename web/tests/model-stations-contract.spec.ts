import {test,expect} from '@playwright/test';
import {modelStations,stationLabel,stationSeconds,stationRole} from '../src/model-stations';
import {models,mystery,getModel} from '../src/narrative-timeline/models';
import {validateCustom} from '../src/narrative-timeline/preferences';
import {modelRole} from '../src/forge-plan-data';
import {narrativePatch,projectNarrative} from '../src/narrative-timeline/library';
import {viewProjection} from '../src/view-state';
test('all existing model IDs and landmarks stay; built-ins have concrete two-to-four-sentence explanations',()=>{
 expect(models.map(m=>m.id)).toEqual(['save-cat','hero','three-act','circle','custom']);
 for(const model of models.filter(m=>m.id!=='custom')){const stations=modelStations(model);expect(new Set(stations.map(s=>s.id)).size).toBe(model.phases.length+model.landmarks.length);for(const station of stations){const sentences=station.explanation.match(/[^.!?]+[.!?]+/g)??[];expect(sentences.length,model.id+':'+station.id).toBeGreaterThanOrEqual(2);expect(sentences.length,model.id+':'+station.id).toBeLessThanOrEqual(4);expect(station.explanation.length).toBeGreaterThan(110);}}
 const opening=modelStations(getModel('save-cat')).find(s=>s.id==='opening')!;expect(stationRole(getModel('save-cat')!,opening)).toMatchObject({model:'save-cat',landmark:'opening'});
});
test('custom station IDs and exact author text survive removal, insertion, revalidation and missing assignments',()=>{
 const custom=validateCustom({...mystery,phases:[{...mystery.phases[0],id:'first',explanation:'Mein eigener Text.'},{...mystery.phases[2],id:'stable-third',explanation:'Ein anderer eigener Text.'}],landmarks:[]});
 const before=structuredClone(custom),removed=validateCustom({...custom,phases:[custom.phases[1]]});expect(removed.phases[0].id).toBe('stable-third');expect(removed.phases[0].explanation).toBe('Ein anderer eigener Text.');expect(custom).toEqual(before);
 const missing={modelRole:{model:'custom',landmark:'phase:first',name:'Eigener Anfang',modelName:'Meine Fassung'}};expect(stationLabel(missing,removed,3600)?.text).toBe('Eigener Anfang');expect(modelRole(missing)?.landmark).toBe('phase:first');
 expect(()=>validateCustom({...custom,phases:[custom.phases[0],{...custom.phases[1],id:'first'}]})).toThrow('Kennungen');
});
test('station time uses exact existing relative position and current basis; own plan remains independent',()=>{
 const extra={plan:{at:.9},modelRole:{model:'save-cat',landmark:'catalyst'}},estimate={status:'ready',documentId:'synthetic',contentRevision:1,analysis:{total:{estimate:1800}}} as any;
 expect(stationLabel(extra,mystery,stationSeconds({basis:{kind:'target',seconds:3600}},null,estimate))?.text).toBe('Catalyst · ca. 6:33');
 expect(stationLabel(extra,mystery,stationSeconds({basis:{kind:'estimate'}},null,estimate))?.text).toBe('Catalyst · ca. 3:16');
 expect(stationLabel(extra,mystery,stationSeconds({basis:{kind:'plan'}},{targetSeconds:2700},estimate))?.text).toBe('Catalyst · ca. 4:55');
 expect(stationLabel(extra,mystery,stationSeconds({basis:{kind:'none'}},null,estimate))?.text).toBe('Catalyst');expect(extra.plan).toEqual({at:.9});
});
test('project-owned custom library preserves author text/unknown fields and rejects foreign library identities instead of remapping equal row IDs',()=>{
 const custom=validateCustom({...mystery,name:'  Eigene Fassung  ',future:{keep:7},phases:[{...mystery.phases[0],id:'same-row',explanation:'  Eigene Erklärung.\n\nAbsatz erhalten.  ',future:{keep:17}}],landmarks:[]}),prefs={modelId:'custom',custom,basis:{kind:'target',seconds:3600}},a=narrativePatch({targetSeconds:2700,futurePlan:true},prefs),b=narrativePatch({},prefs);
 expect(a.modelLibrary.id).not.toBe(b.modelLibrary.id);expect(a.modelLibrary.preferences.custom).toEqual(custom);expect(narrativePatch(a,prefs).modelLibrary.id).toBe(a.modelLibrary.id);
 const station=modelStations(custom)[0],role=stationRole(custom,station,a.modelLibrary.id);expect(stationLabel({modelRole:role},custom,3600,a.modelLibrary.id)?.station?.id).toBe('phase:same-row');expect(stationLabel({modelRole:role},custom,3600,b.modelLibrary.id)?.station).toBeUndefined();expect(stationLabel({modelRole:role},undefined,3600)?.text).toBe(station.name);
 const doc={format:'stromscript',version:2,blocks:[],project:{forgePlan:{targetSeconds:2700,...a}}} as any;
 const round=JSON.parse(JSON.stringify(doc));expect(projectNarrative(round.project.forgePlan)).toEqual(a.modelLibrary.preferences);expect(viewProjection(round,{narrativeTimeline:{modelId:'none'}}).narrativeTimeline).toEqual(a.modelLibrary.preferences);
 const future={modelLibrary:{format:'stromscript.narrative-library',version:2,keep:'future'}};expect(()=>narrativePatch(future,prefs)).toThrow('Unbekannte');expect(future.modelLibrary.keep).toBe('future');
});
