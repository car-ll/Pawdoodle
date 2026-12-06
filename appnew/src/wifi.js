// WiFi transport. Same exports as bluetooth.js:
// connect, disconnect, send, onMessage, onDisconnect
const POLL_MS = 2000;
const TIMEOUT_MS = 3000;
const MAX_FAILS = 3;

let baseUrl = null;
let timer = null;
let fails = 0;
const messageListeners = new Set();
const disconnectListeners = new Set();

async function request(path) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(baseUrl + path, { signal: ctrl.signal });
    if (!res.ok) throw new Error("HTTP " + res.status);
    return await res.json();
  } finally {
    clearTimeout(t);
  }
}

function emit(data) {
  messageListeners.forEach((fn) => fn(data));
}

// url example: "http://192.168.1.50" or "http://interactive-dog-mat.local"
export async function connect(url) {
  if (!url) throw new Error("Pico address is required");
  baseUrl = url.replace(/\/$/, "");
  fails = 0;
  try {
    emit(await request("/status"));
  } catch (error) {
    baseUrl = null;
    throw error;
  }
  timer = setInterval(async () => {
    try {
      emit(await request("/status"));
      fails = 0;
    } catch {
      if (++fails >= MAX_FAILS) disconnect();
    }
  }, POLL_MS);
  return true;
}

export function disconnect() {
  if (!baseUrl) return;
  clearInterval(timer);
  timer = null;
  baseUrl = null;
  disconnectListeners.forEach((fn) => fn());
}

// Examples: send("treat"), send("toggle:2:1"), send("light:1")
export async function send(command) {
  if (!baseUrl) throw new Error("Not Connected");
  const data = await request("/cmd?c=" + encodeURIComponent(command));
  emit(data);
  return data;
}

export function onMessage(fn) {
  messageListeners.add(fn);
  return () => messageListeners.delete(fn);
}

export function onDisconnect(fn) {
  disconnectListeners.add(fn);
  return () => disconnectListeners.delete(fn);
}