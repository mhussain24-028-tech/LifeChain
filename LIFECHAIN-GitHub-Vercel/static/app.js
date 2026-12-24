const MAX_POINTS = 60;
const history = [];
const csvRows = [];
let port = null;
let reader = null;
let readableStreamClosed = null;
let keepReading = false;
let simTimer = null;
let lastRxTime = 0;
let isSyncing = false;
let cloudTotal = 0;

let prevCrop = null;
let prevStatus = null;
let prevZ1Online = null;

const $ = (id) => document.getElementById(id);

function timeStr(date = new Date()) {
  return date.toTimeString().split(" ")[0];
}

function addEvent(msg, level = "") {
  const box = $("eventLog");
  const line = document.createElement("div");
  line.className = `log-line ${level}`;
  line.innerHTML = `<span class="ts">[${timeStr()}]</span>${msg}`;
  box.prepend(line);
  while (box.children.length > 80) box.removeChild(box.lastChild);
}

function addRaw(text) {
  const box = $("rawLog");
  const line = document.createElement("div");
  line.className = "log-line";
  line.innerHTML = `<span class="ts">[${timeStr()}]</span>${text.replace(/</g, "&lt;")}`;
  box.prepend(line);
  while (box.children.length > 60) box.removeChild(box.lastChild);
}

// ---------------- SERVICE WORKER (OFFLINE PWA) ----------------
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then(() => addEvent("Offline PWA cache ready (works with Wi-Fi OFF).", "ok"))
      .catch((err) => addEvent(`Service Worker skipped: ${err.message}`, "warn"));
  });
}

if (!("serial" in navigator)) {
  const notice = $("browserNotice");
  notice.classList.add("show");
  notice.innerHTML =
    "<strong>Web Serial API requires desktop Chrome or Edge.</strong> You can still preview charts and cloud sync with <strong>Test Simulator</strong>.";
}

// ---------------- INDEXEDDB OFFLINE SYNC QUEUE ----------------
let dbPromise = null;

function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open("lifechain_db", 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains("queue")) {
        db.createObjectStore("queue", { keyPath: "id", autoIncrement: true });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

async function enqueueRecord(record) {
  try {
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction("queue", "readwrite");
      tx.objectStore("queue").add(record);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    updateQueueBadge();
  } catch (e) {
    console.warn("IndexedDB write skipped:", e);
  }
}

async function getQueuedRecords(limit = 50) {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction("queue", "readonly");
      const req = tx.objectStore("queue").getAll();
      req.onsuccess = () => resolve((req.result || []).slice(0, limit));
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

async function deleteQueuedIds(ids) {
  if (!ids.length) return;
  const db = await openDB();
  await new Promise((resolve, reject) => {
    const tx = db.transaction("queue", "readwrite");
    const store = tx.objectStore("queue");
    ids.forEach((id) => store.delete(id));
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
}

async function clearQueue() {
  const db = await openDB();
  await new Promise((resolve) => {
    const tx = db.transaction("queue", "readwrite");
    tx.objectStore("queue").clear();
    tx.oncomplete = resolve;
  });
  updateQueueBadge();
}

async function updateQueueBadge() {
  const items = await getQueuedRecords(500);
  const qLen = items.length;
  $("pktCount").textContent = `Logged: ${csvRows.length} | Queued: ${qLen}`;

  const pill = $("syncPill");
  if (!navigator.onLine) {
    pill.textContent = `Offline (Queued: ${qLen})`;
    pill.className = "pill warn";
  } else if (qLen > 0) {
    pill.textContent = `Pending Sync: ${qLen}`;
    pill.className = "pill warn";
  } else {
    pill.textContent = cloudTotal > 0 ? `Cloud Synced (${cloudTotal})` : "Cloud Ready";
    pill.className = "pill online";
  }
}

async function syncToCloud(manual = false) {
  if (isSyncing) return;
  const queued = await getQueuedRecords(50);
  if (!queued.length) {
    if (manual) addEvent("All records already synced to Cloud HQ.", "ok");
    updateQueueBadge();
    return;
  }
  if (!navigator.onLine) {
    if (manual) addEvent(`Offline — ${queued.length} records safely held in IndexedDB.`, "warn");
    updateQueueBadge();
    return;
  }

  isSyncing = true;
  try {
    const payload = queued.map(({ id, ...rest }) => rest);
    const res = await fetch("/api/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ records: payload })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    await deleteQueuedIds(queued.map((x) => x.id));
    cloudTotal = data.total_cloud_records || cloudTotal + queued.length;
    addEvent(`Synced ${queued.length} telemetry records to Vercel Cloud HQ.`, "ok");
  } catch (err) {
    if (manual) addEvent(`Cloud sync deferred (${err.message}); kept offline in IndexedDB.`, "warn");
  } finally {
    isSyncing = false;
    updateQueueBadge();
  }
}

window.addEventListener("online", () => {
  addEvent("Internet restored — auto-flushing IndexedDB queue to Cloud HQ...", "ok");
  syncToCloud(false);
});
window.addEventListener("offline", () => {
  addEvent("Internet lost — operating fully offline via PWA + IndexedDB.", "warn");
  updateQueueBadge();
});
setInterval(() => syncToCloud(false), 6000);

// ---------------- UI RENDERER ----------------
function renderTelemetry(d) {
  lastRxTime = Date.now();
  const entry = { ts: new Date().toISOString(), device_id: "TRUCK-GHY-01", ...d };
  history.push(entry);
  if (history.length > MAX_POINTS) history.shift();
  csvRows.push(entry);

  if (csvRows.length % 3 === 0 || d.status !== "SAFE" || Number(d.z1_shock) >= 1.5) {
    enqueueRecord(entry);
  } else {
    updateQueueBadge();
  }

  if (prevCrop !== null && prevCrop !== d.crop) {
    addEvent(`Crop switched on Gateway: ${prevCrop} → <strong>${d.crop}</strong>`, "ok");
  }
  if (prevZ1Online !== null && prevZ1Online !== d.z1_online) {
    addEvent(
      d.z1_online ? "ESP-NOW Zone 1 Cargo Node LINKED" : "ESP-NOW Zone 1 LOST — falling back to Z2 DHT22",
      d.z1_online ? "ok" : "warn"
    );
  }
  if (prevStatus !== null && prevStatus !== d.status) {
    const lvl = d.status === "CRITICAL" ? "crit" : d.status === "WARN" ? "warn" : "ok";
    addEvent(`Cargo state: ${prevStatus} → <strong>${d.status}</strong> (RUL: ${Number(d.rul_hours).toFixed(1)}h)`, lvl);
  }
  if (d.z1_online && Number(d.z1_shock) >= 1.5) {
    addEvent(`Mechanical shock detected: <strong>${Number(d.z1_shock).toFixed(2)} G</strong>`, "crit");
  }

  prevCrop = d.crop;
  prevStatus = d.status;
  prevZ1Online = d.z1_online;

  $("cropPill").textContent = `CROP: ${d.crop || "--"}`;

  const rul = Number(d.rul_hours ?? 0);
  const fresh = Math.max(0, Math.min(100, Number(d.freshness_pct ?? 0)));
  const status = d.status || "SAFE";

  $("rulVal").textContent = rul.toFixed(1);
  $("freshPct").textContent = `${Math.round(fresh)}%`;
  $("muteText").textContent = d.muted ? "Alarm Audio: MUTED (GPIO 42)" : "Alarm Audio: Active";

  const ring = $("gaugeRing");
  ring.style.strokeDashoffset = 263.89 * (1 - fresh / 100);
  ring.style.stroke = status === "CRITICAL" ? "var(--red)" : status === "WARN" ? "var(--amber)" : "var(--green)";

  const statusPill = $("statusPill");
  statusPill.textContent = status;
  statusPill.className = "pill " + (status === "CRITICAL" ? "crit" : status === "WARN" ? "warn" : "online");
  $("rulCard").className = `card status-${status}`;

  const q10 = Number(d.q10_rate ?? 1);
  $("q10Val").textContent = `${q10.toFixed(2)}x`;
  $("q10Badge").textContent = `${q10.toFixed(2)}x DECAY`;
  $("q10Badge").className = "pill " + (q10 >= 3.0 ? "crit" : q10 >= 2.0 ? "warn" : "online");

  const delta = Number(d.z1_temp ?? 0) - Number(d.z2_temp ?? 0);
  $("deltaTemp").textContent = d.z1_online ? `${delta >= 0 ? "+" : ""}${delta.toFixed(1)} °C` : "-- °C";

  const actionBox = $("actionBox");
  actionBox.className = `action-box ${status}`;
  if (status === "CRITICAL") {
    $("actionTitle").textContent = "IMMEDIATE ACTION: Reroute / Priority Sale";
    $("actionDesc").textContent = `High spoilage risk for ${d.crop}. Divert to nearest mandi or inspect ventilation immediately.`;
  } else if (status === "WARN") {
    $("actionTitle").textContent = "CAUTION: Accelerate Unloading & Check Airflow";
    $("actionDesc").textContent = `Thermal/VOC acceleration (${q10.toFixed(1)}x) cutting shelf life. Prioritize batch at destination.`;
  } else {
    $("actionTitle").textContent = "OPTIMAL TRANSIT: Continue Planned Route";
    $("actionDesc").textContent = `${d.crop} cargo is degrading within safe shelf-life margins.`;
  }

  const z1Pill = $("z1LinkPill");
  z1Pill.innerHTML = `<span class="dot"></span>${d.z1_online ? "Z1 LINKED" : "Z1 OFFLINE"}`;
  z1Pill.className = `pill ${d.z1_online ? "online" : "crit"}`;

  const batPct = Math.max(0, Math.min(100, Number(d.z1_bat_pct ?? 0)));
  $("batPct").textContent = d.z1_online ? batPct : "--";
  $("batVolt").textContent = d.z1_online ? `${Number(d.z1_bat_v ?? 0).toFixed(2)} V` : "--.-- V";
  const batBar = $("batBar");
  batBar.style.width = d.z1_online ? `${batPct}%` : "0%";
  batBar.style.background = batPct >= 55 ? "var(--green)" : batPct >= 25 ? "var(--amber)" : "var(--red)";

  const shock = Number(d.z1_shock ?? 0);
  $("shockVal").textContent = d.z1_online ? shock.toFixed(2) : "--";
  $("seqText").textContent = `Packet #${d.seq ?? "--"}`;
  $("shockMetric").classList.toggle("shock-alert", d.z1_online && shock >= 1.5);

  $("z1Temp").textContent = d.z1_online ? `${Number(d.z1_temp).toFixed(1)} °C` : "--.- °C";
  $("z1Hum").textContent  = d.z1_online ? `${Number(d.z1_hum).toFixed(1)} %` : "--.- %";
  $("z1Pres").textContent = d.z1_online ? `${Number(d.z1_pres).toFixed(1)} hPa` : "----.- hPa";
  const voc = Number(d.z1_voc ?? 0);
  $("z1Voc").textContent  = d.z1_online ? voc : "---";
  const vocBar = $("vocBar");
  vocBar.style.width = d.z1_online ? `${Math.min(100, (voc / 500) * 100)}%` : "0%";
  vocBar.style.background = voc >= 250 ? "var(--red)" : voc >= 160 ? "var(--amber)" : "var(--green)";

  $("z2ValidPill").textContent = d.z2_valid ? "DHT22 OK" : "DHT22 CHECK";
  $("z2ValidPill").className = `pill ${d.z2_valid ? "online" : "warn"}`;
  $("z2Temp").textContent = `${Number(d.z2_temp ?? 0).toFixed(1)} °C`;
  $("z2Hum").textContent  = `${Number(d.z2_hum ?? 0).toFixed(1)} %`;

  drawCharts();
}

setInterval(() => {
  if (!lastRxTime) return;
  $("pktAge").textContent = `${Math.floor((Date.now() - lastRxTime) / 1000)} s`;
}, 1000);

// ---------------- ZERO-CDN CANVAS CHARTS ----------------
function drawLineChart(canvasId, seriesList) {
  const canvas = $(canvasId);
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;

  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);

  const W = rect.width;
  const H = rect.height;
  const pad = { top: 14, right: 42, bottom: 22, left: 40 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  ctx.clearRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(148,163,184,0.12)";
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = pad.top + (plotH / 4) * i;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(W - pad.right, y);
    ctx.stroke();
  }

  if (history.length < 2) {
    ctx.fillStyle = "#64748b";
    ctx.font = "12px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("Waiting for telemetry samples...", W / 2, H / 2);
    return;
  }

  seriesList.forEach((s) => {
    const span = Math.max(s.max - s.min, 1);
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    history.forEach((pt, idx) => {
      const x = pad.left + (idx / Math.max(history.length - 1, 1)) * plotW;
      const norm = Math.max(0, Math.min(1, (s.get(pt) - s.min) / span));
      const y = pad.top + plotH - norm * plotH;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    if (s.axis === "left" || s.axis === "right") {
      ctx.fillStyle = s.axisColor || "#8ea2b8";
      ctx.font = "10px ui-monospace, monospace";
      ctx.textAlign = s.axis === "left" ? "right" : "left";
      const xPos = s.axis === "left" ? pad.left - 6 : W - pad.right + 6;
      for (let i = 0; i <= 4; i++) {
        const val = s.max - (span / 4) * i;
        ctx.fillText(val.toFixed(s.decimals ?? 0), xPos, pad.top + (plotH / 4) * i + 3);
      }
    }
  });
}

function drawCharts() {
  drawLineChart("chartEnv", [
    { get: (d) => Number(d.z1_temp ?? 0), color: "#38bdf8", min: 10, max: 50, axis: "left", decimals: 0, axisColor: "#38bdf8" },
    { get: (d) => Number(d.z2_temp ?? 0), color: "#94a3b8", min: 10, max: 50 },
    { get: (d) => Number(d.z1_voc ?? 0),  color: "#f59e0b", min: 0,  max: 500, axis: "right", decimals: 0, axisColor: "#f59e0b" }
  ]);
  drawLineChart("chartRul", [
    { get: (d) => Number(d.rul_hours ?? 0), color: "#22c55e", min: 0, max: 150, axis: "left", decimals: 0, axisColor: "#22c55e" },
    { get: (d) => Number(d.q10_rate ?? 1),  color: "#a78bfa", min: 0, max: 8,   axis: "right", decimals: 1, axisColor: "#a78bfa" }
  ]);
}
window.addEventListener("resize", drawCharts);

// ---------------- WEB SERIAL ----------------
function setConnUI(mode) {
  const pill = $("connPill");
  const btn = $("btnConnect");
  if (mode === "serial") {
    pill.innerHTML = '<span class="dot"></span>USB SERIAL: 115200';
    pill.className = "pill online";
    btn.textContent = "Disconnect";
    btn.className = "danger";
  } else if (mode === "sim") {
    pill.innerHTML = '<span class="dot"></span>SIMULATOR';
    pill.className = "pill warn";
    btn.textContent = "Connect ESP32-S3";
    btn.className = "primary";
  } else {
    pill.innerHTML = '<span class="dot"></span>Disconnected';
    pill.className = "pill offline";
    btn.textContent = "Connect ESP32-S3";
    btn.className = "primary";
  }
}

async function disconnectSerial() {
  keepReading = false;
  try {
    if (reader) { await reader.cancel(); reader = null; }
    if (readableStreamClosed) { await readableStreamClosed.catch(() => {}); readableStreamClosed = null; }
    if (port) { await port.close(); port = null; }
  } catch {}
  setConnUI("off");
  addEvent("USB Serial disconnected.", "warn");
}

async function connectSerial() {
  if (simTimer) stopSimulator();
  if (!("serial" in navigator)) {
    alert("Open this Vercel URL in desktop Chrome or Edge to use Web Serial.");
    return;
  }
  try {
    port = await navigator.serial.requestPort();
    await port.open({ baudRate: 115200 });
    setConnUI("serial");
    addEvent("Connected to ESP32-S3 Gateway at 115200 baud.", "ok");

    keepReading = true;
    const decoder = new TextDecoderStream();
    readableStreamClosed = port.readable.pipeTo(decoder.writable);
    reader = decoder.readable.getReader();

    let buffer = "";
    while (keepReading) {
      const { value, done } = await reader.read();
      if (done) break;
      if (!value) continue;
      buffer += value;
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? "";
      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line) continue;
        addRaw(line);
        if (line.startsWith("{") && line.endsWith("}")) {
          try { renderTelemetry(JSON.parse(line)); } catch {}
        }
      }
    }
  } catch (err) {
    if (err.name === "NotFoundError") return;
    addEvent("Port busy or error — close Arduino IDE Serial Monitor and reconnect.", "crit");
    await disconnectSerial();
  }
}

if ("serial" in navigator) {
  navigator.serial.addEventListener("disconnect", (e) => {
    if (port && e.target === port) disconnectSerial();
  });
}

// ---------------- DEMO SIMULATOR ----------------
function stopSimulator() {
  clearInterval(simTimer);
  simTimer = null;
  $("btnSim").textContent = "Test Simulator";
  setConnUI("off");
}

function startSimulator() {
  if (port) disconnectSerial();
  let seq = 1, temp = 29.0, voc = 115, baseHrs = 120.0;
  setConnUI("sim");
  $("btnSim").textContent = "Stop Simulator";
  addEvent("Simulator started (Tomato transit with gradual heat spike).", "ok");

  simTimer = setInterval(() => {
    temp = Math.min(41, temp + (Math.random() * 0.45 - 0.1));
    voc = Math.min(340, Math.round(voc + (Math.random() * 7 - 1.5)));
    const shock = Math.random() < 0.08 ? +(1.6 + Math.random() * 1.1).toFixed(2) : +(Math.random() * 0.18).toFixed(2);
    const q10Rate = Math.pow(2.2, (temp - 12.0) / 10.0) * (voc > 150 ? 1 + ((voc - 150) / 350) * 0.8 : 1);
    baseHrs = Math.max(0, baseHrs - q10Rate * 0.35 - (shock > 1.8 ? 1.5 : 0));
    const rul = baseHrs / q10Rate;
    const fresh = (baseHrs / 120.0) * 100;
    const status = (rul < 12 || fresh < 30 || voc >= 260 || shock >= 1.8) ? "CRITICAL" : (rul < 30 || fresh < 60 || q10Rate >= 2.5) ? "WARN" : "SAFE";

    const pkt = {
      crop: "Tomato", z1_online: true, seq: seq++,
      z1_temp: +temp.toFixed(2), z1_hum: +(72 + Math.random() * 4).toFixed(2),
      z1_pres: 1009.4, z1_voc: voc, z1_shock: shock,
      z1_bat_v: 3.94, z1_bat_pct: 71,
      z2_valid: true, z2_temp: 27.5, z2_hum: 64.0,
      q10_rate: +q10Rate.toFixed(2), rul_hours: +rul.toFixed(2),
      freshness_pct: +fresh.toFixed(1), status, muted: false
    };
    addRaw(JSON.stringify(pkt));
    renderTelemetry(pkt);
  }, 1000);
}

// ---------------- BUTTONS ----------------
$("btnConnect").addEventListener("click", () => (port ? disconnectSerial() : connectSerial()));
$("btnSim").addEventListener("click", () => (simTimer ? stopSimulator() : startSimulator()));
$("btnSyncNow").addEventListener("click", () => syncToCloud(true));
$("btnClear").addEventListener("click", () => {
  history.length = 0;
  csvRows.length = 0;
  $("eventLog").innerHTML = "";
  $("rawLog").innerHTML = "";
  clearQueue();
  drawCharts();
  addEvent("Local history and queue cleared.");
});
$("btnExport").addEventListener("click", () => {
  if (!csvRows.length) return alert("No telemetry data recorded yet.");
  const headers = Object.keys(csvRows[0]);
  const lines = [headers.join(","), ...csvRows.map((r) => headers.map((h) => JSON.stringify(r[h] ?? "")).join(","))];
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `lifechain_telemetry_${Date.now()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
});

updateQueueBadge();
drawCharts();
