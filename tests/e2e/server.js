// Local stand-in for Vercel: static files with cleanUrls + /api/enquiry + a mock Apps Script.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const ROOT = process.argv[2];
process.env.APPS_SCRIPT_URL = 'http://127.0.0.1:4011/exec';
process.env.APPS_SCRIPT_SECRET = 'local-secret';
const handler = require(path.join(ROOT, 'api/enquiry.js'));
const received = [];
http.createServer((req, res) => {
  let b = ''; req.on('data', (c) => (b += c)); req.on('end', () => {
    if (req.url === '/received') { res.end(JSON.stringify(received)); return; }
    const body = JSON.parse(b); received.push(body);
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(body.secret === 'local-secret' ? { ok: true, leadId: body.lead.leadId } : { ok: false }));
  });
}).listen(4011);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.xml': 'application/xml', '.txt': 'text/plain' };
http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/api/enquiry') { 
    const vres = { setHeader: (k, v) => res.setHeader(k, v), status: (c) => { res.statusCode = c; return vres; }, json: (o) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(o)); } };
    req.headers['x-forwarded-for'] = '10.0.0.' + Math.floor(Math.random()*250);
    return handler(req, vres);
  }
  let p = path.join(ROOT, url.pathname);
  if (!path.extname(p)) p += '.html';
  fs.readFile(p, (e, d) => { if (e) { res.statusCode = 404; res.end('404'); return; } res.setHeader('Content-Type', types[path.extname(p)] || 'application/octet-stream'); res.end(d); });
}).listen(4010, () => console.log('ready'));
