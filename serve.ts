// Loopback-only static preview with no build, dependencies or source mutations.
import { createServer as httpServer } from 'node:http';
import { createReadStream as streamFile, statSync as inspectFile } from 'node:fs';
import { resolve as absolutePath, extname as extension, sep as separator } from 'node:path';
import { fileURLToPath as localPath } from 'node:url';

const gameDirectory = localPath(new URL('./game/', import.meta.url));
const optionPosition = process.argv.indexOf('--port');
const optionValue = optionPosition < 0 ? 8080 : Number(process.argv[optionPosition + 1]);
const listeningPort = Number.isInteger(optionValue) && optionValue > 0 && optionValue < 65536 ? optionValue : 8080;
const mediaTypes: Record<string, string> = {
  '.html': 'text/html; charset=UTF-8', '.css': 'text/css; charset=UTF-8',
  '.js': 'text/javascript; charset=UTF-8', '.mjs': 'text/javascript; charset=UTF-8',
  '.json': 'application/json; charset=UTF-8', '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.ico': 'image/x-icon'
};
const boundary = absolutePath(gameDirectory) + separator;
httpServer((incoming, outgoing) => {
  let relativeName: string;
  try {
    const address = new URL(incoming.url || '/', 'http://localhost');
    relativeName = decodeURIComponent(address.pathname).replace(/^\/+/, '');
  } catch { outgoing.writeHead(400).end('Malformed path'); return; }
  if (!relativeName || relativeName.endsWith('/')) relativeName += 'index.html';
  const requestedFile = absolutePath(gameDirectory, relativeName);
  if (!requestedFile.startsWith(boundary)) { outgoing.writeHead(403).end('Outside game directory'); return; }
  let fileSize: number;
  try {
    const metadata = inspectFile(requestedFile);
    if (!metadata.isFile()) throw new Error('Not a regular file');
    fileSize = metadata.size;
  } catch { outgoing.writeHead(404).end('No such game asset'); return; }
  outgoing.writeHead(200, {
    'Content-Type': mediaTypes[extension(requestedFile)] || 'application/octet-stream',
    'Content-Length': fileSize, 'Cache-Control': 'no-store'
  });
  const contents = streamFile(requestedFile);
  contents.on('error', () => outgoing.destroy()); contents.pipe(outgoing);
}).listen(listeningPort, '127.0.0.1', () => console.log(`REEFHAUL preview: http://127.0.0.1:${listeningPort}`));
