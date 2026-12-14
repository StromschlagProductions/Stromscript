import type {RevisionProject} from './index.js';
export function saveDirectory(directory:string,project:RevisionProject,options?:{expectedHead?:string|null}):Promise<string>;
export function loadDirectory(directory:string):Promise<{project:RevisionProject;head:string}>;
export function saveBundle(fileName:string,project:RevisionProject,options?:{expectedHead?:string|null}):Promise<string>;
export function loadBundle(fileName:string):Promise<{project:RevisionProject;head:string}>;
