"use strict";
/* the few things the game may ask the program for: window.NBApp */
const { contextBridge, ipcRenderer } = require("electron");
let now = ipcRenderer.sendSync("isfull");
ipcRenderer.on("full", (e, v) => { now = v; document.dispatchEvent(new Event("fullscreenchange")); });
contextBridge.exposeInMainWorld("NBApp", {
  coffee: process.argv.includes("--coffee"),
  full: v => { if (v !== undefined && !!v !== now) { now = !!v; ipcRenderer.send("full", now); } return now; },
  quit: () => ipcRenderer.send("quit")
});
