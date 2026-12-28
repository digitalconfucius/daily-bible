// Static development server. Serve only the working tree over loopback.
import {createServer} from 'node:http';
import {realpath, readFile} from 'node:fs/promises';
import {extname, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
const root = await realpath(fileURLToPath(new URL('../',import.meta.url)));
const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.md':'text/plain',
  '.json':'application/json','.woff2':'font/woff2','.ttf':'font/ttf','.png':'image/png',
  '.webp':'image/webp','.jpg':'image/jpeg','.gif':'image/gif','.svg':'image/svg+xml','.txt':'text/plain'};
const port = Number(process.argv[2] || 8000);
createServer(async (req,res) => {
  try {
    const path = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    const target = await realpath(resolve(root,'.'+path+(path.endsWith('/')?'index.html':'')));
    const type = types[extname(target)];
    if (!type || !target.startsWith(root+sep) || target.slice(root.length).split(sep).some(s=>s.startsWith('.'))) {
      return res.writeHead(404).end();
    }
    const content = await readFile(target);
    res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'}).end(content);
  } catch { res.writeHead(404).end(); }
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/books/desert-fathers.html'));
