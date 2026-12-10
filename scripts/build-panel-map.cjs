// Build src/lib/local-images.json: every image URL the live story-search
// returns -> its vendored local copy under /images/panel/.
// Run after the panel thumbnails are downloaded (see panel-urls.txt).
const fs = require("fs");
const path = require("path");

const urls = fs.readFileSync("/tmp/panel-urls.txt", "utf8").split("\n").filter(Boolean);
const panelDir = "/home/hatch/workspace/Websites/magma-lovable-v2/public/images/panel";
const map = {};
const missing = [];
for (const url of urls) {
  const base = url.split("/").pop();
  if (fs.existsSync(path.join(panelDir, base))) {
    map[url] = "/images/panel/" + base;
  } else {
    missing.push(url);
  }
}
fs.writeFileSync(
  "/home/hatch/workspace/Websites/magma-lovable-v2/src/lib/local-images.json",
  JSON.stringify(map, null, 0),
);
console.log("map entries:", Object.keys(map).length, "| missing files:", missing.length);
if (missing.length) {
  fs.writeFileSync("/tmp/panel-still-missing.txt", missing.join("\n"));
  console.log("missing list in /tmp/panel-still-missing.txt");
}
