/** Copy the pinned, license-preserving offline font resources into Python package data. */
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const inter = path.join(root, "node_modules", "@fontsource-variable", "inter");
const web = path.join(root, "src", "factorytwin", "web");
fs.copyFileSync(
  path.join(inter, "files", "inter-latin-wght-normal.woff2"),
  path.join(web, "inter-latin.woff2"),
);
fs.copyFileSync(
  path.join(inter, "files", "inter-latin-ext-wght-normal.woff2"),
  path.join(web, "inter-latin-ext.woff2"),
);
fs.copyFileSync(
  path.join(inter, "LICENSE"),
  path.join(root, "docs", "INTER-LICENSE.txt"),
);
fs.copyFileSync(
  path.join(root, "node_modules", "three", "LICENSE"),
  path.join(root, "docs", "THREE-LICENSE.txt"),
);
