export const LANGUAGE_MODEL_VERSION = 'language-tools/1';
export {textOf, tokenize} from './document.js';
export {DictionaryStore} from './dictionaries.js';
export {SpellChecker} from './spelling.js';
export {SynonymIndex} from './synonyms.js';
export {findAll, navigateMatch, planReplacement, applyReplacementPlan} from './search.js';
