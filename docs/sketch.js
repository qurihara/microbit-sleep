// microbit-sleep / PC side (p5.js sketch)

const CSV_HEADER = "timestamp,label,x,y,z\n";
const LOG_LIMIT  = 20;

const state = {
  ble: null,
  fileHandle: null,
  bleStatus: "未接続",
  fileStatus: "未設定",
  lastReceived: null,
  latestLabel: "—",
  logLines: [],
};

function $(id) { return document.getElementById(id); }
function setText(id, text) { const el = $(id); if (el) el.textContent = text; }
function setHidden(id, hidden) {
  const el = $(id); if (!el) return;
  el.classList.toggle("hidden", hidden);
}

function appendLog(line) {
  state.logLines.push(line);
  if (state.logLines.length > LOG_LIMIT) state.logLines.shift();
  $("log").textContent = state.logLines.join("\n");
}

function checkBrowserSupport() {
  const ok = "bluetooth" in navigator && "showSaveFilePicker" in window;
  setHidden("browser-warning", ok);
  return ok;
}

async function onReceiveLine(line) {
  const ts = new Date().toISOString();
  const csvRow = ts + "," + line + "\n";
  const parts = line.split(",");
  state.latestLabel = parts[0] || "—";
  state.lastReceived = ts;
  setText("last-received", ts);
  appendLog(csvRow.trimEnd());

  if (!state.fileHandle) return;
  try {
    await FileStore.appendLine(state.fileHandle, csvRow);
  } catch (e) {
    console.warn("appendLine failed:", e);
    setText("file-status", "書き込みエラー: " + e.message);
  }
}

async function onConnect() {
  try {
    state.ble = new MicrobitBLE();
    state.ble.onState((s) => {
      const map = { requesting: "デバイス選択中…", connecting: "接続中…", connected: "接続済み", disconnected: "切断" };
      state.bleStatus = map[s] || s;
      setText("ble-status", state.bleStatus);
      const connected = s === "connected";
      $("btn-connect").disabled = connected;
      $("btn-disconnect").disabled = !connected;
    });
    state.ble.onLine(onReceiveLine);
    await state.ble.connect();
  } catch (e) {
    console.warn(e);
    state.bleStatus = "エラー: " + e.message;
    setText("ble-status", state.bleStatus);
  }
}

async function onDisconnect() {
  if (state.ble) await state.ble.disconnect();
}

async function onChooseFile() {
  try {
    const handle = await window.showSaveFilePicker({
      suggestedName: "sleep_log.csv",
      types: [{ description: "CSV", accept: { "text/csv": [".csv"] } }],
    });
    const file = await handle.getFile();
    if (file.size === 0) {
      const w = await handle.createWritable({ keepExistingData: true });
      await w.write(CSV_HEADER);
      await w.close();
    }
    state.fileHandle = handle;
    await FileStore.saveHandle(handle);
    setText("file-status", handle.name + "（接続済み）");
    setHidden("btn-regrant", true);
  } catch (e) {
    if (e.name !== "AbortError") {
      console.warn(e);
      setText("file-status", "選択エラー: " + e.message);
    }
  }
}

async function onRegrant() {
  if (!state.fileHandle) return;
  const p = await FileStore.ensurePermission(state.fileHandle, true);
  if (p === "granted") {
    setText("file-status", state.fileHandle.name + "（接続済み）");
    setHidden("btn-regrant", true);
  } else {
    setText("file-status", "認可されませんでした（" + p + "）");
  }
}

async function restoreFileHandle() {
  const handle = await FileStore.loadHandle();
  if (!handle) return;
  state.fileHandle = handle;
  const p = await FileStore.ensurePermission(handle, false);
  if (p === "granted") {
    setText("file-status", handle.name + "（接続済み）");
  } else {
    setText("file-status", handle.name + "（再認可が必要）");
    setHidden("btn-regrant", false);
  }
}

function setup() {
  const c = createCanvas(640, 240);
  c.parent("canvas-container");
  textFont("system-ui, -apple-system, sans-serif");

  checkBrowserSupport();

  $("btn-connect").addEventListener("click", onConnect);
  $("btn-disconnect").addEventListener("click", onDisconnect);
  $("btn-choose-file").addEventListener("click", onChooseFile);
  $("btn-regrant").addEventListener("click", onRegrant);

  restoreFileHandle();
}

function draw() {
  background(245);
  noStroke();

  fill(60);
  textSize(14);
  textAlign(LEFT, TOP);
  text("最新ラベル", 24, 24);

  const big = state.latestLabel;
  fill(20, 100, 200);
  textSize(72);
  textAlign(LEFT, TOP);
  text(big, 24, 50);

  if (!state.fileHandle) {
    fill(200, 60, 60);
    textSize(14);
    textAlign(LEFT, BOTTOM);
    text("⚠ 保存先未設定 — 受信データは記録されません", 24, height - 16);
  }
}

window.setup = setup;
window.draw  = draw;
