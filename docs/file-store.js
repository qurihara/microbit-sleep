// FileSystemFileHandle を IndexedDB に永続化し、単一 CSV に追記する小さなヘルパ。

const DB_NAME = "microbit-sleep";
const STORE   = "handles";
const KEY     = "csv";

function _openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror   = () => reject(req.error);
  });
}

async function _withStore(mode, fn) {
  const db = await _openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const store = tx.objectStore(STORE);
    const out = fn(store);
    tx.oncomplete = () => resolve(out instanceof IDBRequest ? out.result : out);
    tx.onerror    = () => reject(tx.error);
  });
}

async function saveHandle(handle) {
  await _withStore("readwrite", (s) => s.put(handle, KEY));
}

async function loadHandle() {
  return new Promise(async (resolve, reject) => {
    const db = await _openDB();
    const tx = db.transaction(STORE, "readonly");
    const req = tx.objectStore(STORE).get(KEY);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror   = () => reject(req.error);
  });
}

async function clearHandle() {
  await _withStore("readwrite", (s) => s.delete(KEY));
}

async function ensurePermission(handle, requestIfNeeded = false) {
  if (!handle) return "missing";
  const opts = { mode: "readwrite" };
  let p = await handle.queryPermission(opts);
  if (p === "granted") return "granted";
  if (requestIfNeeded) {
    p = await handle.requestPermission(opts);
  }
  return p; // "granted" | "prompt" | "denied"
}

async function appendLine(handle, line) {
  const file = await handle.getFile();
  const size = file.size;
  const writable = await handle.createWritable({ keepExistingData: true });
  await writable.seek(size);
  await writable.write(line);
  await writable.close();
}

window.FileStore = { saveHandle, loadHandle, clearHandle, ensurePermission, appendLine };
