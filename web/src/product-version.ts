import packageInfo from '../package.json';
import {productLabel} from './product-label.mjs';
/** Compiled into this client. Never fetch the latest server's label for an old
 * loaded or offline app. The package is the authoritative version/channel. */
export const productVersion=productLabel(packageInfo);
