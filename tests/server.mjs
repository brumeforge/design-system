// Serves the repository under the strict policy that Brume promises to support.
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const POLICY = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "media-src 'self'",
  "connect-src 'self'",
  "base-uri 'none'",
].join("; ");
const TYPES = {
  ".css": "text/css",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".mp3": "audio/mpeg",
  ".vtt": "text/vtt",
  ".webm": "video/webm",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};

createServer(async (request, response) => {
  const path = normalize(new URL(request.url, "http://localhost").pathname);
  try {
    const body = await readFile(join(ROOT, path));
    const headers = {
      "Accept-Ranges": "bytes",
      "Content-Security-Policy": POLICY,
      "Content-Type": TYPES[extname(path)] ?? "application/octet-stream",
    };
    // Browsers move inside a sound or a video by asking for a part of it.
    const [, from, to] = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range) ?? [];
    if (from === undefined) return response.writeHead(200, headers).end(body);
    const part = body.subarray(Number(from), to ? Number(to) + 1 : undefined);
    headers["Content-Range"] = `bytes ${from}-${Number(from) + part.length - 1}/${body.length}`;
    response.writeHead(206, headers).end(part);
  } catch {
    response.writeHead(404).end();
  }
}).listen(process.env.PORT ?? 8930, "127.0.0.1");
