import {clone,id,date,now,object,hashId,fingerprint,fail,equal,textOf,structure,boundary} from './common.js';
import {validateState} from './state.js';
import {ObjectStore,storeState,readState} from './objects.js';
import {AnnotationBook} from './annotations.js';
import {compareStates} from './compare.js';

export class RevisionProject {
  #projectId;#working;#versions=new Map();#objects=new ObjectStore();#reviews=new AnnotationBook();
  constructor(state) {this.#working=clone(validateState(state));this.#projectId=state.projectId;this.#reviews=new AnnotationBook(state.annotations);}
  get projectId() {return this.#projectId;}
  getWorkingState() {return {...clone(this.#working),annotations:this.#reviews.export()};}
  setWorkingState(state) {
    validateState(state);if(state.projectId!==this.#projectId)fail('working-project');
    const notes=new Map(this.#reviews.export().map(n=>[n.id,n]));
    for(const note of state.annotations) {
      const current=notes.get(note.id);
      if(!current)notes.set(note.id,clone(note));
      else if(note.history.length>=current.history.length) {assertReviewAppendOnly([current],[note]);notes.set(note.id,clone(note));}
      else assertReviewAppendOnly([note],[current]);
    }
    this.#working=clone(state);this.#reviews=new AnnotationBook([...notes.values()]);
  }
  listVersions() {return clone([...this.#versions.values()]);}
  getVersion(versionId) {const record=this.#versions.get(versionId);if(!record)fail('version-missing');return readState(this.#objects,record.root);}
  async captureVersion({id:versionId,label,createdAt=now(),parentId=null}={}) {
    if(!id(versionId)||this.#versions.has(versionId)||typeof label!=='string'||!label.trim()||!date(createdAt)||
      (parentId!==null&&!this.#versions.has(parentId)))fail('version-metadata');
    const state=this.getWorkingState();this.#checkNotes(state.annotations,new Set([...this.#versions.keys(),versionId]));
    await this.#verifyNotes(state.annotations,new Map([[versionId,state]]));
    const reviews=state.annotations;
    const root=await storeState(this.#objects,state);
    const reviewRoot=await this.#objects.put('annotations',reviews);
    // No named record is replaced, even if concurrent capture calls race.
    if(this.#versions.has(versionId))fail('version-exists');
    const record={id:versionId,label,createdAt,parentId,root,reviewRoot};this.#versions.set(versionId,record);return clone(record);
  }
  startWorkingFrom(versionId) {this.#working=this.getVersion(versionId);return this.getWorkingState();}
  compareVersions(beforeId,afterId) {return compareStates(this.getVersion(beforeId),this.getVersion(afterId));}
  async addReview(versionId,input) {
    const source=this.getVersion(versionId);
    if(input.anchor.projectId!==source.projectId)fail('review-project');
    await this.#verifyNotes([{...input,sourceVersionId:versionId}],new Map([[versionId,source]]));
    return this.#reviews.add({...input,sourceVersionId:versionId});
  }
  updateReview(noteId,patch,options) {return this.#reviews.update(noteId,patch,options);}
  removeReview(noteId,options) {return this.#reviews.remove(noteId,options);}
  reviewsForVersion(versionId,filters={}) {if(!this.#versions.has(versionId))fail('version-missing');return this.#reviews.list({...filters,sourceVersionId:versionId});}
  getReviewBook() {return this.#reviews.export();}
  getCapturedReviews(versionId,filters={}) {
    const record=this.#versions.get(versionId);if(!record)fail('version-missing');
    return new AnnotationBook(this.#objects.get(record.reviewRoot,'annotations')).list(filters);
  }
  #checkNotes(notes,versions) {
    new AnnotationBook(notes);
    for(const n of notes)if(n.anchor.projectId!==this.#projectId||!versions.has(n.sourceVersionId))fail('annotation-version-reference');
  }
  async #verifyNotes(notes,sources=new Map()) {
    const grouped=new Map();for(const n of notes) {if(!grouped.has(n.sourceVersionId))grouped.set(n.sourceVersionId,[]);grouped.get(n.sourceVersionId).push(n);}
    for(const [versionId,group] of grouped) {
      const state=sources.get(versionId)??this.getVersion(versionId),index=structure(state.document),hashes=new Map(),variants=new Map(state.alternatives.map(g=>[g.takeId,g.activeId]));
      for(const n of group) {
        const a=n.anchor,row=index.byId.get(a.blockId);
        if(!row||row.block.kind!==a.kind||row.sceneId!==a.sceneId||row.takeId!==a.takeId||
          (variants.get(row.takeId)??null)!==a.variantId)fail('annotation-source-anchor');
        const text=textOf(row.block);if(!hashes.has(a.blockId))hashes.set(a.blockId,await fingerprint(text));
        if(!boundary(text,a.from)||!boundary(text,a.to)||text.slice(a.from,a.to)!==a.quote||hashes.get(a.blockId)!==a.sourceBlockHash)fail('annotation-source-anchor');
        if(text.slice(Math.max(0,a.from-a.prefix.length),a.from)!==a.prefix||text.slice(a.to,a.to+a.suffix.length)!==a.suffix)fail('annotation-source-context');
      }
    }
  }
  async exportArchive() {
    const versions=this.listVersions(),working=this.getWorkingState(),reviews=working.annotations;
    this.#checkNotes(working.annotations,new Set(versions.map(v=>v.id)));
    this.#checkNotes(reviews,new Set(versions.map(v=>v.id)));
    await this.#verifyNotes(working.annotations);
    const workingRoot=await storeState(this.#objects,working),reviewRoot=await this.#objects.put('annotations',reviews);
    const catalog={format:'stromscript-revisions',schemaVersion:1,projectId:this.#projectId,versions,workingRoot,reviewRoot};
    return {catalog,head:await fingerprint(catalog),objects:this.#objects.records()};
  }
  static async fromArchive(input) {
    const archive=clone(input),c=archive?.catalog;
    if(!object(c)||c.format!=='stromscript-revisions'||c.schemaVersion!==1||!id(c.projectId)||!Array.isArray(c.versions)||
      !hashId(c.workingRoot)||!hashId(c.reviewRoot)||!hashId(archive.head)||await fingerprint(c)!==archive.head)fail('archive-catalog');
    if(Object.keys(c).sort().join(',')!=='format,projectId,reviewRoot,schemaVersion,versions,workingRoot'||
      Object.keys(archive).sort().join(',')!=='catalog,head,objects')fail('archive-unknown-field');
    const store=await ObjectStore.fromRecords(archive.objects),ids=new Set();
    for(const v of c.versions) {
      if(!object(v)||!id(v.id)||ids.has(v.id)||typeof v.label!=='string'||!v.label.trim()||!date(v.createdAt)||!hashId(v.root)||!hashId(v.reviewRoot)||
        !(v.parentId===null||ids.has(v.parentId)))fail('archive-version');
      if(Object.keys(v).sort().join(',')!=='createdAt,id,label,parentId,reviewRoot,root')fail('archive-version-field');
      ids.add(v.id);
    }
    const working=readState(store,c.workingRoot),result=new RevisionProject(working);
    if(working.projectId!==c.projectId)fail('archive-project');
    result.#objects=store;result.#versions=new Map(c.versions.map(v=>[v.id,clone(v)]));
    for(const v of c.versions) {
      const state=readState(store,v.root);if(state.projectId!==c.projectId)fail('archive-project');result.#checkNotes(state.annotations,ids);
      await result.#verifyNotes(state.annotations,new Map([[v.id,state]]));
      const captured=store.get(v.reviewRoot,'annotations');result.#checkNotes(captured,ids);await result.#verifyNotes(captured,new Map([[v.id,state]]));
    }
    result.#checkNotes(working.annotations,ids);
    const reviews=store.get(c.reviewRoot,'annotations');result.#checkNotes(reviews,ids);result.#reviews=new AnnotationBook(reviews);
    assertReviewAppendOnly(working.annotations,reviews);
    await result.#verifyNotes(working.annotations);await result.#verifyNotes(reviews);
    return result;
  }
  storageStats() {return this.#objects.stats();}
}

export function assertAppendOnly(previous,next) {
  if(previous.projectId!==next.projectId)fail('storage-project');
  if(next.versions.length<previous.versions.length||!equal(previous.versions,next.versions.slice(0,previous.versions.length)))fail('storage-history-rewrite');
}
export function assertReviewAppendOnly(before,after) {
  new AnnotationBook(before);new AnnotationBook(after);
  const notes=new Map(after.map(n=>[n.id,n]));
  for(const old of before) {
    const current=notes.get(old.id);
    if(!current||old.history.length>current.history.length||
      !equal(old.history,current.history.slice(0,old.history.length)))fail('storage-review-rewrite');
    for(const key of ['id','category','sourceVersionId','anchor','createdAt','author'])
      if(!equal(old[key]??null,current[key]??null))fail('storage-review-rewrite');
  }
}
