export {RevisionError,canonical,fingerprint,textOf,structure,selectBlockIds} from './common.js';
export {createState,validateState,addAlternative,renameAlternative,switchAlternative,deleteAlternative,updateDocument,setDisabled,productionProjection,statistics} from './state.js';
export {AnnotationBook,createAnchor,resolveAnchor} from './annotations.js';
export {ObjectStore,storeState,readState} from './objects.js';
export {compareStates} from './compare.js';
export {planRestore,applyRestorePlan} from './restore.js';
export {RevisionProject} from './project.js';
export {mapPdfAnnotationRecords} from './pdf-annotations.js';
