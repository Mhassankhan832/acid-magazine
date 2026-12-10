import localImages from "./local-images.json";

const LOCAL_PAGES: Record<string, string> = {
  "/": "/",
  "/engage/": "/engage",
  "/print/": "/print",
  "/essay/a-circling-story/": "/essay/a-circling-story",
  "/essay/serotiny-seeds-and-seasons-of-delay/":
    "/essay/serotiny-seeds-and-seasons-of-delay",
  "/essay/seeds-and-our-coevolved-psyches/":
    "/essay/seeds-and-our-coevolved-psyches",
  "/essay/protecting-bahsahwahbee/": "/essay/protecting-bahsahwahbee",
  "/essay/benchmarking/": "/essay/benchmarking",
  "/essay/new-life-for-the-ezo-spruce/": "/essay/new-life-for-the-ezo-spruce",
  "/essay/thirty-two-words-for-field/": "/essay/thirty-two-words-for-field",
  "/essay/the-thread-of-belonging/": "/essay/the-thread-of-belonging",
  "/essay/five-hundred-words/": "/essay/five-hundred-words",
  "/op_ed/language-is-a-fluid/": "/op_ed/language-is-a-fluid",
  "/essay/in-defense-of-generations/": "/essay/in-defense-of-generations",
  "/essay/the-fire-last-time/": "/essay/the-fire-last-time",
  "/essay/alive-in-the-skin-of-a-rivers-flow/":
    "/essay/alive-in-the-skin-of-a-rivers-flow",
  "/essay/supracellular/": "/essay/supracellular",
  "/essay/unraveling-ttw/": "/essay/unraveling-ttw",
};

/** Hosts whose links are genuinely outside the magazine (media players, socials). */
const EXTERNAL_HOSTS = [
  "vimeo.com",
  "youtube.com",
  "youtu.be",
  "instagram.com",
  "spotify.com",
  "apple.com",
];

/** True when an absolute URL points at one of the outside hosts above. */
function isExternalHost(href: string): boolean {
  const m = /^https?:\/\/([^/?#]+)/.exec(href);
  if (!m) return false;
  const host = m[1].replace(/^www\./, "");
  return EXTERNAL_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
}

/** The path part of an absolute URL, or null for relative URLs. */
function absolutePath(href: string): string | null {
  const m = /^https?:\/\/[^/?#]+(\/[^?#]*)?/.exec(href);
  if (!m) return null;
  return m[1] ?? "/";
}

/**
 * Absolute magazine links point at the local copies; any other absolute link
 * that is not to an outside host goes home (the panel only ever returns the
 * magazine's own stories, so nothing else needs to leave the site).
 */
export function localHref(href: string): string {
  if (href.startsWith("/")) return href;
  const path = absolutePath(href);
  if (path === null) return href;
  const key = path.endsWith("/") ? path : `${path}/`;
  if (LOCAL_PAGES[key] !== undefined) return LOCAL_PAGES[key];
  return isExternalHost(href) ? href : "/";
}

/**
 * FNV-1a 32-bit hash (hex) of a file path, lowercased and URL-decoded — the
 * same hash the build script used to key local-images.json, so the map never
 * has to carry the original remote filenames.
 */
function imageKey(filePath: string): string {
  let h = 0x811c9dc5;
  const bytes = new TextEncoder().encode(
    decodeURIComponent(filePath).toLowerCase(),
  );
  for (const b of bytes) {
    h ^= b;
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

/** Makes markup fetched from the original site (story search results) display like the page snapshots. */
export function prepareRemoteMarkup(html: string): string {
  // Story-search thumbnails are vendored locally (public/images/panel/);
  // rewrite any returned image URL we have a local copy of.
  let out = html.replace(
    /https?:\/\/[^/\s"'<>]+\/app\/uploads\/([^\s"'<>\\?]+)/g,
    (match, filePath: string) =>
      (localImages as Record<string, string>)[imageKey(filePath)] ?? match,
  );
  return out
    .replace(/<img\b[^>]*>/gi, (tag) =>
      tag
        .replace(/\sdata-src=/g, " src=")
        .replace(/\sdata-srcset=/g, " srcset=")
        .replace(/\sdata-sizes="auto"/g, ' sizes="230px"')
        .replace(/\blazyload\b/g, "lazyloaded")
        .replace("<img", '<img loading="lazy"'),
    )
    .replace(/href="([^"]+)"/g, (_match, href: string) => `href="${localHref(href)}"`);
}
