import {
  copyFileSync,
  readFileSync,
  readdirSync,
  unlinkSync,
  existsSync,
} from "node:fs";
for (const file of readdirSync("tools/recordings")) {
  const target = "dist/" + file;
  if (
    file.endsWith(".m4a") &&
    existsSync(target) &&
    readFileSync(target).equals(readFileSync("tools/recordings/" + file))
  )
    unlinkSync(target);
}
copyFileSync("ASSET_LICENSES.md", "dist/licenses/ASSET_LICENSES.md");
