export const LANGUAGE_MODEL_VERSION: 'language-tools/1';
export type Run = [text:string,bold:boolean,italic:boolean,underline?:boolean];
export interface Block { id:string; kind:number; runs:Run[]; role?:string; [key:string]:unknown }
export interface ScriptDocument { format:'stromscript'; version:1|2; blocks:Block[]; [key:string]:unknown }
export interface Token { word:string; from:number; to:number }
export function textOf(block:Block):string;
export function tokenize(text:string):Token[];
export interface SpellEngine {
  id:string;
  check(word:string):boolean;
  suggest(word:string,limit?:number):string[];
  stems(word:string):string[];
  analyze(word:string):string[];
  generate(lemma:string,example:string):string[];
  dispose():void;
}
export interface DictionaryData {
  schemaVersion:1; id:string; scope:'personal'|'project'|'series'; locale:'de-DE';
  label:string; revision:number; entries:Array<{word:string;caseSensitive:boolean}>;
}
export class DictionaryStore {
  readonly version:number;
  create(options:{id:string;scope:DictionaryData['scope'];label?:string;locale?:'de-DE'}):string;
  importDictionary(input:string|DictionaryData,options?:{replace?:boolean;expectedRevision?:number}):string;
  exportDictionary(id:string):string;
  snapshot(id:string):DictionaryData;
  addWord(id:string,word:string,options?:{caseSensitive?:boolean}):boolean;
  removeWord(id:string,word:string,options?:{caseSensitive?:boolean}):boolean;
  accepts(word:string,ids:string[]):boolean;
}
export interface SpellingIssue extends Token {
  documentId:string;blockId:string;occurrenceId:string;blockIndex:number;
  kind:number;sceneId:string|null;roleId:string|null;
}
export interface SpellingResult {
  documentId:string;revision:string;enabled:boolean;issues:SpellingIssue[];
  diagnostics:Array<{code:'token-too-long';blockId:string;from:number;to:number}>;
  stats:{checkedBlocks:number;reusedBlocks:number;checkedTokens:number;engineCalls:number};
}
export class SpellChecker {
  constructor(options:{engine:SpellEngine;dictionaries?:DictionaryStore;dictionaryIds?:string[];enabled?:boolean;kinds?:number[]});
  setEnabled(enabled:boolean):void;
  setDictionaryIds(ids:string[]):void;
  checkDocument(document:ScriptDocument,options:{documentId:string;revision?:string}):SpellingResult;
  suggestions(word:string,limit?:number):string[];
  ignoreOnce(issue:SpellingIssue):void;
  ignoreDocumentWord(documentId:string,word:string,options?:{caseSensitive?:boolean}):void;
  clearIgnores(documentId:string):void;
  forgetDocument(documentId:string):void;
}
export interface SynonymTerm {
  text:string;sourceText:string;qualifiers:string[];display:string;
  forms:string[];inflection:'base'|'generated'|'unavailable';
}
export interface SynonymResult {
  query:string;source:{id:string;version:string;license:string};match:'exact'|'stem'|'none';truncated:boolean;
  groups:Array<{id:string;matchedTerms:string[];terms:SynonymTerm[]}>;
}
export class SynonymIndex {
  constructor(text:string,options:{version:string;sourceId?:string;license?:string});
  readonly size:number;
  lookup(query:string,options?:{engine?:SpellEngine;enabled?:boolean;maxGroups?:number;maxTerms?:number}):SynonymResult;
}
export interface SearchOptions {
  caseSensitive?:boolean;wholeWords?:boolean;regex?:boolean;kinds?:number[];
  roleIds?:string[];sceneIds?:string[];enabled?:boolean;maxMatches?:number;
}
export interface SearchMatch {
  blockId:string;blockIndex:number;kind:number;roleId:string|null;sceneId:string|null;
  from:number;to:number;text:string;captures:Array<string|undefined>;groups:Record<string,string|undefined>|null;
}
export interface ReplacementPlan {
  schemaVersion:1;
  edits:Array<SearchMatch & {expectedText:string;replacement:string}>;
  skipped:Array<SearchMatch & {reason:'semantic-role-heading'}>;
}
export function findAll(document:ScriptDocument,query:string,options?:SearchOptions):SearchMatch[];
export function navigateMatch(matches:SearchMatch[],cursor:{blockIndex:number;offset:number},options?:{
  direction?:'forward'|'backward';wrap?:boolean;
}):{match:SearchMatch|null;wrapped:boolean};
export function planReplacement(document:ScriptDocument,query:string,replacement:string,options?:SearchOptions & {
  selection?:{blockId:string;from:number;to:number};
}):ReplacementPlan;
export function applyReplacementPlan(document:ScriptDocument,plan:ReplacementPlan):ScriptDocument;
