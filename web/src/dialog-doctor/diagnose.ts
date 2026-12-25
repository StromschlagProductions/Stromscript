import { examine, read, type DoctorBlock } from "./analyze";
import { voices } from "./voice";
/** Everything the Dialogdoktor shows, from one reading of the script. */
export const diagnose = (blocks: readonly DoctorBlock[], options: { seconds?: number; extensions?: readonly string[] } = {}) => ({ ...examine(blocks, options), voices: voices(read(blocks, options.extensions)) });
