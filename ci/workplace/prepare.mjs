// Build-time test configuration only. Never reads a secret or changes Google settings.
import {readFileSync, writeFileSync} from 'node:fs';
const file = process.argv[2];
if (!file) throw Error('Output path required');
const config = JSON.parse(readFileSync(new URL('../../shared/drive-v1.json', import.meta.url)));
config.webClientId = '000000000000-workplace-qa.apps.googleusercontent.com';
config.desktopClientId = '';
config.pickerApiKey = 'AIzaSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS';
writeFileSync(file, JSON.stringify(config, null, 2) + '\n', {mode:0o600});
