// Minimal mock harness for IINA global so src/*.js can be executed under node
// Usage: node --experimental-network-inspection tools/mock-iina.mjs

globalThis.iina = {};

const keychain = new Map();

globalThis.iina.console = console;

globalThis.iina.core = {
  getVersion() {
    return { build: "140" };
  },
  status: { title: "Test Video" },
  osd(msg) {
    console.log(`[iina.osd] ${msg}`);
  },
  subtitle: {
    loadTrack(path) {
      console.log(`[iina.subtitle] loadTrack ${path}`);
    },
    registerProvider(name, provider) {
      console.log(`[iina.subtitle] registerProvider ${name}`);
      // store or call provider methods later if needed
      this._provider = provider;
    },
    CUSTOM_IMPLEMENTATION: Symbol("CUSTOM_IMPLEMENTATION"),
  },
};

// Mirror some commonly-used properties at top-level like the real IINA runtime
globalThis.iina.subtitle = globalThis.iina.core.subtitle;

globalThis.iina.standaloneWindow = {
  loadFile(p) {
    console.log(`[iina.standaloneWindow] loadFile ${p}`);
  },
  open() {
    console.log(`[iina.standaloneWindow] open`);
  },
};

const sidebarHandlers = new Map();
globalThis.iina.sidebar = {
  loadFile(p) {
    console.log(`[iina.sidebar] loadFile ${p}`);
  },
  show() {
    console.log(`[iina.sidebar] show`);
  },
  onMessage(name, cb) {
    if (!cb) return sidebarHandlers.delete(name);
    sidebarHandlers.set(name, cb);
  },
  postMessage(name, payload) {
    console.log(`[iina.sidebar] postMessage ${name}`, payload);
    const cb = sidebarHandlers.get(name);
    if (cb) {
      // call async to mimic real behavior
      setTimeout(() => cb(payload), 0);
    }
  },
};

globalThis.iina.menu = {
  item(label, cb, opts) {
    return { label, cb, opts };
  },
  addItem(item) {
    console.log(`[iina.menu] addItem ${item.label}`);
  },
};

globalThis.iina.event = {
  on(name, cb) {
    console.log(`[iina.event] on ${name}`);
    // simulate window-loaded after next tick
    if (name === "iina.window-loaded") {
      setTimeout(cb, 0);
    }
  },
};

globalThis.iina.http = {
  async download(link, dest) {
    console.log(`[iina.http] download ${link} -> ${dest}`);
    // mimic a small delay
    await new Promise((r) => setTimeout(r, 10));
    return true;
  },
};

globalThis.iina.utils = {
  keychainWrite(service, username, token) {
    keychain.set(`${service}:${username}`, token);
    return true;
  },
  keychainRead(service, username) {
    return keychain.get(`${service}:${username}`) ?? null;
  },
  resolvePath(p) {
    return p;
  },
  open(link) {
    console.log(`[iina.utils] open ${link}`);
  },
};

const prefs = new Map([["save_login", "keychain"]]);
globalThis.iina.preferences = {
  get(k) {
    return prefs.get(k);
  },
  set(k, v) {
    prefs.set(k, v);
  },
  sync() {
    // noop
  },
};

// convenience: provide postMessage used by opensub.js
globalThis.iina.postMessage = (type, payload) => {
  console.log(`[iina.postMessage] ${type}`, payload);
};

// Start the plugin
console.log("[mock-iina] starting plugin with mocked iina global");
import("../src/index.js").then(() => {
  console.log("[mock-iina] plugin loaded");
}).catch((err) => {
  console.error("[mock-iina] plugin failed to load:", err);
  process.exitCode = 1;
});
