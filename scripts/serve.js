// Shows the built page on this computer, and on phones using the same Wi-Fi.
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
const port = Number(process.env.PORT) || 4173;
http.createServer((req, res) => {
  if (new URL(req.url, 'http://x').pathname !== '/') { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
  res.end(fs.readFileSync(new URL('../dist/index.html', import.meta.url)));
}).listen(port, () => {
  console.log(`\nOn this computer: http://localhost:${port}`);
  for (const list of Object.values(os.networkInterfaces())) for (const n of list ?? [])
    if (n.family === 'IPv4' && !n.internal) console.log(`On your phone:    http://${n.address}:${port}  (same Wi-Fi)`);
  console.log('Practice call:    add #call to the end\n\nPress Ctrl+C to stop.');
});
