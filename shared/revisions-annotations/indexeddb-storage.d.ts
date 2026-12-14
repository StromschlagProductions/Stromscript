import type {RevisionProject} from './index.js';
export function openDatabase(name:string):Promise<IDBDatabase>;
export function saveIndexedDB(database:IDBDatabase,project:RevisionProject,options?:{expectedHead?:string|null}):Promise<string>;
export function loadIndexedDB(database:IDBDatabase,projectId:string):Promise<{project:RevisionProject;head:string}>;
