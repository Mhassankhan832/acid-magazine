// fetch-assets.mjs — build-time binary asset fetch for Acid Magazine.
//
// The GitHub push path accepts text only (16 MiB), so the ~650 MB of binary
// assets (images, audio narrations, PDFs, fonts) are NOT committed. This
// script downloads them from the original magazine's public media library
// at build time, using the committed manifest scripts/asset-map.json, and
// verifies every file. It is idempotent: existing files that verify are
// skipped, so local dev runs are cheap.
//
// Run:  bun run fetch-assets   (or: node scripts/fetch-assets.mjs)
// Vercel build command: bun run fetch-assets && bun run build
//
// No extra dependencies — Node built-ins only.

import { readFile, writeFile, mkdir, stat } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const MAP_PATH = join(ROOT, "scripts", "asset-map.json");
const CONCURRENCY = 8;
const MAX_ATTEMPTS = 3;
const TIMEOUT_MS = 300_000;

// favicon.png is binary and cannot be committed through the text-only push
// path either, so it rides here as base64 (4 KB -> ~5.4 KB of text).
const FAVICON_B64 =
  "iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAQAAADZc7J/AAAC90lEQVRIx53VS2icVRQH8N8kaWOaaFIXpQlFi1F8odLa2PoAF9KHgViDj0KxaBXUnQa7kAqKIlEXhoKbaMWFBS1i1LZGiIF20/popbFGalBMo0GT5jEaMs20nSbXRb9MZr6ZhOJ/8fGd//mf+zjn3nMTimGlB93rOrUSSDrlG52OFpMmCpjVWm3Qr1OfQcNqrFBvvQZ9XtEhWADL7XHWO64v4lumxagjbp8/vMGgA65dYIJqb5nyZHHnw9Ja87a01Cab3RjTNUtpKwxfK+3pvOAPZQRBcNxtsSxNaMkPr/OXN3PsGr1mPKLSTkHwr5vz9I3O2ZBL7NWlJMfeJRiI/vcJgq9jK37JHy6bNdY4H9vpaUHaIuW2GjDiDVfFBlis345Zo8vuPGfCBUHQbUyP7XMz5WGrcZfDNWbcEnP2RelrzjKL1MQ0JYZsp0ST3/XGnO3ZklWAVX7wfEwzY7/N8Km3C5ZX6vNoDWO6/Wjax5YUqBqNw8m8+s/lYZtDxiX96j2ri2ahTlDLhCb/DwkZDWUqjcToh1ytzTZ3G/WJn9zgWcEex2MDBClVnMk7U016BP26oxyc0SolCM66s2ANaesY8HiWuCM6AcFBTzghCM571X5B0BkLrxHU0+XlHHKTIEiqwhZB0IEqY4JzqvMGuEtaaYlvbcwhD4HfpDAMBpFyAIs15g1wv6OmS3RZpzZLZnK+pTnifXDx4GTRrOvizy9ezJIVguAE2CgI3gdLTAkmlGeVa2Vmr9gWSVdG9BpBMCKBFwTBF5GnRxA8mrPZd+cqfyxqUpWORVXY7SajgiDjMbSZFgRDUTEfkFIHZQiec9Bhnyn3XXRchlXoiDpkiYTJaCssRb0PvObv3IQ8I2WVS0O1n+0tfFF2+Se/z82DlXp9X+RuokVai7IFw9c77aPi4XCfU07Gqj2HW31lsqCxxFBuh6Q/tWuyLOKq3ON1PTLaLb+UJF3hKV+aFExISpqWccTOgs6MYq/zHGqtUG3KkEEX5hP9B7lb/pAhP7DqAAAAAElFTkSuQmCC";

/** Magic-byte verification per file kind. Returns true when the bytes look valid. */
function verifyBytes(buf, dest) {
  if (buf.length === 0) return false;
  const lower = dest.toLowerCase();
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) {
    // JPEG: SOI marker at start, EOI marker at end (catches truncated downloads).
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[buf.length - 2] === 0xff && buf[buf.length - 1] === 0xd9;
  }
  if (lower.endsWith(".png")) {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (lower.endsWith(".mp3")) {
    // ID3 tag, or an MPEG frame sync (0xFF + top 3 bits set).
    if (buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33) return true;
    return buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0;
  }
  if (lower.endsWith(".pdf")) {
    return buf.subarray(0, 5).toString("ascii") === "%PDF-";
  }
  if (lower.endsWith(".woff")) {
    return buf.subarray(0, 4).toString("ascii") === "wOFF";
  }
  if (lower.endsWith(".woff2")) {
    return buf.subarray(0, 4).toString("ascii") === "wOF2";
  }
  if (lower.endsWith(".otf")) {
    return buf.subarray(0, 4).toString("ascii") === "OTTO" || (buf[0] === 0x00 && buf[1] === 0x01 && buf[2] === 0x00 && buf[3] === 0x00);
  }
  return buf.length > 0;
}

async function fileVerifies(absPath) {
  try {
    const buf = await readFile(absPath);
    return verifyBytes(buf, absPath);
  } catch {
    return false;
  }
}

async function download(url) {
  let lastError;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const res = await fetch(url, {
        signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: { "User-Agent": "acid-magazine-build/1.0" },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      return buf;
    } catch (err) {
      lastError = err;
      if (attempt < MAX_ATTEMPTS) await new Promise((r) => setTimeout(r, 2000 * attempt));
    }
  }
  throw lastError;
}

const map = JSON.parse(await readFile(MAP_PATH, "utf8"));

// Flatten the manifest into jobs: one download per URL, written to every dest.
const jobs = [];
const addJob = (url, dests, kind) => jobs.push({ url, dests, kind });
for (const [url, dests] of Object.entries(map.content)) addJob(url, dests, "content");
for (const [url, dest] of Object.entries(map.panel)) addJob(url, [dest], "panel");
for (const [url, dest] of Object.entries(map.fonts)) addJob(url, [dest], "font");
for (const [dest, url] of Object.entries(map.heroCrops)) addJob(url, [dest], "hero");

let downloaded = 0;
let skipped = 0;
let failed = 0;
const failures = [];
let done = 0;

async function runJob(job) {
  const absDests = job.dests.map((d) => join(ROOT, d));
  // Skip when every dest already exists and verifies.
  let allOk = true;
  for (const d of absDests) {
    if (!(await fileVerifies(d))) {
      allOk = false;
      break;
    }
  }
  if (allOk) {
    skipped++;
  } else {
    try {
      const buf = await download(job.url);
      if (!verifyBytes(buf, absDests[0])) {
        throw new Error(`verification failed for ${job.url} (${buf.length} bytes)`);
      }
      for (const d of absDests) {
        await mkdir(dirname(d), { recursive: true });
        await writeFile(d, buf);
      }
      downloaded++;
    } catch (err) {
      failed++;
      failures.push(`${job.kind} ${job.url} -> ${job.dests.join(", ")}: ${err.message}`);
    }
  }
  done++;
  if (done % 200 === 0) {
    console.log(`  ... ${done}/${jobs.length} (downloaded ${downloaded}, skipped ${skipped}, failed ${failed})`);
  }
}

// Simple worker pool.
let next = 0;
await Promise.all(
  Array.from({ length: CONCURRENCY }, async () => {
    while (next < jobs.length) {
      const job = jobs[next++];
      await runJob(job);
    }
  }),
);

// favicon.png (embedded base64 — binary, cannot ride the text-only push).
const faviconPath = join(ROOT, "public", "favicon.png");
if (!(await fileVerifies(faviconPath))) {
  await writeFile(faviconPath, Buffer.from(FAVICON_B64, "base64"));
  console.log("wrote public/favicon.png from embedded base64");
}

console.log(
  `fetch-assets: ${jobs.length} jobs — downloaded ${downloaded}, skipped (already valid) ${skipped}, failed ${failed}`,
);
if (failed > 0) {
  for (const f of failures) console.error("FAILED:", f);
  process.exit(1);
}
console.log("fetch-assets: all binary assets present and verified.");
