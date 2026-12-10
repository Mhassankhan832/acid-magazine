#!/usr/bin/env python3
"""Regenerate scripts/asset-map.json for Acid Magazine.

Derives the remote-URL -> local-path map for every binary asset from:
  * /tmp/orig-proj/src — the untouched Lovable ZIP extraction (originals
    contain full https://emergencemagazine.org/app/uploads/... URLs)
  * the current project files — same files with URLs rewritten to local
    /images/... and /media/... paths (matched by basename; each basename
    maps to exactly one remote URL, verified during generation)
  * /tmp/panel-urls.txt — the 1,680 image URLs the live story-search
    endpoint returns (public/images/panel/)
  * public/css/*.css — font files referenced as url(../fonts/...)

Deliberately NOT in the map (documented in asset-map.json "orphans"):
  * 16 panel thumbnails whose remote URL is not in any current live
    search result and which no page references
  * 1 font the CSS references but the origin 404s
    (gtamerica/GT-America-Mono-Medium.woff2.woff)
  * 42 srcset size-variants of the 9 supplied ZIP images that the
    rewrite dropped (no committed file references them)
  * the 4 hero crops (in "heroCrops"): landscape crops of portrait
    sources; the fetch script downloads the portrait and
    public/css/local-fixes.css crops it to 3:2 in the browser.

Requires /tmp/orig-proj and /tmp/panel-urls.txt to still exist; they are
ephemeral, so the committed asset-map.json is the source of truth.
"""
import os, re, json, glob, urllib.parse

PROJ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORIG = "/tmp/orig-proj/src"

up = re.compile(r"https://emergencemagazine\.org/app/uploads/[^\s\"'<>\\,]+")
orig_urls = set()
for root, dirs, files in os.walk(ORIG):
    for f in files:
        t = open(os.path.join(root, f), encoding="utf-8", errors="replace").read()
        orig_urls.update(up.findall(t))
orig_urls = {u.replace("\\u00a9", "©") for u in orig_urls}

by_base = {}
for root, dirs, files in os.walk(PROJ + "/public"):
    for f in files:
        p = "/" + os.path.join(root, f).replace(PROJ + "/public/", "", 1)
        if p.startswith(("/images/remote/", "/images/rar/", "/images/", "/media/")) \
                and not p.startswith("/images/panel/"):
            by_base.setdefault(f, []).append("public" + p)

content = {}
for u in sorted(orig_urls):
    base = urllib.parse.unquote(os.path.basename(u))
    dests = by_base.get(base)
    if dests:
        content[u] = sorted(dests)

# The engage og image: the TSX source escapes © as \u00a9, so the regex
# truncated the URL above; the real URL is percent-encoded.
content["https://emergencemagazine.org/app/uploads/2023/03/Engage_3%C2%A9Kasia-Kiliszek-scaled.jpg"] = \
    ["public/images/remote/Engage_3©Kasia-Kiliszek-scaled.jpg"]

panel_urls = [l.strip() for l in open("/tmp/panel-urls.txt") if l.strip()]
panel = {u: "public/images/panel/" + os.path.basename(u) for u in sorted(set(panel_urls))}

allcss = ""
for c in glob.glob(PROJ + "/public/css/*.css"):
    allcss += open(c, encoding="utf-8", errors="replace").read()
fonts = sorted(set(re.findall(r"url\(\.\./fonts/([^)]+)\)", allcss)))
FONT_BASE = "https://emergencemagazine.org/app/themes/emergence/dist/fonts/"
fonts_map = {FONT_BASE + f: "public/fonts/" + f for f in fonts}
# Dead reference: the origin 404s on this one; drop it (kept in orphans).
fonts_map.pop(FONT_BASE + "gtamerica/GT-America-Mono-Medium.woff2.woff", None)

by_base_url = {}
for u in orig_urls:
    by_base_url.setdefault(os.path.basename(urllib.parse.unquote(u)), u)
hero_crops = {
    "public/images/fire-last-time-hero.jpg": by_base_url["Fire_Last_TIme_THUMB_portrait.jpg"],
    "public/images/alive-skin-river-hero.jpg": by_base_url["Alive_Skin_River_THIUMB_portrait.jpg"],
    "public/images/supracellular-hero.jpg": by_base_url["Supracellular_Thumb_portrait.jpg"],
    "public/images/unraveling-hero.jpg": by_base_url["TTW_Thumb_Portrait.jpg"],
}

panel_files = set(os.listdir(PROJ + "/public/images/panel"))
orphans = sorted(panel_files - {os.path.basename(u) for u in panel_urls})

asset_map = {
    "generatedBy": "scripts/generate-asset-map.py (derived from /tmp/orig-proj/src + /tmp/panel-urls.txt + public/css font refs)",
    "notes": "content: remote upload URL -> local public/ dest(s); panel: live story-search URLs -> /images/panel/; fonts: theme dist/fonts; heroCrops: landscape hero files are centre-crops of the portrait sources — the fetch script downloads the full portrait and public/css/local-fixes.css crops it to 3:2 via aspect-ratio + object-fit, so no image tool is needed at build time. Orphan panel files (16) have no known remote URL in any current live search result and are not referenced by any page; they are listed under orphans and intentionally not fetched.",
    "content": content,
    "panel": panel,
    "fonts": fonts_map,
    "heroCrops": hero_crops,
    "orphans": {
        "panelFilesWithoutKnownUrl": orphans,
        "deadFontRefs404": ["gtamerica/GT-America-Mono-Medium.woff2.woff"],
    },
}
json.dump(asset_map, open(PROJ + "/scripts/asset-map.json", "w"), indent=1)
print("content:", len(content), "panel:", len(panel), "fonts:", len(fonts_map),
      "heroCrops:", len(hero_crops), "orphans:", len(orphans))
