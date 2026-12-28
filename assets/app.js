/* 越南食单 · 公共逻辑：状态、主题、星野、搜索、相册接口 */
window.APP = (function () {
  "use strict";

  var KEY = "hn-food-v2";
  var OLD = "hanoi-food-v1";
  var MEDIA = window.matchMedia("(prefers-color-scheme: dark)");

  /* 云同步：默认用公共 Worker；uid = sha256(密码)，每人一个命名空间 */
  var DEFAULT_API = "https://vietnam-eats-api.saobi203086.workers.dev";
  function getCfg(k) {
    try { return localStorage.getItem(k) || ""; } catch (e) { return ""; }
  }
  var apiBase = (getCfg("hn-api") || DEFAULT_API).replace(/\/+$/, "");
  var apiKey = getCfg("hn-key");
  var uid = getCfg("hn-uid");

  /* 带 ?u=<同步码> 打开就直接登录，登录后把参数从地址栏抹掉 */
  (function () {
    try {
      var m = /(?:^|[?&#])u=([a-f0-9]{16,64})/i.exec(location.search + location.hash);
      if (m) {
        uid = m[1].toLowerCase();
        localStorage.setItem("hn-uid", uid);
        if (history.replaceState) {
          history.replaceState(null, "", location.pathname + location.hash.replace(/[?&#]?u=[a-f0-9]{16,64}/i, ""));
        }
      }
    } catch (e) {}
  })();
  /* 登录了走云端 Worker，没登录就走本机相对路径（node server 或 404 降级） */
  function api(path) { return uid ? apiBase + path : path; }
  function apiHeaders(extra) {
    var h = extra || {};
    if (uid) {
      h["X-User"] = uid;
      if (apiKey) h["X-Key"] = apiKey;
    }
    return h;
  }
  function hasCloud() { return !!uid; }
  function setApi(base) {
    try { localStorage.setItem("hn-api", (base || DEFAULT_API).replace(/\/+$/, "")); } catch (e) {}
    apiBase = (base || DEFAULT_API).replace(/\/+$/, "");
  }
  function setApiKey(key) {
    apiKey = String(key || "").trim();
    try {
      if (apiKey) localStorage.setItem("hn-key", apiKey);
      else localStorage.removeItem("hn-key");
    } catch (e) {}
  }
  /* 把密码变成一串固定长度的 id，密码本身不落盘 */
  function passwordId(pw) {
    var enc = new TextEncoder().encode("vn-eats|" + pw);
    return crypto.subtle.digest("SHA-256", enc).then(function (buf) {
      var hex = Array.prototype.map.call(new Uint8Array(buf), function (b) {
        return ("0" + b.toString(16)).slice(-2);
      }).join("");
      return hex.slice(0, 40);
    });
  }
  function setPassword(pw) {
    return passwordId(pw).then(function (nextUid) {
      uid = nextUid;
      try { localStorage.setItem("hn-uid", uid); } catch (e) {}
      serverOk = false;
      return uid;
    });
  }
  function signOut() {
    uid = "";
    try { localStorage.removeItem("hn-uid"); } catch (e) {}
    serverOk = false;
  }
  /* 直接粘贴同步码（就是 uid），不需要密码 */
  function setUid(code) {
    var c = String(code || "").trim().toLowerCase();
    if (!/^[a-f0-9]{16,64}$/.test(c)) return Promise.reject(new Error("bad code"));
    uid = c;
    try { localStorage.setItem("hn-uid", c); } catch (e) {}
    serverOk = false;
    return Promise.resolve(c);
  }

  var state = {
    eaten: {},
    uneaten: {},
    wanted: {},
    notes: {},
    journal: {},
    custom: [],
    filter: "all",
    region: "all",
    mode: "grid",
    when: "all",
    rank: {},
    sort: "default",
    target: "2026-12-15"
  };
  var photos = {};          // id -> [url]
  var photosReady = false;

  /* ── 存储 ── */
  function readStore(k) {
    try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; }
  }
  function load() {
    var o = readStore(KEY);
    if (!o) o = readStore(OLD);
    if (o && typeof o === "object") {
      if (o.eaten && typeof o.eaten === "object") state.eaten = o.eaten;
      if (o.uneaten && typeof o.uneaten === "object") state.uneaten = o.uneaten;
      if (o.wanted && typeof o.wanted === "object") state.wanted = o.wanted;
      if (o.notes && typeof o.notes === "object") state.notes = o.notes;
      if (o.journal && typeof o.journal === "object") state.journal = o.journal;
      if (Number.isFinite(o.updatedAt)) state.updatedAt = o.updatedAt;
      if (Array.isArray(o.custom)) state.custom = o.custom;
      if (typeof o.filter === "string") state.filter = o.filter;
      if (typeof o.region === "string") state.region = o.region;
      if (typeof o.mode === "string") state.mode = o.mode;
      if (typeof o.when === "string") state.when = o.when;
      if (o.rank && typeof o.rank === "object") state.rank = o.rank;
      if (typeof o.sort === "string") state.sort = o.sort;
      if (typeof o.target === "string" && /^\d{4}-\d{2}-\d{2}$/.test(o.target)) state.target = o.target;
    }
  }
  var t = null;
  function pushState() {
    if (!serverOk) return Promise.resolve(false);
    try {
      return fetch(api("/api/state"), {
        method: "POST",
        headers: apiHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify(state)
      }).then(function (r) { return r.ok; }).catch(function () { return false; });
    } catch (e) { return Promise.resolve(false); }
  }
  function save() {
    state.updatedAt = Date.now();
    clearTimeout(t);
    t = setTimeout(function () {
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
      pushState();
    }, 180);
  }
  function saveNow() {
    state.updatedAt = Date.now();
    clearTimeout(t);
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    pushState();
  }

  /* 有服务端时，用磁盘上的 state.json 和浏览器里的对一下，新的赢 */
  function pullState() {
    if (!serverOk) return Promise.resolve();
    return fetch(api("/api/state"), { cache: "no-store", headers: apiHeaders() })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (remote) {
        if (!remote || !remote.eaten) {
          return pushState();
        }
        var lt = state.updatedAt || 0, rt = remote.updatedAt || 0;
        if (rt > lt) {
          state.eaten = remote.eaten || {};
          state.uneaten = remote.uneaten || {};
          state.wanted = remote.wanted || {};
          state.notes = remote.notes || {};
          state.journal = remote.journal || {};
          state.rank = remote.rank || {};
          state.custom = remote.custom || [];
          if (remote.target) state.target = remote.target;
          state.updatedAt = rt;
          try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
        } else if (lt > rt) {
          return pushState();
        }
      })
      .catch(function () {});
  }

  /* ── 数据 ── */
  function allItems() { return window.HN.ITEMS.concat(state.custom); }
  function byId(id) {
    var a = allItems();
    for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i];
    return null;
  }
  function catName(k) { return I18N.catName(k); }
  function nameOf(it) { return I18N.nameOf(it); }
  function areaOf(it) { return I18N.areaOf(it); }
  function tipOf(it) { return I18N.tipOf(it); }
  function shopOf(it) { return I18N.shopOf(it); }
  function badgeOf(it) { return I18N.badgeOf(it); }
  function priceOf(it) { return I18N.priceOf(it); }
  /* 已吃判定：手动勾过就听手动的；没动过的，有照片就算吃过 */
  function isEaten(id) {
    if (state.eaten[id]) return true;
    if (state.uneaten[id]) return false;
    return !!photoOf(id);
  }
  function setEaten(id, on) {
    if (on) {
      delete state.uneaten[id];
      state.eaten[id] = Date.now();
    } else {
      delete state.eaten[id];
      state.uneaten[id] = true;
    }
  }
  function doneCount() {
    var n = 0, a = allItems();
    for (var i = 0; i < a.length; i++) if (isEaten(a[i].id)) n++;
    return n;
  }

  /* 侧栏进度轴：填充和游标一起走 */
  function setAxis(done, total) {
    var pct = total ? (done / total * 100) : 0;
    var s = pct.toFixed(1) + "%";
    var fill = document.getElementById("axisFill");
    var dot = document.getElementById("axisDot");
    var dn = document.getElementById("axisDone");
    var tt = document.getElementById("axisTotal");
    if (fill) fill.style.width = s;
    if (dot) dot.style.left = s;
    if (dn) dn.textContent = done;
    if (tt) tt.textContent = I18N.tf("共 {0} 样", total);
  }

  /* ── 主题 ── */
  function applyTheme(mode) {
    document.documentElement.setAttribute("data-theme", mode);
    var b = document.getElementById("themeBtn");
    if (b) b.setAttribute("aria-label", I18N.t(mode === "dark" ? "切换到浅色" : "切换到深色"));
    if (b) b.dataset.mode = mode;
  }
  function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem("hn-theme"); } catch (e) {}
    applyTheme(saved || (MEDIA.matches ? "dark" : "light"));
    if (MEDIA.addEventListener) {
      MEDIA.addEventListener("change", function (e) {
        var s = null;
        try { s = localStorage.getItem("hn-theme"); } catch (err) {}
        if (!s) applyTheme(e.matches ? "dark" : "light");
      });
    }
    var btn = document.getElementById("themeBtn");
    if (btn) btn.addEventListener("click", function () {
      var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try { localStorage.setItem("hn-theme", next); } catch (e) {}
    });
  }

  /* ── 星野：只画一次，滚动时用 transform 做视差，不再每帧重绘 ── */
  function initSky() {
    var cv = document.getElementById("sky");
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var stars = [], w = 0, h = 0;

    function isDark() { return document.documentElement.getAttribute("data-theme") !== "light"; }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      var dark = isDark();
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = dark
          ? "rgba(255,248,230," + s.a + ")"
          : "rgba(26,23,18," + (s.a * 0.5) + ")";
        ctx.fill();
      }
    }

    function resize() {
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(70, (w * h) / 26000));
      stars = [];
      for (var i = 0; i < n; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.3 + 0.25,
          a: Math.random() * 0.55 + 0.15
        });
      }
      draw();
    }

    var rt = null;
    window.addEventListener("resize", function () {
      clearTimeout(rt);
      rt = setTimeout(resize, 220);
    });

    resize();
    document.getElementById("themeBtn") && document.getElementById("themeBtn")
      .addEventListener("click", function () { setTimeout(draw, 30); });
  }

  /* ── 提示 ── */
  var toastEl = null, toastT = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove("show"); }, 2200);
  }

  /* ── 灯箱 ── */
  function openLightbox(src, alt) {
    var lb = document.getElementById("lightbox");
    if (!lb) {
      lb = document.createElement("div");
      lb.id = "lightbox";
      lb.className = "lightbox";
      lb.innerHTML = '<button class="lb-x" aria-label="' + I18N.t("关闭") + '">×</button><img alt="">';
      document.body.appendChild(lb);
      lb.addEventListener("click", function (e) {
        if (e.target === lb || e.target.classList.contains("lb-x")) closeLightbox();
      });
    }
    lb.querySelector("img").src = src;
    lb.querySelector("img").alt = alt || "";
    lb.classList.add("open");
  }
  function closeLightbox() {
    var lb = document.getElementById("lightbox");
    if (lb) lb.classList.remove("open");
  }

  /* ── 相册接口 ── */
  /* ── 照片：本地优先（IndexedDB），有服务端时也读服务端 ── */
  var DB_NAME = "vnfood", DB_VER = 1, dbP = null;
  var urlCache = {};   // key -> {url, thumbUrl}
  var thumbMap = {};   // url -> thumbUrl
  var entries = {};    // id -> [{url, thumb, source, key, name, ts}]
  var serverOk = false; // 上次探测：本地服务在不在
  var flushInFlight = false;

  function openDB() {
    if (dbP) return dbP;
    dbP = new Promise(function (resolve) {
      if (!window.indexedDB) return resolve(null);
      var req = indexedDB.open(DB_NAME, DB_VER);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains("photos")) {
          var s = db.createObjectStore("photos", { keyPath: "key" });
          s.createIndex("id", "id", { unique: false });
        }
        if (!db.objectStoreNames.contains("meta")) {
          db.createObjectStore("meta", { keyPath: "k" });
        }
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { resolve(null); };
    });
    return dbP;
  }
  function dbAll(store) {
    return openDB().then(function (db) {
      if (!db) return [];
      return new Promise(function (resolve) {
        try {
          var r = db.transaction(store, "readonly").objectStore(store).getAll();
          r.onsuccess = function () { resolve(r.result || []); };
          r.onerror = function () { resolve([]); };
        } catch (e) { resolve([]); }
      });
    });
  }
  function dbPut(store, rec) {
    return openDB().then(function (db) {
      if (!db) return false;
      return new Promise(function (resolve) {
        try {
          var r = db.transaction(store, "readwrite").objectStore(store).put(rec);
          r.onsuccess = function () { resolve(true); };
          r.onerror = function () { resolve(false); };
        } catch (e) { resolve(false); }
      });
    });
  }
  function dbDel(store, key) {
    return openDB().then(function (db) {
      if (!db) return false;
      return new Promise(function (resolve) {
        try {
          var r = db.transaction(store, "readwrite").objectStore(store).delete(key);
          r.onsuccess = function () { resolve(true); };
          r.onerror = function () { resolve(false); };
        } catch (e) { resolve(false); }
      });
    });
  }

  /* 浏览器存储不可靠时也别把页面卡死 */
  function withTimeout(p, ms, fallback) {
    return new Promise(function (resolve) {
      var done = false;
      var t = setTimeout(function () { if (!done) { done = true; resolve(fallback); } }, ms);
      p.then(function (v) { if (!done) { done = true; clearTimeout(t); resolve(v); } },
             function () { if (!done) { done = true; clearTimeout(t); resolve(fallback); } });
    });
  }

  function loadLocal() {
    return Promise.all([
      withTimeout(dbAll("photos"), 1800, []),
      withTimeout(dbAll("meta"), 1800, [])
    ]).then(function (r) {
      var recs = r[0], metas = r[1], covers = {};
      metas.forEach(function (m) {
        if (m && typeof m.k === "string" && m.k.indexOf("cover:") === 0) covers[m.k.slice(6)] = m.v;
      });
      var byId = {};
      recs.forEach(function (rec) {
        if (!rec || !rec.blob) return;
        if (rec.owner && uid && rec.owner !== uid) return;
        if (!byId[rec.id]) byId[rec.id] = [];
        byId[rec.id].push(rec);
      });
      var out = {};
      Object.keys(byId).forEach(function (id) {
        var list = byId[id].slice().sort(function (a, b) { return (a.ts || 0) - (b.ts || 0); });
        var cv = covers[id];
        if (cv) {
          for (var k = 0; k < list.length; k++) {
            if (list[k].key === cv && k > 0) { list.unshift(list.splice(k, 1)[0]); break; }
          }
        }
        out[id] = list.map(function (rec) {
          var c = urlCache[rec.key];
          if (!c) {
            var t = null;
            try { t = rec.thumb ? URL.createObjectURL(rec.thumb) : null; } catch (e) {}
            c = { url: URL.createObjectURL(rec.blob), thumbUrl: t };
            urlCache[rec.key] = c;
          }
          return {
            url: c.url, thumb: c.thumbUrl || c.url,
            source: "local", key: rec.key, name: rec.key, ts: rec.ts
          };
        });
      });
      return out;
    });
  }

  function loadServer() {
    return fetch(api("/api/photos"), { cache: "no-store", headers: apiHeaders() })
      .then(function (r) {
        serverOk = r.ok;
        return r.ok ? r.json() : null;
      })
      .then(function (j) {
        var out = {};
        if (!j || !j.photos) return out;
        Object.keys(j.photos).forEach(function (id) {
          out[id] = (j.photos[id] || []).map(function (u) {
            var name = u.split("?")[0].split("/").pop();
            try { name = decodeURIComponent(name); } catch (e) {}
            return {
              url: u, thumb: u.replace("/images/", "/images/thumbs/"),
                source: "server", name: name, ts: photoTime(name)
            };
          });
        });
        return out;
      })
      .catch(function () { serverOk = false; return {}; });
  }

  function loadPhotos() {
    return Promise.all([loadServer(), loadLocal()]).then(function (r) {
      var server = r[0], local = r[1];
      entries = {};
      photos = {};
      thumbMap = {};
      Object.keys(server).forEach(function (id) { entries[id] = server[id].slice(); });
      Object.keys(local).forEach(function (id) {
        entries[id] = (entries[id] || []).concat(local[id]);
      });
      Object.keys(entries).forEach(function (id) {
        photos[id] = entries[id].map(function (e) {
          thumbMap[e.url] = e.thumb;
          return e.url;
        });
      });
      photosReady = true;
      return photos;
    });
  }

  function photoOf(id) {
    var a = entries[id];
    return (a && a.length) ? a[0].url : null;
  }
  function photoEntries(id) { return entries[id] || []; }

  /* 新上传的文件名包含时间戳，手动命名的照片可能没有日期。 */
  function photoTime(name) {
    var m = /__([a-z0-9]{8,10})\.jpg$/i.exec(name || "");
    if (!m) return 0;
    var ts = parseInt(m[1], 36);
    return ts >= 1577836800000 && ts <= Date.now() + 86400000 ? ts : 0;
  }

  /* 卡片和相册走缩略图，抽屉和灯箱才加载原图 */
  function thumb(url) {
    if (!url) return url;
    return thumbMap[url] || url.replace("/images/", "/images/thumbs/");
  }

  function postBlob(url, blob) {
    var ctrl = null, timer = null;
    var opts = {
      method: "POST",
      headers: apiHeaders({ "Content-Type": "image/jpeg" }),
      body: blob
    };
    if (window.AbortController) {
      ctrl = new AbortController();
      opts.signal = ctrl.signal;
      timer = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, 8000);
    }
    return fetch(url, opts).then(function (r) {
      clearTimeout(timer);
      return r.ok;
    }).catch(function () {
      clearTimeout(timer);
      return false;
    });
  }

  function saveLocal(id, big, small, pending) {
    var name = id + "__" + Date.now().toString(36) + ".jpg";
    return withTimeout(dbPut("photos", {
      key: name, id: id, ts: Date.now(), blob: big, thumb: small,
      pending: !!pending, owner: pending && uid ? uid : ""
    }), 3000, false)
      .then(function (ok) {
        if (!ok) throw new Error("storage");
        return { where: "local", name: name, pending: !!pending };
      });
  }

  /* 图片加工：等比裁切填满 + 白边，出大图和缩略图 */
  function frameCanvas(img, W, H, M) {
    var c = document.createElement("canvas");
    c.width = W; c.height = H;
    var g = c.getContext("2d");
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, W, H);
    var aw = W - 2 * M, ah = H - 2 * M;
    var s = Math.max(aw / img.width, ah / img.height);
    var dw = img.width * s, dh = img.height * s;
    g.save();
    g.beginPath(); g.rect(M, M, aw, ah); g.clip();
    g.drawImage(img, M + (aw - dw) / 2, M + (ah - dh) / 2, dw, dh);
    g.restore();
    return c;
  }
  function toBlobP(canvas, q) {
    return new Promise(function (r) { canvas.toBlob(r, "image/jpeg", q); });
  }
  function processImage(file) {
    if (!file || typeof file.size !== "number") return Promise.reject(new Error("no-file"));
    if (file.size > 25 * 1024 * 1024) return Promise.reject(new Error("file-too-large"));
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        URL.revokeObjectURL(url);
        try {
          var big = frameCanvas(img, 1600, 1200, 72);
          var small = frameCanvas(img, 480, 360, 22);
          Promise.all([toBlobP(big, 0.85), toBlobP(small, 0.82)])
            .then(function (b) {
              if (!b[0] || !b[1]) return reject(new Error(I18N.t("转换失败")));
              resolve({ big: b[0], small: b[1] });
            })
            .catch(reject);
        } catch (e) { reject(e); }
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error(I18N.t("这张图读不了"))); };
      img.src = url;
    });
  }

  /* 联网后把待传的照片补上去 */
  function flushPending() {
    if (!hasCloud() || flushInFlight) return Promise.resolve(0);
    flushInFlight = true;
    return fetch(api("/api/photos"), { cache: "no-store", headers: apiHeaders() })
      .then(function (r) { return r.ok; })
      .catch(function () { return false; })
      .then(function (ok) {
        if (!ok) return 0;
        serverOk = true;
        return dbAll("photos").then(function (recs) {
          var todo = (recs || []).filter(function (r) {
            if (!r || !r.blob || (r.owner && r.owner !== uid)) return false;
            return !!r.pending || !r.owner;
          });
          var done = 0;
          return todo.reduce(function (chain, rec) {
            return chain.then(function () {
              return postBlob(api("/api/photos?name=" + encodeURIComponent(rec.key)), rec.blob)
                .then(function (sent) {
                  if (!sent) return;
                  var t = rec.thumb
                    ? postBlob(api("/api/thumbs?name=" + encodeURIComponent(rec.key)), rec.thumb)
                    : Promise.resolve(true);
                  return t.then(function () { return dbDel("photos", rec.key); })
                          .then(function () {
                            done++;
                            if (urlCache[rec.key]) {
                              try { URL.revokeObjectURL(urlCache[rec.key].url); } catch (e) {}
                              if (urlCache[rec.key].thumbUrl) { try { URL.revokeObjectURL(urlCache[rec.key].thumbUrl); } catch (e) {} }
                              delete urlCache[rec.key];
                            }
                          });
                });
            });
          }, Promise.resolve()).then(function () { return done; });
        });
      })
      .then(function (n) {
        if (n > 0) {
          try { window.dispatchEvent(new CustomEvent("hn-synced", { detail: { n: n } })); } catch (e) {}
          toast(I18N.tf("{0} 张照片补传好了", n));
        }
        flushInFlight = false;
        return n;
      })
      .catch(function () {
        flushInFlight = false;
        return 0;
      });
  }

  /* 有服务端就写进 images/，没有就存进这台设备的浏览器 */
  function addPhoto(id, big, small) {
    if (!hasCloud()) return saveLocal(id, big, small, false);
    if (!serverOk) return saveLocal(id, big, small, true);
    var name = id + "__" + Date.now().toString(36) + ".jpg";
    return postBlob(api("/api/photos?name=" + encodeURIComponent(name)), big).then(function (ok) {
      if (!ok) return saveLocal(id, big, small, true);
      return postBlob(api("/api/thumbs?name=" + encodeURIComponent(name)), small)
        .catch(function () {})
        .then(function () { return { where: "server", name: name }; });
    });
  }

  function deleteByUrl(url) {
    var hit = null;
    Object.keys(entries).forEach(function (id) {
      entries[id].forEach(function (e) { if (e.url === url) hit = { id: id, e: e }; });
    });
    if (!hit) return Promise.resolve(false);
    var e = hit.e;
    if (e.source === "server") {
      return fetch(api("/api/photos?name=" + encodeURIComponent(e.name)), { method: "DELETE", headers: apiHeaders() })
        .then(function (r) { return r.ok; }).catch(function () { return false; });
    }
    return withTimeout(dbDel("photos", e.key), 3000, false).then(function (ok) {
      var c = urlCache[e.key];
      if (c) {
        try { URL.revokeObjectURL(c.url); } catch (err) {}
        if (c.thumbUrl) { try { URL.revokeObjectURL(c.thumbUrl); } catch (err) {} }
        delete urlCache[e.key];
      }
      return ok;
    });
  }

  function coverByUrl(id, url) {
    var e = (entries[id] || []).filter(function (x) { return x.url === url; })[0];
    if (!e) return Promise.resolve(false);
    if (e.source === "server") {
      return fetch(api("/api/cover?name=" + encodeURIComponent(e.name)), { method: "POST", headers: apiHeaders() })
        .then(function (r) { return r.ok; }).catch(function () { return false; });
    }
    return withTimeout(dbPut("meta", { k: "cover:" + id, v: e.key }), 3000, false);
  }

  function allPhotos() {
    var out = [];
    Object.keys(entries).forEach(function (id) {
      entries[id].forEach(function (e) { out.push({ id: id, url: e.url, ts: e.ts || 0 }); });
    });
    return out;
  }

  /* ── 搜索 ── */
  function searchItems(q) {
    q = (q || "").trim();
    if (!q) return [];
    var norm = function (s) {
      return (s || "").toLowerCase()
        .normalize("NFD").replace(/[̀-ͯ]/g, "")
        .replace(/đ/g, "d").replace(/\s+/g, " ").trim();
    };
    var nq = norm(q), compactQ = nq.replace(/\s/g, "");
    return allItems().map(function (it, index) {
      var fields = [
        { value: it.vn, weight: 0 },
        { value: I18N.nameOf(it), weight: 1 },
        { value: it.zh, weight: 1 },
        { value: I18N.areaOf(it), weight: 2 },
        { value: it.area, weight: 2 },
        { value: I18N.shopOf(it), weight: 3 },
        { value: it.shop, weight: 3 },
        { value: I18N.tipOf(it), weight: 4 },
        { value: it.tip, weight: 4 }
      ];
      var score = Infinity;
      fields.forEach(function (field) {
        if (!field.value) return;
        var value = norm(field.value);
        var compact = value.replace(/\s/g, "");
        if (value === nq || compact === compactQ) score = Math.min(score, field.weight);
        else if (value.indexOf(nq) === 0 || compact.indexOf(compactQ) === 0) {
          score = Math.min(score, 10 + field.weight);
        } else if (value.indexOf(nq) > -1 || compact.indexOf(compactQ) > -1) {
          score = Math.min(score, 20 + field.weight);
        }
      });
      return { item: it, index: index, score: score };
    }).filter(function (hit) {
      return hit.score < Infinity;
    }).sort(function (a, b) {
      return a.score - b.score || a.index - b.index;
    }).slice(0, 7).map(function (hit) {
      return hit.item;
    });
  }

  function mountSearch(input, opts) {
    opts = opts || {};
    var box = document.createElement("div");
    box.className = "suggest hidden";
    box.id = (input.id || "search") + "-suggest";
    box.setAttribute("role", "listbox");
    input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("aria-controls", box.id);
    input.setAttribute("aria-expanded", "false");
    input.parentNode.appendChild(box);
    var active = -1, results = [];

    function render(list) {
      results = list;
      active = -1;
      input.setAttribute("aria-expanded", "true");
      input.removeAttribute("aria-activedescendant");
      box.textContent = "";
      if (!list.length) {
        var e = document.createElement("div");
        e.className = "empty";
        e.textContent = I18N.t("没找到。换个词试试，或直接翻食单。");
        box.appendChild(e);
      } else {
        list.forEach(function (it, i) {
          var b = document.createElement("button");
          b.type = "button";
          b.dataset.i = i;
          b.id = box.id + "-" + i;
          b.setAttribute("role", "option");
          var v = document.createElement("span"); v.className = "sv"; v.textContent = it.vn;
          var z = document.createElement("span"); z.className = "sz"; z.textContent = I18N.nameOf(it);
          b.appendChild(v); b.appendChild(z);
          b.addEventListener("click", function () { pick(it); });
          box.appendChild(b);
        });
      }
      box.classList.remove("hidden");
    }
    function hide() {
      box.classList.add("hidden");
      input.setAttribute("aria-expanded", "false");
      input.removeAttribute("aria-activedescendant");
      active = -1;
    }
    function pick(it) {
      hide(); input.value = "";
      if (opts.onPick) opts.onPick(it);
    }
    function move(d) {
      if (!results.length) return;
      active = (active + d + results.length) % results.length;
      Array.prototype.forEach.call(box.children, function (c, i) {
        if (c.dataset) c.setAttribute("aria-selected", i === active ? "true" : "false");
      });
      if (results[active]) input.setAttribute("aria-activedescendant", box.id + "-" + active);
    }
    input.addEventListener("input", function () {
      var q = input.value.trim();
      if (!q) { hide(); return; }
      render(searchItems(q));
    });
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
      else if (e.key === "Enter") {
        e.preventDefault();
        if (active > -1 && results[active]) pick(results[active]);
        else if (results.length) pick(results[0]);
      } else if (e.key === "Escape") { hide(); input.blur(); }
    });
    document.addEventListener("click", function (e) {
      if (!box.contains(e.target) && e.target !== input) hide();
    });
    return { hide: hide };
  }

  /* ── 杂项 ── */
  function daysLeft() {
    var d = new Date(state.target + "T00:00:00");
    if (isNaN(d.getTime())) return null;
    var n = new Date(); n.setHours(0, 0, 0, 0);
    return Math.round((d - n) / 86400000);
  }
  function ago(ts) {
    var s = Math.floor((Date.now() - ts) / 1000);
    if (s < 60) return I18N.t("刚刚");
    if (s < 3600) return I18N.tf("{0} 分钟前", Math.floor(s / 60));
    if (s < 86400) return I18N.tf("{0} 小时前", Math.floor(s / 3600));
    var d = Math.floor(s / 86400);
    return d === 1 ? I18N.t("昨天") : I18N.tf("{0} 天前", d);
  }
  function safeName(s) { return (s || "").replace(/[<>&"]/g, ""); }

  /* ── 登录入口：顶栏下方一条通栏 + 密码弹窗 ── */
  function mountAuth() {
    var bar = document.querySelector(".topbar");
    if (!bar) return;
    /* 传图页有自己的云同步面板，别叠两条 */
    if (document.getElementById("cloudBox")) return;

    var strip = document.createElement("div");
    strip.className = "authbar" + (uid ? " on" : "");
    strip.innerHTML =
      '<span class="msg"></span>' +
      '<button type="button" class="act"></button>';
    if (document.body.classList.contains("home")) bar.parentNode.insertBefore(strip, bar.nextSibling);
    else bar.insertBefore(strip, document.getElementById("themeBtn") || null);

    var msg = strip.querySelector(".msg");
    var act = strip.querySelector(".act");

    function paint() {
      if (uid) {
        strip.classList.add("on");
        msg.textContent = I18N.tf("已登录 · 同步码 {0}…", uid.slice(0, 8));
        act.textContent = I18N.t("退出");
        act.title = msg.textContent;
      } else {
        strip.classList.remove("on");
        msg.textContent = I18N.t("还没登录，现在只存在这台设备");
        act.textContent = I18N.t("登录同步");
      }
    }
    paint();

    var wrap = document.createElement("div");
    wrap.className = "authwrap";
    wrap.innerHTML =
      '<div class="authbox">' +
      '<button class="x" type="button" aria-label="' + I18N.t("关闭") + '">×</button>' +
      '<h2>' + I18N.t("进入你的食单") + '</h2>' +
      '<p>' + I18N.t("输入同步密码，回到自己的照片和打卡。首次使用可在「手机传图」页生成随机密码；同步码不要分享给别人。") + '</p>' +
      '<input type="password" id="authPw" placeholder="' + I18N.t("密码（至少 4 位）") + '" autocomplete="current-password">' +
      '<button class="go" type="button">' + I18N.t("进入") + '</button>' +
      '<p class="err"></p>' +
      '</div>';
    document.body.appendChild(wrap);

    var input = wrap.querySelector("#authPw");
    var err = wrap.querySelector(".err");

    function open() {
      wrap.classList.add("open");
      setTimeout(function () { input.focus(); }, 50);
    }
    function close() {
      wrap.classList.remove("open");
      err.textContent = "";
      input.value = "";
    }
    function submit() {
      var pw = input.value.trim();
      if (pw.length < 4) { err.textContent = I18N.t("至少 4 位"); return; }
      if (!window.crypto || !crypto.subtle) { err.textContent = I18N.t("这个浏览器不支持加密"); return; }
      err.textContent = I18N.t("正在进入…");
      setPassword(pw).then(function () { location.reload(); })
        .catch(function (e) { err.textContent = I18N.t("失败：") + (e && e.message); });
    }

    act.addEventListener("click", function () {
      if (uid) { signOut(); location.reload(); }
      else open();
    });
    wrap.querySelector(".x").addEventListener("click", close);
    wrap.querySelector(".go").addEventListener("click", submit);
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") submit(); });
    wrap.addEventListener("click", function (e) { if (e.target === wrap) close(); });
  }

  /* ── 手机底部导航 ── */
  function mountTabs() {
    var path = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    var TABS = [
      { href: "index.html", label: I18N.t("首页"),
        icon: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20h13V9.5"/>' },
      { href: "plan.html#list", label: I18N.t("探索"),
        icon: '<path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>' },
      { href: "plan.html#routes", label: I18N.t("路线"),
        icon: '<circle cx="5" cy="18" r="2"/><circle cx="19" cy="5" r="2"/><path d="M7 18h8a4 4 0 0 0 0-8H9a3 3 0 0 1 0-6h8"/>' },
      { href: "plan.html#album", label: I18N.t("日记"),
        icon: '<path d="M5 4h13a2 2 0 0 1 2 2v14H6a2 2 0 0 1-2-2V6a2 2 0 0 1 1-2zM8 4v16M11 9h5M11 13h5"/>' }
    ];
    var bar = document.createElement("nav");
    bar.className = "tabbar";
    bar.setAttribute("aria-label", I18N.t("主导航"));
    TABS.forEach(function (t) {
      var a = document.createElement("a");
      a.href = t.href;
      a.dataset.href = t.href;
      a.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" ' +
        'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + t.icon + "</svg>" +
        "<span>" + t.label + "</span>";
      bar.appendChild(a);
    });
    document.body.appendChild(bar);
    var top = document.querySelector(".topbar");
    var nav = null;
    if (!document.body.classList.contains("home")) {
      nav = document.createElement("nav");
      nav.className = "travel-nav";
      nav.setAttribute("aria-label", I18N.t("主导航"));
      TABS.forEach(function (t) {
        var a = document.createElement("a");
        a.href = t.href; a.dataset.href = t.href; a.textContent = t.label;
        nav.appendChild(a);
      });
      if (top) top.insertBefore(nav, top.querySelector(".spacer"));
    }
    function updateNav() {
      var hash = location.hash || "#list";
      var current = path === "index.html" || !path ? "index.html" :
        path === "upload.html" || hash === "#album" ? "plan.html#album" :
        hash === "#routes" || hash.indexOf("#route-") === 0 ? "plan.html#routes" : "plan.html#list";
      [bar, nav].forEach(function (n) {
        if (!n) return;
        Array.prototype.forEach.call(n.querySelectorAll("a"), function (a) {
          var on = a.dataset.href === current;
          a.classList.toggle("on", on);
          if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
        });
      });
    }
    updateNav();
    window.addEventListener("hashchange", updateNav);
  }

  /* 为没有照片的菜品绘制分类插画。 */
  function dishArt(cat, id) {
    var paths = {
      noodle: '<path d="M22 47q28 32 56 0H22zM26 43q24-11 48 0M31 39q6-10 13 0t13 0 13 0M56 35 82 15M61 37 87 20"/>',
      rice: '<path d="M20 49q30 26 60 0H20zM28 45q5-22 22-22t22 22M34 39l5-3m7-7 4 3m7 5 5-2"/>',
      snack: '<path d="M22 51 51 24l27 22-29 24zM29 48l22 17m-13-27 23 17m-15-25 24 17"/>',
      drink: '<path d="M33 24h31l-4 42H37zM34 34h29M46 23l8-13h13M41 43q8 7 16 0"/>',
      sweet: '<path d="M20 49q30 26 60 0H20zM29 43q3-12 11-10 1-13 12-14 10 3 12 15 10-1 14 10M39 39l5 3m11-10 5 3"/>'
    };
    var wrap = document.createElement("span");
    wrap.className = "dish-art art-" + (paths[cat] ? cat : "rice");
    var hash = 0;
    for (var i = 0; i < (id || "").length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
    wrap.classList.add("art-variation-" + (hash % 4));
    wrap.setAttribute("aria-hidden", "true");
    wrap.innerHTML = '<svg viewBox="0 0 100 80" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
      (paths[cat] || paths.rice) + '</svg>';
    return wrap;
  }

  /* ── 语言切换按钮：放在顶栏主题按钮左边，点了重载整页 ── */
  function mountLang() {
    var bar = document.querySelector(".topbar");
    if (!bar || document.getElementById("langBtn")) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "iconbtn langbtn";
    btn.id = "langBtn";
    btn.textContent = I18N.lang === "en" ? "中文" : "EN";
    btn.title = I18N.lang === "en" ? "切换到中文" : "Switch to English";
    btn.setAttribute("aria-label", btn.title);
    btn.addEventListener("click", function () {
      I18N.setLang(I18N.lang === "en" ? "zh" : "en");
      location.reload();
    });
    var tb = document.getElementById("themeBtn");
    if (tb && tb.parentNode === bar) bar.insertBefore(btn, tb);
    else bar.appendChild(btn);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountAuth);
  } else {
    mountAuth();
  }
  mountLang();
  mountTabs();

  /* 断网拍的照片：回到有网就补传 */
  window.addEventListener("online", function () { flushPending(); });
  setTimeout(function () { if (hasCloud()) flushPending(); }, 3000);

  /* First visit online caches the app shell so the checklist opens without a connection. */
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register(new URL("./sw.js", document.baseURI).href)
      .catch(function () {});
  }

  return {
    get state() { return state; },
    allItems: allItems, byId: byId, catName: catName, doneCount: doneCount,
    nameOf: nameOf, areaOf: areaOf, tipOf: tipOf, shopOf: shopOf, badgeOf: badgeOf, priceOf: priceOf,
    isEaten: isEaten, setEaten: setEaten, setAxis: setAxis,
    load: load, save: save, saveNow: saveNow, pullState: pullState,
    setApi: setApi, setApiKey: setApiKey, passwordId: passwordId, setPassword: setPassword, setUid: setUid, signOut: signOut, hasCloud: hasCloud,
    get uid() { return uid; },
    get apiBase() { return apiBase; },
    get apiKey() { return apiKey; },
    initTheme: initTheme, initSky: initSky, dishArt: dishArt,
    toast: toast, openLightbox: openLightbox, closeLightbox: closeLightbox,
    loadPhotos: loadPhotos, photoOf: photoOf, photoEntries: photoEntries, thumb: thumb,
    addPhoto: addPhoto, deleteByUrl: deleteByUrl, coverByUrl: coverByUrl, allPhotos: allPhotos,
    processImage: processImage, flushPending: flushPending,
    get photos() { return photos; },
    get photosReady() { return photosReady; },
    searchItems: searchItems, mountSearch: mountSearch,
    daysLeft: daysLeft, ago: ago, safeName: safeName
  };
})();
