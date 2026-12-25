// ---------------- TRANSLATIONS (EN / AS / HI) ----------------
const I18N = {
  en: {
    tagline: "Smart Farm-to-Market Freshness Monitor",
    connect: "Connect Device",
    disconnect: "Disconnect",
    demo: "Live Demo",
    stop_demo: "Stop Demo",
    sync: "Sync Cloud",
    export: "Export CSV",
    clear: "Clear",
    disconnected: "Standby",
    connected: "Device Connected",
    demo_mode: "Demo Running",
    cloud_ready: "Cloud Ready",
    cloud_synced: "Live Synced",
    offline_queued: "Offline Saved",
    pending_sync: "Syncing",
    crop_Tomato: "Tomato",
    crop_Banana: "Banana",
    crop_Leafy: "Leafy Greens",
    crop_Mango: "Mango",
    ideal_Tomato: "Ideal: 12°C • 120h base",
    ideal_Banana: "Ideal: 14°C • 96h base",
    ideal_Leafy: "Ideal: 4°C • 48h base",
    ideal_Mango: "Ideal: 13°C • 144h base",
    rul_title: "Remaining Freshness Life",
    hrs: "hrs",
    freshness: "Freshness",
    alert_active: "Alert Buzzer: Active",
    alert_muted: "Alert Buzzer: Muted",
    status_WAITING: "READY",
    status_SAFE: "FRESH",
    status_WARN: "CAUTION",
    status_CRITICAL: "URGENT",
    advisory_title: "Freshness Status & Next Action",
    ready_title: "Ready to Monitor Shipment",
    ready_desc: "Connect your LIFECHAIN monitor or click Live Demo to start tracking produce freshness.",
    safe_title: "Optimal Freshness: Continue Route",
    safe_desc: "Produce is staying fresh within safe temperature and ripening limits.",
    warn_title: "Caution: Prioritize Unloading & Airflow",
    warn_desc: "Heat or ripening gas is speeding up spoilage. Prioritize this lot at the market.",
    crit_title: "Urgent Action: Reroute or Sell Nearby",
    crit_desc: "High spoilage risk detected. Divert to nearest mandi or check cargo ventilation now.",
    spoilage_speed: "Spoilage Speed",
    temp_diff: "Cargo vs Outside",
    health_title: "Cargo Unit & Transit Shock",
    unit_standby: "Standby",
    unit_linked: "Cargo Linked",
    unit_offline: "Signal Lost",
    sensor_battery: "Sensor Battery",
    transit_shock: "Transit Shock",
    reading_no: "Reading",
    zone1_title: "Zone 1 — Cargo Bay",
    inside_storage: "Inside Storage",
    cargo_temp: "Cargo Temp",
    cargo_core: "Crate Core",
    cargo_hum: "Cargo Humidity",
    ripening_gas: "Ripening Gas (VOC)",
    zone2_title: "Zone 2 — Cabin & Outside Air",
    ambient_standby: "Ambient Standby",
    ambient_ok: "Ambient Active",
    outside_temp: "Outside Temp",
    external_air: "External Air",
    outside_hum: "Outside Humidity",
    cabin_ref: "Route Climate",
    last_update: "Last Update",
    logged_label: "Saved",
    queued_label: "Queued",
    chart_env_title: "Temperature & Ripening Gas Trend",
    leg_z1: "Cargo Temp",
    leg_z2: "Outside Temp",
    leg_voc: "Ripening Gas",
    chart_rul_title: "Remaining Freshness & Spoilage Speed",
    leg_rul: "Freshness Life (hrs)",
    leg_rate: "Spoilage Speed",
    updates_title: "Transit Alerts & Harvest Updates",
    offline_safe: "Works Offline • Auto-Sync",
    waiting_chart: "Waiting for live freshness readings...",
    ev_ready: "LIFECHAIN is ready to track produce freshness.",
    ev_connected: "Monitor connected and receiving live shipment readings.",
    ev_disconnected: "Monitor disconnected.",
    ev_demo_start: "Live demo started — click any fruit card above to switch crops.",
    ev_synced: "Shipment readings synced to Cloud.",
    ev_offline: "No internet — readings are safely saved on this device.",
    ev_online: "Internet restored — syncing saved readings to Cloud.",
    ev_crop: "Active produce switched to",
    ev_shock: "Heavy road jolt detected on cargo",
    ev_cleared: "Display history cleared.",
    ev_busy: "Port busy — close any other monitor app and click Connect Device again.",
    browser_warn: "Use desktop Chrome or Edge to connect the physical device. Live Demo works on any browser."
  },
  as: {
    tagline: "পথাৰৰ পৰা বজাৰলৈ সতেজতা নিৰীক্ষণ",
    connect: "ডিভাইচ সংযোগ",
    disconnect: "সংযোগ বিচ্ছিন্ন",
    demo: "ডেমো চাওক",
    stop_demo: "ডেমো বন্ধ",
    sync: "ক্লাউড ছিংক",
    export: "ৰিপ'ৰ্ট ডাউনলোড",
    clear: "মচক",
    disconnected: "প্ৰস্তুত",
    connected: "ডিভাইচ সংযুক্ত",
    demo_mode: "ডেমো চলি আছে",
    cloud_ready: "ক্লাউড সাজু",
    cloud_synced: "লাইভ ছিংক হৈছে",
    offline_queued: "অফলাইন সংৰক্ষিত",
    pending_sync: "ছিংক হৈ আছে",
    crop_Tomato: "বিলাহী",
    crop_Banana: "কল",
    crop_Leafy: "শাক-পাচলি",
    crop_Mango: "আম",
    ideal_Tomato: "উপযুক্ত: ১২°C • ১২০ ঘণ্টা",
    ideal_Banana: "উপযুক্ত: ১৪°C • ৯৬ ঘণ্টা",
    ideal_Leafy: "উপযুক্ত: ৪°C • ৪৮ ঘণ্টা",
    ideal_Mango: "উপযুক্ত: ১৩°C • ১৪৪ ঘণ্টা",
    rul_title: "অৱশিষ্ট সতেজতাৰ সময়",
    hrs: "ঘণ্টা",
    freshness: "সতেজতা",
    alert_active: "সতৰ্ক শব্দ: সক্ৰিয়",
    alert_muted: "সতৰ্ক শব্দ: বন্ধ",
    status_WAITING: "প্ৰস্তুত",
    status_SAFE: "সতেজ",
    status_WARN: "সাৱধান",
    status_CRITICAL: "জৰুৰী",
    advisory_title: "সতেজতাৰ অৱস্থা আৰু পৰামৰ্শ",
    ready_title: "শস্য নিৰীক্ষণৰ বাবে সাজু",
    ready_desc: "সতেজতা চাবলৈ আপোনাৰ LIFECHAIN ডিভাইচ সংযোগ কৰক বা ডেমো চাওক।",
    safe_title: "ভাল অৱস্থা: নিৰ্দিষ্ট পথেৰে আগবাঢ়ক",
    safe_desc: "শস্যসমূহ সুৰক্ষিত উষ্ণতা আৰু সতেজ অৱস্থাত আছে।",
    warn_title: "সাৱধান: সোনকালে নমাওক আৰু বতাহ চলাচল চাওক",
    warn_desc: "গৰম বা পকা গেছ বাঢ়িছে। বজাৰত এই শস্যখিনি আগতে বিক্ৰী কৰক।",
    crit_title: "জৰুৰী ব্যৱস্থা: ওচৰৰ বজাৰত সোনকালে বিক্ৰী কৰক",
    crit_desc: "শস্য নষ্ট হোৱাৰ আশংকা বেছি। ওচৰৰ মাণ্ডীলৈ পঠিয়াওক বা বতাহৰ ব্যৱস্থা চাওক।",
    spoilage_speed: "নষ্ট হোৱাৰ গতি",
    temp_diff: "ভিতৰ-বাহিৰৰ পাৰ্থক্য",
    health_title: "সামগ্ৰী কক্ষ আৰু যাত্ৰাৰ জোকাৰণি",
    unit_standby: "প্ৰস্তুত",
    unit_linked: "সংযুক্ত",
    unit_offline: "সংযোগ বিচ্ছিন্ন",
    sensor_battery: "ছেঞ্চৰ বেটাৰী",
    transit_shock: "যাত্ৰাৰ জোকাৰণি",
    reading_no: "তথ্য নং",
    zone1_title: "জ'ন ১ — সামগ্ৰী কক্ষ",
    inside_storage: "ভিতৰৰ অৱস্থা",
    cargo_temp: "সামগ্ৰীৰ উষ্ণতা",
    cargo_core: "বাকচৰ ভিতৰত",
    cargo_hum: "সামগ্ৰীৰ আৰ্দ্ৰতা",
    ripening_gas: "পকা গেছৰ মাত্ৰা",
    zone2_title: "জ'ন ২ — বাহিৰৰ বতাহ",
    ambient_standby: "বাহিৰৰ তথ্য অপেক্ষাৰত",
    ambient_ok: "বাহিৰৰ তথ্য সক্ৰিয়",
    outside_temp: "বাহিৰৰ উষ্ণতা",
    external_air: "বাহিৰৰ বতাহ",
    outside_hum: "বাহিৰৰ আৰ্দ্ৰতা",
    cabin_ref: "পথৰ বতৰ",
    last_update: "শেষ আপডেট",
    logged_label: "সংৰক্ষিত",
    queued_label: "বাকী",
    chart_env_title: "উষ্ণতা আৰু পকা গেছৰ গতিবিধি",
    leg_z1: "সামগ্ৰীৰ উষ্ণতা",
    leg_z2: "বাহিৰৰ উষ্ণতা",
    leg_voc: "পকা গেছ",
    chart_rul_title: "অৱশিষ্ট সতেজতা আৰু নষ্ট হোৱাৰ গতি",
    leg_rul: "সতেজতাৰ সময় (ঘণ্টা)",
    leg_rate: "নষ্ট হোৱাৰ গতি",
    updates_title: "সতৰ্কবাৰ্তা আৰু যাত্ৰাৰ আপডেট",
    offline_safe: "অফলাইনতো চলে • স্বয়ংক্ৰিয় ছিংক",
    waiting_chart: "সতেজতাৰ তথ্যৰ বাবে অপেক্ষা কৰা হৈছে...",
    ev_ready: "LIFECHAIN শস্য নিৰীক্ষণৰ বাবে সাজু।",
    ev_connected: "ডিভাইচ সংযুক্ত হৈছে আৰু লাইভ তথ্য আহি আছে।",
    ev_disconnected: "ডিভাইচৰ সংযোগ বিচ্ছিন্ন হৈছে।",
    ev_demo_start: "লাইভ ডেমো আৰম্ভ হৈছে — শস্য সলাবলৈ ওপৰৰ ফলত ক্লিক কৰক।",
    ev_synced: "তথ্যসমূহ ক্লাউডলৈ ছিংক কৰা হৈছে।",
    ev_offline: "ইণ্টাৰনেট নাই — তথ্যসমূহ ডিভাইচত সুৰক্ষিতভাৱে ৰখা হৈছে।",
    ev_online: "ইণ্টাৰনেট ঘূৰি আহিছে — সংৰক্ষিত তথ্য ছিংক কৰা হৈছে।",
    ev_crop: "বৰ্তমান শস্য সলনি কৰা হৈছে:",
    ev_shock: "গাড়ীত তীব্ৰ জোকাৰণি ধৰা পৰিছে",
    ev_cleared: "পুৰণি তথ্য মচা হৈছে।",
    ev_busy: "প'ৰ্ট ব্যস্ত আছে — আন মনিটৰ বন্ধ কৰি পুনৰ চেষ্টা কৰক।",
    browser_warn: "ডিভাইচ সংযোগ কৰিবলৈ Chrome বা Edge ব্যৱহাৰ কৰক। ডেমো যিকোনো ব্ৰাউজাৰত চলিব।"
  },
  hi: {
    tagline: "खेत से बाज़ार तक ताज़गी की निगरानी",
    connect: "डिवाइस जोड़ें",
    disconnect: "डिस्कनेक्ट",
    demo: "लाइव डेमो",
    stop_demo: "डेमो रोकें",
    sync: "क्लाउड सिंक",
    export: "रिपोर्ट डाउनलोड",
    clear: "साफ़ करें",
    disconnected: "तैयार",
    connected: "डिवाइस जुड़ा है",
    demo_mode: "डेमो चालू है",
    cloud_ready: "क्लाउड तैयार",
    cloud_synced: "लाइव सिंक",
    offline_queued: "ऑफ़लाइन सहेजा",
    pending_sync: "सिंक हो रहा है",
    crop_Tomato: "टमाटर",
    crop_Banana: "केला",
    crop_Leafy: "हरी सब्ज़ी",
    crop_Mango: "आम",
    ideal_Tomato: "उचित: 12°C • 120 घंटे",
    ideal_Banana: "उचित: 14°C • 96 घंटे",
    ideal_Leafy: "उचित: 4°C • 48 घंटे",
    ideal_Mango: "उचित: 13°C • 144 घंटे",
    rul_title: "शेष ताज़गी समय",
    hrs: "घंटे",
    freshness: "ताज़गी",
    alert_active: "अलर्ट बज़र: चालू",
    alert_muted: "अलर्ट बज़र: बंद",
    status_WAITING: "तैयार",
    status_SAFE: "ताज़ा",
    status_WARN: "सावधान",
    status_CRITICAL: "अत्यावश्यक",
    advisory_title: "ताज़गी स्थिति और अगला कदम",
    ready_title: "शिपमेंट निगरानी के लिए तैयार",
    ready_desc: "ताज़गी ट्रैक करने के लिए अपना LIFECHAIN डिवाइस जोड़ें या लाइव डेमो चलाएं।",
    safe_title: "उत्तम ताज़गी: तय मार्ग पर चलें",
    safe_desc: "फसल सुरक्षित तापमान और ताज़गी की सीमा में है।",
    warn_title: "सावधान: उतारने में तेज़ी और हवा की जाँच करें",
    warn_desc: "गर्मी या पकने की गैस बढ़ रही है। मंडी में इस खेप को पहले बेचें।",
    crit_title: "तुरंत कार्रवाई: नज़दीकी मंडी में बेचें",
    crit_desc: "खराब होने का ज़्यादा ख़तरा है। तुरंत नज़दीकी बाज़ार भेजें या हवा की जाँच करें।",
    spoilage_speed: "खराब होने की गति",
    temp_diff: "अंदर-बाहर का अंतर",
    health_title: "माल यूनिट और यात्रा का झटका",
    unit_standby: "तैयार",
    unit_linked: "यूनिट जुड़ा है",
    unit_offline: "सिग्नल नहीं",
    sensor_battery: "सेंसर बैटरी",
    transit_shock: "यात्रा का झटका",
    reading_no: "रीडिंग",
    zone1_title: "ज़ोन 1 — माल कक्ष",
    inside_storage: "अंदर की स्थिति",
    cargo_temp: "माल का तापमान",
    cargo_core: "क्रेट के अंदर",
    cargo_hum: "माल की नमी",
    ripening_gas: "पकने की गैस (VOC)",
    zone2_title: "ज़ोन 2 — केबिन और बाहरी हवा",
    ambient_standby: "बाहरी सेंसर तैयार",
    ambient_ok: "बाहरी सेंसर चालू",
    outside_temp: "बाहरी तापमान",
    external_air: "बाहरी हवा",
    outside_hum: "बाहरी नमी",
    cabin_ref: "रास्ते का मौसम",
    last_update: "आख़िरी अपडेट",
    logged_label: "सहेजे गए",
    queued_label: "कतार में",
    chart_env_title: "तापमान और पकने की गैस का रुझान",
    leg_z1: "माल तापमान",
    leg_z2: "बाहरी तापमान",
    leg_voc: "पकने की गैस",
    chart_rul_title: "शेष ताज़गी और खराब होने की गति",
    leg_rul: "ताज़गी समय (घंटे)",
    leg_rate: "खराब होने की गति",
    updates_title: "यात्रा अलर्ट और ताज़गी अपडेट",
    offline_safe: "ऑफ़लाइन चलता है • ऑटो-सिंक",
    waiting_chart: "लाइव ताज़गी रीडिंग की प्रतीक्षा है...",
    ev_ready: "LIFECHAIN फसल निगरानी के लिए तैयार है।",
    ev_connected: "डिवाइस जुड़ गया है और लाइव डेटा आ रहा है।",
    ev_disconnected: "डिवाइस डिस्कनेक्ट हो गया है।",
    ev_demo_start: "लाइव डेमो शुरू — फसल बदलने के लिए ऊपर किसी फल पर क्लिक करें।",
    ev_synced: "यात्रा का डेटा क्लाउड पर सिंक हो गया।",
    ev_offline: "इंटरनेट नहीं है — डेटा इस डिवाइस में सुरक्षित है।",
    ev_online: "इंटरनेट वापस आ गया — सहेजा गया डेटा सिंक हो रहा है।",
    ev_crop: "सक्रिय फसल बदली गई:",
    ev_shock: "माल पर तेज़ झटका महसूस हुआ",
    ev_cleared: "डेटा इतिहास साफ़ किया गया।",
    ev_busy: "पोर्ट व्यस्त है — अन्य मॉनिटर ऐप बंद करके फिर से जोड़ें।",
    browser_warn: "डिवाइस जोड़ने के लिए Chrome या Edge उपयोग करें। लाइव डेमो हर ब्राउज़र में चलता है।"
  }
};

const CROP_PARAMS = {
  Tomato: { tRef: 12.0, q10: 2.2, base: 120.0, maxVoc: 260, maxShock: 1.8 },
  Banana: { tRef: 14.0, q10: 2.4, base: 96.0,  maxVoc: 240, maxShock: 1.5 },
  Leafy:  { tRef: 4.0,  q10: 2.8, base: 48.0,  maxVoc: 220, maxShock: 1.2 },
  Mango:  { tRef: 13.0, q10: 2.1, base: 144.0, maxVoc: 280, maxShock: 1.8 }
};

let currentLang = localStorage.getItem("lifechain_lang") || "en";
if (!I18N[currentLang]) currentLang = "en";

const MAX_POINTS = 60;
const history = [];
const csvRows = [];
let lastData = null;
let port = null;
let reader = null;
let readableStreamClosed = null;
let keepReading = false;
let simTimer = null;
let simCrop = "Tomato";
let simState = { seq: 1, temp: 27.5, voc: 112, baseHrs: 120.0 };
let lastRxTime = 0;
let isSyncing = false;
let cloudTotal = 0;

let prevCrop = null;
let prevStatus = null;
let prevZ1Online = null;

const $ = (id) => document.getElementById(id);
const t = (key) => (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || key;

function cropName(raw) {
  return t(`crop_${raw}`) || raw || "--";
}

function timeStr(date = new Date()) {
  return date.toTimeString().split(" ")[0];
}

function addUpdate(msg, level = "") {
  const box = $("updatesFeed");
  const item = document.createElement("div");
  item.className = `update-item ${level}`;
  item.innerHTML = `<span>${msg}</span><span class="update-time">${timeStr()}</span>`;
  box.prepend(item);
  while (box.children.length > 25) box.removeChild(box.lastChild);
}

// ---------------- LANGUAGE SWITCHER ----------------
function applyLanguage(lang) {
  currentLang = I18N[lang] ? lang : "en";
  localStorage.setItem("lifechain_lang", currentLang);
  document.documentElement.lang = currentLang;

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.lang === currentLang);
  });

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (I18N[currentLang][key]) {
      el.textContent = I18N[currentLang][key];
    }
  });

  if (!("serial" in navigator)) {
    const notice = $("browserNotice");
    notice.classList.add("show");
    notice.textContent = t("browser_warn");
  }

  setConnUI(port ? "serial" : simTimer ? "sim" : "off");
  updateQueueBadge();
  if (lastData) {
    renderTelemetry(lastData, true);
  } else {
    $("cropPill").textContent = cropName(simCrop);
    drawCharts();
  }
}

document.querySelectorAll(".lang-btn").forEach((btn) => {
  btn.addEventListener("click", () => applyLanguage(btn.dataset.lang));
});

// Clicking crop chips switches active crop in Live Demo mode
document.querySelectorAll(".crop-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    const chosen = chip.dataset.crop;
    if (!chosen || !CROP_PARAMS[chosen]) return;
    simCrop = chosen;
    setActiveCropChip(chosen);
    if (simTimer) {
      simState.baseHrs = CROP_PARAMS[chosen].base;
      simState.temp = 26.5;
      simState.voc = 110;
      addUpdate(`${t("ev_crop")} ${cropName(chosen)}`, "ok");
    } else if (!port) {
      $("cropPill").textContent = cropName(chosen);
    }
  });
});

function setActiveCropChip(cropKey) {
  document.querySelectorAll(".crop-chip").forEach((c) => {
    c.classList.toggle("active", c.dataset.crop === cropKey);
  });
}

// ---------------- SERVICE WORKER ----------------
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}

// ---------------- INDEXEDDB OFFLINE QUEUE ----------------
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
  } catch {}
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
  try {
    const db = await openDB();
    await new Promise((resolve) => {
      const tx = db.transaction("queue", "readwrite");
      tx.objectStore("queue").clear();
      tx.oncomplete = resolve;
    });
  } catch {}
  updateQueueBadge();
}

async function updateQueueBadge() {
  const items = await getQueuedRecords(500);
  const qLen = items.length;
  $("pktCount").textContent = `${t("logged_label")}: ${csvRows.length} • ${t("queued_label")}: ${qLen}`;

  const pill = $("syncPill");
  if (!navigator.onLine) {
    pill.textContent = `${t("offline_queued")} (${qLen})`;
    pill.className = "pill warn";
  } else if (qLen > 0) {
    pill.textContent = `${t("pending_sync")} (${qLen})`;
    pill.className = "pill warn";
  } else {
    pill.textContent = cloudTotal > 0 ? `${t("cloud_synced")} (${cloudTotal})` : t("cloud_ready");
    pill.className = "pill online";
  }
}

async function syncToCloud(manual = false) {
  if (isSyncing) return;
  const queued = await getQueuedRecords(50);
  if (!queued.length) {
    if (manual) addUpdate(t("ev_synced"), "ok");
    updateQueueBadge();
    return;
  }
  if (!navigator.onLine) {
    if (manual) addUpdate(t("ev_offline"), "warn");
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
    if (!res.ok) throw new Error("sync");
    const data = await res.json();
    await deleteQueuedIds(queued.map((x) => x.id));
    cloudTotal = data.total_cloud_records || cloudTotal + queued.length;
    addUpdate(`${t("ev_synced")} (+${queued.length})`, "ok");
  } catch {
    if (manual) addUpdate(t("ev_offline"), "warn");
  } finally {
    isSyncing = false;
    updateQueueBadge();
  }
}

window.addEventListener("online", () => {
  addUpdate(t("ev_online"), "ok");
  syncToCloud(false);
});
window.addEventListener("offline", () => {
  addUpdate(t("ev_offline"), "warn");
  updateQueueBadge();
});
setInterval(() => syncToCloud(false), 6000);

// ---------------- UI RENDERER ----------------
function renderTelemetry(d, rerenderOnly = false) {
  lastData = d;
  if (!rerenderOnly) {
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
      addUpdate(`${t("ev_crop")} ${cropName(d.crop)}`, "ok");
    }
    if (prevZ1Online !== null && prevZ1Online !== d.z1_online) {
      addUpdate(d.z1_online ? t("unit_linked") : t("unit_offline"), d.z1_online ? "ok" : "warn");
    }
    if (prevStatus !== null && prevStatus !== d.status) {
      const lvl = d.status === "CRITICAL" ? "crit" : d.status === "WARN" ? "warn" : "ok";
      addUpdate(`${cropName(d.crop)}: ${t(`status_${d.status}`)} (${Number(d.rul_hours).toFixed(1)} ${t("hrs")})`, lvl);
    }
    if (d.z1_online && Number(d.z1_shock) >= 1.5) {
      addUpdate(`${t("ev_shock")} (${Number(d.z1_shock).toFixed(2)} G)`, "crit");
    }

    prevCrop = d.crop;
    prevStatus = d.status;
    prevZ1Online = d.z1_online;
  }

  $("cropPill").textContent = cropName(d.crop);
  setActiveCropChip(d.crop);

  const rul = Number(d.rul_hours ?? 0);
  const fresh = Math.max(0, Math.min(100, Number(d.freshness_pct ?? 0)));
  const status = d.status || "SAFE";

  $("rulVal").textContent = rul.toFixed(1);
  $("freshPct").textContent = `${Math.round(fresh)}%`;
  $("muteText").textContent = d.muted ? t("alert_muted") : t("alert_active");

  const ring = $("gaugeRing");
  ring.style.strokeDashoffset = 263.89 * (1 - fresh / 100);
  ring.style.stroke = status === "CRITICAL" ? "#dc2626" : status === "WARN" ? "#d97706" : "#16a34a";

  const statusPill = $("statusPill");
  statusPill.textContent = t(`status_${status}`);
  statusPill.className = "pill " + (status === "CRITICAL" ? "crit" : status === "WARN" ? "warn" : "online");
  $("rulCard").className = `card status-${status}`;

  const q10 = Number(d.q10_rate ?? 1);
  $("q10Val").textContent = `${q10.toFixed(2)}x`;
  $("q10Badge").textContent = `${q10.toFixed(2)}x`;
  $("q10Badge").className = "pill " + (q10 >= 3.0 ? "crit" : q10 >= 2.0 ? "warn" : "online");

  const delta = Number(d.z1_temp ?? 0) - Number(d.z2_temp ?? 0);
  $("deltaTemp").textContent = d.z1_online ? `${delta >= 0 ? "+" : ""}${delta.toFixed(1)} °C` : "-- °C";

  const actionBox = $("actionBox");
  actionBox.className = `action-box ${status}`;
  if (status === "CRITICAL") {
    $("actionTitle").textContent = t("crit_title");
    $("actionDesc").textContent = t("crit_desc");
  } else if (status === "WARN") {
    $("actionTitle").textContent = t("warn_title");
    $("actionDesc").textContent = t("warn_desc");
  } else {
    $("actionTitle").textContent = t("safe_title");
    $("actionDesc").textContent = t("safe_desc");
  }

  const z1Pill = $("z1LinkPill");
  z1Pill.innerHTML = `<span class="dot"></span>${d.z1_online ? t("unit_linked") : t("unit_offline")}`;
  z1Pill.className = `pill ${d.z1_online ? "online" : "crit"}`;

  const batPct = Math.max(0, Math.min(100, Number(d.z1_bat_pct ?? 0)));
  $("batPct").textContent = d.z1_online ? batPct : "--";
  $("batVolt").textContent = d.z1_online ? `${Number(d.z1_bat_v ?? 0).toFixed(2)} V` : "--.-- V";
  const batBar = $("batBar");
  batBar.style.width = d.z1_online ? `${batPct}%` : "0%";
  batBar.style.background = batPct >= 55 ? "#16a34a" : batPct >= 25 ? "#d97706" : "#dc2626";

  const shock = Number(d.z1_shock ?? 0);
  $("shockVal").textContent = d.z1_online ? shock.toFixed(2) : "--";
  $("seqText").textContent = `${t("reading_no")} #${d.seq ?? "--"}`;
  $("shockMetric").classList.toggle("shock-alert", d.z1_online && shock >= 1.5);

  $("z1Temp").textContent = d.z1_online ? `${Number(d.z1_temp).toFixed(1)} °C` : "--.- °C";
  $("z1Hum").textContent  = d.z1_online ? `${Number(d.z1_hum).toFixed(1)} %` : "--.- %";
  $("z1Pres").textContent = d.z1_online ? `${Number(d.z1_pres).toFixed(1)} hPa` : "----.- hPa";
  const voc = Number(d.z1_voc ?? 0);
  $("z1Voc").textContent  = d.z1_online ? voc : "---";
  const vocBar = $("vocBar");
  vocBar.style.width = d.z1_online ? `${Math.min(100, (voc / 500) * 100)}%` : "0%";
  vocBar.style.background = voc >= 250 ? "#dc2626" : voc >= 160 ? "#d97706" : "#16a34a";

  $("z2ValidPill").textContent = d.z2_valid ? t("ambient_ok") : t("ambient_standby");
  $("z2ValidPill").className = `pill ${d.z2_valid ? "online" : "offline"}`;
  $("z2Temp").textContent = `${Number(d.z2_temp ?? 0).toFixed(1)} °C`;
  $("z2Hum").textContent  = `${Number(d.z2_hum ?? 0).toFixed(1)} %`;

  drawCharts();
}

setInterval(() => {
  if (!lastRxTime) return;
  $("pktAge").textContent = `${Math.floor((Date.now() - lastRxTime) / 1000)} s`;
}, 1000);

// ---------------- LIGHT BOTANICAL CANVAS CHARTS ----------------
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
  const pad = { top: 14, right: 44, bottom: 22, left: 42 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  ctx.clearRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(21, 128, 61, 0.12)";
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = pad.top + (plotH / 4) * i;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(W - pad.right, y);
    ctx.stroke();
  }

  if (history.length < 2) {
    ctx.fillStyle = "#52735f";
    ctx.font = "13px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(t("waiting_chart"), W / 2, H / 2);
    return;
  }

  seriesList.forEach((s) => {
    const vals = history.map(s.get).filter((v) => Number.isFinite(v));
    const dynMax = s.autoMax ? Math.max(s.max, ...vals) : s.max;
    const span = Math.max(dynMax - s.min, 1);

    ctx.strokeStyle = s.color;
    ctx.lineWidth = 2.6;
    ctx.lineJoin = "round";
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
      ctx.fillStyle = s.axisColor || "#52735f";
      ctx.font = "600 10.5px system-ui, sans-serif";
      ctx.textAlign = s.axis === "left" ? "right" : "left";
      const xPos = s.axis === "left" ? pad.left - 7 : W - pad.right + 7;
      for (let i = 0; i <= 4; i++) {
        const val = dynMax - (span / 4) * i;
        ctx.fillText(val.toFixed(s.decimals ?? 0), xPos, pad.top + (plotH / 4) * i + 3);
      }
    }
  });
}

function drawCharts() {
  drawLineChart("chartEnv", [
    { get: (d) => Number(d.z1_temp ?? 0), color: "#16a34a", min: 10, max: 50, axis: "left", decimals: 0, axisColor: "#15803d" },
    { get: (d) => Number(d.z2_temp ?? 0), color: "#0284c7", min: 10, max: 50 },
    { get: (d) => Number(d.z1_voc ?? 0),  color: "#ea580c", min: 0,  max: 500, axis: "right", decimals: 0, axisColor: "#ea580c" }
  ]);
  drawLineChart("chartRul", [
    { get: (d) => Number(d.rul_hours ?? 0), color: "#15803d", min: 0, max: 150, autoMax: true, axis: "left", decimals: 0, axisColor: "#15803d" },
    { get: (d) => Number(d.q10_rate ?? 1),  color: "#d97706", min: 0, max: 8,   autoMax: true, axis: "right", decimals: 1, axisColor: "#d97706" }
  ]);
}
window.addEventListener("resize", drawCharts);

// ---------------- WEB SERIAL CONNECTION ----------------
function setConnUI(mode) {
  const pill = $("connPill");
  const btn = $("btnConnect");
  const simBtn = $("btnSim");

  if (mode === "serial") {
    pill.innerHTML = `<span class="dot"></span>${t("connected")}`;
    pill.className = "pill online";
    btn.textContent = t("disconnect");
    btn.className = "danger";
    simBtn.textContent = t("demo");
  } else if (mode === "sim") {
    pill.innerHTML = `<span class="dot"></span>${t("demo_mode")}`;
    pill.className = "pill warn";
    btn.textContent = t("connect");
    btn.className = "primary";
    simBtn.textContent = t("stop_demo");
  } else {
    pill.innerHTML = `<span class="dot"></span>${t("disconnected")}`;
    pill.className = "pill offline";
    btn.textContent = t("connect");
    btn.className = "primary";
    simBtn.textContent = t("demo");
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
  addUpdate(t("ev_disconnected"), "warn");
}

async function connectSerial() {
  if (simTimer) stopSimulator();
  if (!("serial" in navigator)) {
    alert(t("browser_warn"));
    return;
  }
  try {
    port = await navigator.serial.requestPort();
    await port.open({ baudRate: 115200 });
    setConnUI("serial");
    addUpdate(t("ev_connected"), "ok");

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
        if (line.startsWith("{") && line.endsWith("}")) {
          try { renderTelemetry(JSON.parse(line)); } catch {}
        }
      }
    }
  } catch (err) {
    if (err.name === "NotFoundError") return;
    addUpdate(t("ev_busy"), "crit");
    await disconnectSerial();
  }
}

if ("serial" in navigator) {
  navigator.serial.addEventListener("disconnect", (e) => {
    if (port && e.target === port) disconnectSerial();
  });
}

// ---------------- LIVE DEMO SIMULATOR ----------------
function stopSimulator() {
  clearInterval(simTimer);
  simTimer = null;
  setConnUI("off");
}

function startSimulator() {
  if (port) disconnectSerial();
  const cfg = CROP_PARAMS[simCrop] || CROP_PARAMS.Tomato;
  simState = { seq: 1, temp: 26.8, voc: 110, baseHrs: cfg.base };
  setConnUI("sim");
  addUpdate(t("ev_demo_start"), "ok");

  simTimer = setInterval(() => {
    const p = CROP_PARAMS[simCrop] || CROP_PARAMS.Tomato;
    simState.temp = Math.min(39.0, simState.temp + (Math.random() * 0.35 - 0.08));
    simState.voc = Math.min(320, Math.round(simState.voc + (Math.random() * 6 - 1.5)));
    const shock = Math.random() < 0.07 ? +(1.5 + Math.random() * 0.9).toFixed(2) : +(Math.random() * 0.16).toFixed(2);
    const q10Raw = Math.pow(p.q10, (simState.temp - p.tRef) / 10.0);
    const q10Clamped = Math.max(0.3, Math.min(8.0, q10Raw));
    const vocFactor = simState.voc > 150 ? 1 + ((simState.voc - 150) / 350) * 0.8 : 1;
    const rate = +(q10Clamped * vocFactor).toFixed(2);

    simState.baseHrs = Math.max(0, simState.baseHrs - rate * 0.28 - (shock > p.maxShock ? 1.5 : 0));
    const rul = simState.baseHrs / rate;
    const fresh = (simState.baseHrs / p.base) * 100;
    const status =
      rul < 12 || fresh < 30 || simState.voc >= p.maxVoc || shock >= p.maxShock
        ? "CRITICAL"
        : rul < 30 || fresh < 60 || rate >= 2.5
        ? "WARN"
        : "SAFE";

    renderTelemetry({
      crop: simCrop,
      z1_online: true,
      seq: simState.seq++,
      z1_temp: +simState.temp.toFixed(2),
      z1_hum: +(72 + Math.random() * 4).toFixed(2),
      z1_pres: 1009.4,
      z1_voc: simState.voc,
      z1_shock: shock,
      z1_bat_v: 3.96,
      z1_bat_pct: 78,
      z2_valid: true,
      z2_temp: 26.2,
      z2_hum: 64.0,
      q10_rate: rate,
      rul_hours: +rul.toFixed(2),
      freshness_pct: +fresh.toFixed(1),
      status,
      muted: false
    });
  }, 1000);
}

// ---------------- BUTTONS ----------------
$("btnConnect").addEventListener("click", () => (port ? disconnectSerial() : connectSerial()));
$("btnSim").addEventListener("click", () => (simTimer ? stopSimulator() : startSimulator()));
$("btnSyncNow").addEventListener("click", () => syncToCloud(true));
$("btnClear").addEventListener("click", () => {
  history.length = 0;
  csvRows.length = 0;
  lastData = null;
  $("updatesFeed").innerHTML = "";
  clearQueue();
  drawCharts();
  addUpdate(t("ev_cleared"));
});
$("btnExport").addEventListener("click", () => {
  if (!csvRows.length) return alert(t("waiting_chart"));
  const headers = Object.keys(csvRows[0]);
  const lines = [
    headers.join(","),
    ...csvRows.map((r) => headers.map((h) => JSON.stringify(r[h] ?? "")).join(","))
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `lifechain_shipment_${Date.now()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
});

// Boot UI
applyLanguage(currentLang);
addUpdate(t("ev_ready"), "ok");
