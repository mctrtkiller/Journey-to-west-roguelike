"use strict";
/* npm install, then npm run build: puts the game and this folder together -> out/The Eighty-First Trial-win32-x64/
   Other systems: node build.js linux x64, node build.js darwin arm64 (on a Mac). ELECTRON_ZIP: a folder with a downloaded Electron zip, if the build should not load it. */
const fs = require("fs"), path = require("path");
const here = __dirname, root = path.join(here, ".."), tmp = path.join(here, "out", "src"), pk = require("./package.json");
const [platform = "win32", arch = "x64"] = process.argv.slice(2);
/* company networks: load Electron through the proxy that is set on this computer */
if (process.env.HTTPS_PROXY || process.env.https_proxy) process.env.ELECTRON_GET_USE_PROXY = "1";
(async () => {
  const { packager } = await import("@electron/packager");
  fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(path.join(tmp, "game"), { recursive: true });
  for (const f of ["main.js", "preload.js"]) fs.copyFileSync(path.join(here, f), path.join(tmp, f));
  const { name, productName, version, description, author, main, coffee } = pk;
  fs.writeFileSync(path.join(tmp, "package.json"), JSON.stringify({ name, productName, version, description, author, main, coffee }, null, 1));
  for (const f of ["Play.html", "css", "js", "lib"]) fs.cpSync(path.join(root, f), path.join(tmp, "game", f), { recursive: true });
  const [out] = await packager({
    dir: tmp, out: path.join(here, "out"), overwrite: true, platform, arch, electronVersion: pk.electron, asar: true, prune: false, icon: path.join(here, "icon"),
    electronZipDir: process.env.ELECTRON_ZIP || undefined,
    win32metadata: { CompanyName: author, FileDescription: productName, ProductName: productName, InternalName: productName, OriginalFilename: productName + ".exe" }
  });
  /* the program speaks four languages, the other language packs only take space */
  const loc = path.join(out, "locales");
  if (fs.existsSync(loc)) for (const f of fs.readdirSync(loc)) if (!/^(en-US|de|ja|zh-TW)\.pak$/.test(f)) fs.rmSync(path.join(loc, f));
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log("ready: " + out);
})().catch(e => { console.error(e); process.exit(1); });
