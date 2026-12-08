/*
  Builds src/assets/galleryIndex.json: for every folder in public/assets/hackathon_galleries,
  the photos named <folder>-<number>.<jpg|jpeg|png|webp|gif|avif>, sorted by number.
  Any other file in the folder (e.g. "_panic21-9.jpg" or "panic21-9-hidden.jpg") is left out.

  Runs automatically before `npm start` and `npm run build` (prestart / prebuild).
*/
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const galleriesDir = path.join(root, "public", "assets", "hackathon_galleries");
const outFile = path.join(root, "src", "assets", "galleryIndex.json");

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const index = {};
for (const entry of fs.readdirSync(galleriesDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const folder = entry.name;
    const pattern = new RegExp(`^${escape(folder)}-(\\d+)\\.(jpe?g|png|webp|gif|avif)$`, "i");
    index[folder] = fs
        .readdirSync(path.join(galleriesDir, folder))
        .map((file) => ({ file, match: file.match(pattern) }))
        .filter(({ match }) => match)
        .sort((a, b) => Number(a.match[1]) - Number(b.match[1]))
        .map(({ file }) => file);
}

const json = JSON.stringify(index, null, 2) + "\n";
const previous = fs.existsSync(outFile) ? fs.readFileSync(outFile, "utf8") : null;
// only write when something changed, so the dev server doesn't reload for nothing
if (json !== previous) fs.writeFileSync(outFile, json);

const photos = Object.values(index).reduce((sum, files) => sum + files.length, 0);
console.log(`galleries: ${photos} photos in ${Object.keys(index).length} folders`);
