export type Json = null|boolean|number|string|Json[]|{[key:string]:Json};
export type Run = [string,boolean,boolean,boolean?];
export interface Block { id:string;kind:number;role?:string;runs:Run[];[key:string]:unknown }
export interface ScriptDocument { format:'stromscript';version:1|2;documentId?:string;blocks:Block[];project?:Record<string,Json>;speakers?:Record<string,string>;[key:string]:unknown }
export interface Variant { id:string;label:string;blocks:Block[];disabledIds?:string[] }
export interface AlternativeGroup { takeId:string;activeId:string;variants:Variant[] }
export interface Anchor {
 schemaVersion:1;projectId:string;blockId:string;sceneId:string|null;takeId:string|null;variantId:string|null;kind:number;
 sourceBlockHash:string;from:number;to:number;quote:string;prefix:string;suffix:string;
}
export interface Annotation {
 id:string;category:'own'|'editorial';text:string;sourceVersionId:string;anchor:Anchor;createdAt:string;modifiedAt:string;
 author?:string;status:'open'|'resolved';deleted:boolean;history:Array<{at:string;text:string;status:'open'|'resolved';deleted:boolean}>;
}
export interface State {
 schemaVersion:1;projectId:string;document:ScriptDocument;layoutProfile:Record<string,Json>;
 alternatives:AlternativeGroup[];disabledBlockIds:string[];annotations:Annotation[];[key:string]:unknown;
}
export type Selection = {type:'blocks'|'scenes'|'takes';ids:string[]}|{type:'range';fromBlockId:string;toBlockId:string};
export class RevisionError extends Error { readonly code:string;constructor(code:string) }
export function canonical(value:unknown):string;
export function fingerprint(value:unknown):Promise<string>;
export function textOf(block:Block):string;
export interface Structure {
 scenes:Array<{id:string;start:number;end:number;blocks:string[];takes:string[]}>;
 takes:Array<{id:string;sceneId:string|null;roleId:string;start:number;end:number;blocks:string[]}>;
 blocks:Array<{block:Block;index:number;sceneId:string|null;takeId:string|null;roleId:string|null}>;
 byId:Map<string,Structure['blocks'][number]>;
}
export function structure(document:ScriptDocument,options?:{allowEmpty?:boolean}):Structure;
export function selectBlockIds(document:ScriptDocument,selection:Selection):string[];
export function createState(document:ScriptDocument,options?:{projectId?:string;layoutProfile?:Record<string,Json>}):State;
export function validateState(state:State):State;
export function addAlternative(state:State,takeId:string,variant:{id:string;label:string;blocks?:Block[];baseId?:string;baseLabel?:string}):State;
export function renameAlternative(state:State,takeId:string,variantId:string,label:string):State;
export function switchAlternative(state:State,takeId:string,variantId:string):State;
export function deleteAlternative(state:State,takeId:string,variantId:string):State;
export function updateDocument(state:State,document:ScriptDocument):State;
export function setDisabled(state:State,selection:Selection,disabled?:boolean):State;
export interface Statistics { scenes:number;takes:number;roles:number;words:number }
export function statistics(document:ScriptDocument):Statistics;
export function productionProjection(state:State):{document:ScriptDocument;excludedBlockIds:string[];impliedExcludedIds:string[];empty:boolean;requiredRoleIds:string[];statistics:Statistics;warnings:Array<{code:'orphan-dialogue';blockId:string}>};
export interface AnchorResolution {
 status:'exact'|'relocated'|'changed'|'ambiguous'|'unresolved'|'orphaned'|'inactive-variant';blockId:string;requiresReview:boolean;
 visibility:'active'|'disabled'|'inactive'|'missing';sceneId?:string|null;takeId?:string|null;from?:number;to?:number;
 candidates:Array<{from:number;to:number}>;truncated?:boolean;reason?:string;
}
export function createAnchor(state:State,range:{blockId:string;from:number;to:number}):Promise<Anchor>;
export function resolveAnchor(anchor:Anchor,state:State):Promise<AnchorResolution>;
export type AnnotationFilter = {category?:'own'|'editorial';status?:'open'|'resolved';sourceVersionId?:string;includeDeleted?:boolean};
export type NewAnnotation = Pick<Annotation,'id'|'category'|'text'|'sourceVersionId'|'anchor'> & {createdAt?:string;author?:string};
export class AnnotationBook {
 constructor(notes?:Annotation[]);
 add(note:NewAnnotation):Annotation;
 update(id:string,patch:Partial<Pick<Annotation,'text'|'status'|'deleted'>>,options?:{modifiedAt?:string}):Annotation;
 remove(id:string,options?:{modifiedAt?:string}):Annotation;
 resolve(id:string,options?:{modifiedAt?:string}):Annotation;
 reopen(id:string,options?:{modifiedAt?:string}):Annotation;
 list(filter?:AnnotationFilter):Annotation[];
 export():Annotation[];
}
export type ObjectType = 'value'|'piece'|'snapshot'|'annotations';
export interface ObjectRecord { id:string;payload:string }
export class ObjectStore {
 put(type:ObjectType,data:unknown):Promise<string>;
 get(id:string,type?:ObjectType):unknown;
 records():ObjectRecord[];
 stats():{objects:number;bytes:number;types:Record<string,number>};
 static fromRecords(records:ObjectRecord[]):Promise<ObjectStore>;
}
export function storeState(store:ObjectStore,state:State):Promise<string>;
export function readState(store:ObjectStore,root:string):State;
export interface VersionRecord {id:string;label:string;createdAt:string;parentId:string|null;root:string;reviewRoot:string}
export interface Archive {
 catalog:{format:'stromscript-revisions';schemaVersion:1;projectId:string;versions:VersionRecord[];workingRoot:string;reviewRoot:string};
 head:string;objects:ObjectRecord[];
}
export interface Comparison {
 schemaVersion:1;projectId:string;scenes:{added:Array<{id:string}>;removed:Array<{id:string}>;moved:Array<{id:string;from:number;to:number}>};
 takes:{added:Array<{id:string;sceneId:string|null;roleId:string}>;removed:Array<{id:string;sceneId:string|null;roleId:string}>;moved:Array<{id:string;fromSceneId:string|null;toSceneId:string|null}>};
 blocks:{added:Array<{id:string;kind:number;semantic:string}>;removed:Array<{id:string;kind:number;semantic:string}>;
 changed:Array<{id:string;kind:number;semantic:string;textChanged:boolean;formatChanged:boolean;kindChanged:boolean;roleChanged:boolean;metadataChanged:boolean;formatComparison:'exact'|'marks-only';text?:{before:string;after:string;oldRange:{from:number;to:number};newRange:{from:number;to:number}}}>;
 moved:Array<{id:string;fromSceneId:string|null;toSceneId:string|null;fromTakeId:string|null;toTakeId:string|null}>};
 roles:{added:string[];removed:string[];changed:string[]};coverChanged:boolean;layoutChanged:boolean;documentFieldsChanged:string[];
 alternativesChanged:boolean;disabledChanged:boolean;annotationsChanged:boolean;
 statistics:{before:Statistics;after:Statistics;delta:Statistics;archiveBefore:Statistics;archiveAfter:Statistics};
}
export function compareStates(before:State,after:State):Comparison;
export interface RestoreOptions {
 selection:Selection;mode?:'replace'|'insert';targetSelection?:Selection;beforeBlockId?:string|null;idFactory?:(sourceId:string)=>string;
 archivePolicy?:'preserve-current'|'source';deactivationPolicy?:'preserve-current'|'source';
}
export interface RestorePlan {
 schemaVersion:1;projectId:string;targetHash:string;sourceHash:string;resultHash:string;
 summary:{mode:'replace'|'insert';archivePolicy:'preserve-current'|'source';deactivationPolicy:'preserve-current'|'source';sourceBlockIds:string[];replacedBlockIds:string[];idMap:Record<string,string>;
 hunks:Array<{sourceBlockIds:string[];targetBlockIds:string[]}>;importedRoleIds:string[];conflicts:Array<{code:string;roleId:string}>;removedVariantTakeIds:string[];removedDisabledIds:string[];annotations:string};
 result:State;
}
export function planRestore(target:State,source:State,options:RestoreOptions):Promise<RestorePlan>;
export function applyRestorePlan(current:State,plan:RestorePlan):Promise<State>;
export class RevisionProject {
 constructor(state:State);
 readonly projectId:string;
 getWorkingState():State;
 setWorkingState(state:State):void;
 listVersions():VersionRecord[];
 getVersion(id:string):State;
 captureVersion(options:{id:string;label:string;createdAt?:string;parentId?:string|null}):Promise<VersionRecord>;
 startWorkingFrom(id:string):State;
 compareVersions(beforeId:string,afterId:string):Comparison;
 addReview(versionId:string,note:Omit<NewAnnotation,'sourceVersionId'>):Promise<Annotation>;
 updateReview(id:string,patch:Partial<Pick<Annotation,'text'|'status'|'deleted'>>,options?:{modifiedAt?:string}):Annotation;
 removeReview(id:string,options?:{modifiedAt?:string}):Annotation;
 reviewsForVersion(id:string,filter?:AnnotationFilter):Annotation[];
 getReviewBook():Annotation[];
 getCapturedReviews(id:string,filter?:AnnotationFilter):Annotation[];
 exportArchive():Promise<Archive>;
 static fromArchive(archive:Archive):Promise<RevisionProject>;
 storageStats():{objects:number;bytes:number;types:Record<string,number>};
}
export interface PdfMapEntry {blockId:string;from:number;to:number;quote:string;page:number;rect:[number,number,number,number]}
export interface PdfManifest {schemaVersion:1;projectId:string;versionId:string;exportId:string;documentHash:string;coordinateSpace:'pdf-user-space-normalized';entries:PdfMapEntry[]}
export interface PdfRecord {externalId:string;type:string;comment:string;page:number;rects:Array<[number,number,number,number]>;selectedText?:string}
export interface PdfMappingResult {schemaVersion:1;projectId:string;versionId:string;exportId:string;records:Array<{
 externalId:string;comment:string;page:number;rects:Array<[number,number,number,number]>;sourceVersionId:string;exportId:string;importId:string;
 status:'mapped'|'needs-review'|'unresolved';anchor?:Anchor;candidateBlockIds:string[];reason?:string;
}>}
export function mapPdfAnnotationRecords(packet:{exportId:string;records:PdfRecord[]},manifest:PdfManifest,source:State):Promise<PdfMappingResult>;
