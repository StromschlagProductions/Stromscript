// Read-only /Stromscript/ package server. Test-only version switch is loopback-only.
import {createServer} from 'node:http';
import {readFile, stat} from 'node:fs/promises';
import {resolve, sep, extname} from 'node:path';
const candidate = resolve(process.env.STROM_WEB_ROOT || 'web/dist');
const previous = process.env.STROM_UPDATE_FROM ? resolve(process.env.STROM_UPDATE_FROM) : undefined;
let root = candidate;
const host = previous ? '127.0.0.1' : process.env.HOST || '127.0.0.1';
const types = {'.mjs':'text/javascript; charset=utf-8','.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css', '.json':'application/json', '.ttf':'font/ttf','.woff2':'font/woff2','.png':'image/png','.ico':'image/x-icon','.webmanifest':'application/manifest+json'};
const server = createServer(async (req,res) => {
  try {
    const path = new URL(req.url, 'http://localhost').pathname;
    if (previous && req.method === 'POST' && ['/__test__/previous','/__test__/candidate'].includes(path)) {
      root = path.endsWith('previous') ? previous : candidate; res.writeHead(204).end(); return;
    }
    if (previous && req.method === 'GET' && path === '/__test__/observer') {res.writeHead(200,{'Content-Type':'text/html'}).end('<!doctype html><title>Update lifecycle observer</title>');return;}
    if (!['GET','HEAD'].includes(req.method)) {res.writeHead(405).end();return;}
    if (path === '/') {res.writeHead(302,{Location:'/Stromscript/'}).end();return;}
    if (!path.startsWith('/Stromscript/')) {res.writeHead(404).end();return;}
    const relative = decodeURIComponent(path.slice('/Stromscript/'.length)) || 'index.html';
    const file = resolve(root,relative);
    if (!file.startsWith(root+sep) || !(await stat(file)).isFile()) throw Error();
    const body = await readFile(file);
    res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch {res.writeHead(404).end();}
});
server.listen(Number(process.env.PORT || 4187), host, () => console.log('STROMSCRIPT package server ready'));
