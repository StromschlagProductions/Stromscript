import packageInfo from '../package.json';
/** Compiled into this client. Never fetch the latest server's label for an old
 * loaded or offline app. The package is the authoritative version/channel. */
export const productVersion=`${packageInfo.version} ${packageInfo.stromscript.channel}`;
