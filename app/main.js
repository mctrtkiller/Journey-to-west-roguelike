"use strict";
/* The Eighty-First Trial as a program of its own: Play.html in its own window, full screen or not. Nothing of the game itself is in here.
   F11 or Alt+Enter changes between window and full screen, the options of the game do the same. */
const { app, BrowserWindow, Menu, ipcMain, screen, session, shell } = require("electron");
const fs = require("fs"), path = require("path"), url = require("url");
/* "coffee" in package.json: false hides the coffee link, for shops that do not allow links to other payments */
const COFFEE = require("./package.json").coffee !== false;
const PAGE = path.join(__dirname, "game", "Play.html"), HOME = url.pathToFileURL(PAGE).href;
const STATE = () => path.join(app.getPath("userData"), "window.json");
let win = null, state = { full: false, max: false, box: null };

app.commandLine.appendSwitch("force_high_performance_gpu");
app.commandLine.appendSwitch("autoplay-policy", "no-user-gesture-required");

/* the last place of the window, as long as a screen still shows it */
function read() {
  try { Object.assign(state, JSON.parse(fs.readFileSync(STATE(), "utf8"))); } catch (e) { /* first start */ }
  const b = state.box, a = screen.getPrimaryDisplay().workArea;
  const seen = b && screen.getAllDisplays().some(d => b.x < d.workArea.x + d.workArea.width - 80 && b.x + b.width > d.workArea.x + 80 && b.y >= d.workArea.y - 20 && b.y < d.workArea.y + d.workArea.height - 80);
  if (seen) return b;
  const w = Math.round(Math.min(a.width * .86, a.height * .86 * 16 / 9)), h = Math.round(w * 9 / 16);
  return { x: a.x + Math.round((a.width - w) / 2), y: a.y + Math.round((a.height - h) / 2), width: w, height: h };
}
function write() {
  if (!win || win.isDestroyed()) return;
  state = { full: win.isFullScreen(), max: win.isMaximized(), box: win.getNormalBounds() };
  try { fs.writeFileSync(STATE(), JSON.stringify(state)); } catch (e) { /* not worth a message */ }
}
const full = v => { if (win && win.isFullScreen() !== v) win.setFullScreen(v); };

function open() {
  const box = read();
  win = new BrowserWindow({
    ...box, minWidth: 960, minHeight: 540, show: false, backgroundColor: "#0c0f12", title: "The Eighty-First Trial", autoHideMenuBar: true, fullscreen: !!state.full,
    webPreferences: { preload: path.join(__dirname, "preload.js"), sandbox: true, contextIsolation: true, nodeIntegration: false, spellcheck: false, devTools: !app.isPackaged,
      additionalArguments: COFFEE ? ["--coffee"] : [] }
  });
  const w = win.webContents;
  win.once("ready-to-show", () => { if (state.max && !state.full) win.maximize(); win.show(); });
  for (const e of ["enter-full-screen", "leave-full-screen"]) win.on(e, () => w.send("full", win.isFullScreen()));
  win.on("close", () => { write(); session.defaultSession.flushStorageData(); });
  win.on("closed", () => { win = null; });
  w.on("before-input-event", (e, k) => {
    if (k.type === "keyDown" && !k.isAutoRepeat && (k.key === "F11" || (k.key === "Enter" && k.alt))) { e.preventDefault(); full(!win.isFullScreen()); }
  });
  /* the only way out is the coffee link, and it opens in the normal browser */
  w.setWindowOpenHandler(o => { if (COFFEE && o.url.startsWith("https://www.paypal.com/")) shell.openExternal(o.url); return { action: "deny" }; });
  w.on("will-navigate", (e, to) => { if (to !== HOME) e.preventDefault(); });
  win.loadFile(PAGE);
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    session.defaultSession.setPermissionRequestHandler((w, what, done) => done(what === "fullscreen" || what === "pointerLock"));
    ipcMain.on("isfull", e => { e.returnValue = !!win && win.isFullScreen(); });
    ipcMain.on("full", (e, v) => full(!!v));
    ipcMain.on("quit", () => { if (win) win.close(); });
    open();
  });
  app.on("window-all-closed", () => app.quit());
}
