/* 手机传图页 */
(function () {
  "use strict";
  APP.load();
  APP.initTheme();
  APP.initSky();

  var HN = window.HN;
  var listEl = document.getElementById("list");
  var picker = document.getElementById("picker");
  var query = "";
  var targetId = null;
  var toastEl = document.getElementById("toast");
  var toastT = null;

  var sheet = document.getElementById("sheet");
  var scrim = document.getElementById("sheetScrim");
  var sheetBody = document.getElementById("sheetBody");
  var sheetTitle = document.getElementById("sheetTitle");
  var sheetId = null;

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove("show"); }, 2400);
  }

  function norm(s) {
    return (s || "").toLowerCase()
      .normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d");
  }

  function fileName(url) {
    return decodeURIComponent(url.split("?")[0].split("/").pop());
  }

  /* ── 列表 ── */
  function render() {
    listEl.textContent = "";
    var items = APP.allItems();
    var q = norm(query);
    var byCat = {};
    items.forEach(function (it) {
      if (q && norm(it.vn).indexOf(q) < 0 && norm(APP.nameOf(it)).indexOf(q) < 0 &&
          norm(it.zh).indexOf(q) < 0 && norm(it.area).indexOf(q) < 0 &&
          norm(APP.areaOf(it)).indexOf(q) < 0) return;
      var k = it.cat || "mine";
      if (!byCat[k]) byCat[k] = [];
      byCat[k].push(it);
    });

    HN.CATS.forEach(function (c) {
      var group = byCat[c.k];
      if (!group || !group.length) return;
      var head = document.createElement("div");
      head.className = "cat-head";
      head.textContent = APP.catName(c.k);
      listEl.appendChild(head);
      group.forEach(function (it) { listEl.appendChild(row(it)); });
    });

    if (!listEl.children.length) {
      var p = document.createElement("p");
      p.className = "up-foot";
      p.textContent = I18N.t("没找到。换个词试试。");
      listEl.appendChild(p);
    }
  }

  function row(it) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "row";
    btn.dataset.id = it.id;

    var th = document.createElement("div");
    th.className = "th";
    btn.appendChild(th);

    var nm = document.createElement("div");
    nm.className = "nm";
    var vn = document.createElement("span"); vn.className = "vn"; vn.textContent = it.vn;
    var zh = document.createElement("span"); zh.className = "zh"; zh.textContent = APP.nameOf(it);
    nm.appendChild(vn); nm.appendChild(zh);
    btn.appendChild(nm);

    var url = APP.photoOf(it.id);
    if (url) {
      var img = document.createElement("img");
      img.src = APP.thumb(url);
      img.alt = "";
      img.loading = "lazy";
      img.onerror = function () { img.onerror = null; img.src = url; };
      th.appendChild(img);
      th.classList.add("has");
      var cnt = document.createElement("span");
      cnt.className = "cnt";
      cnt.textContent = I18N.tf("{0} 张", (APP.photos[it.id] || []).length);
      btn.appendChild(cnt);
    } else {
      th.textContent = "＋";
      var plus = document.createElement("span");
      plus.className = "plus";
      plus.textContent = "＋";
      btn.appendChild(plus);
    }

    btn.addEventListener("click", function () {
      if (APP.photos[it.id] && APP.photos[it.id].length) openSheet(it.id);
      else pickFor(it.id);
    });
    return btn;
  }

  /* ── 照片抽屉 ── */
  function openSheet(id) {
    sheetId = id;
    var it = APP.byId(id);
    sheetTitle.textContent = it ? it.vn : id;
    sheetBody.textContent = "";

    var list = APP.photos[id] || [];
    if (!list.length) {
      var e = document.createElement("p");
      e.className = "sheet-empty";
      e.textContent = I18N.t("这道菜还没有照片。点下面加一张。");
      sheetBody.appendChild(e);
    }

    list.forEach(function (url, i) {
      sheetBody.appendChild(tile(id, url, i === 0));
    });

    scrim.classList.add("open");
    sheet.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeSheet() {
    sheetId = null;
    scrim.classList.remove("open");
    sheet.classList.remove("open");
    document.body.style.overflow = "";
  }

  function tile(id, url, isCover) {
    var box = document.createElement("div");
    box.className = "tile" + (isCover ? " cover" : "");

    var img = document.createElement("img");
    img.src = APP.thumb(url);
    img.alt = "";
    img.onerror = function () { img.onerror = null; img.src = url; };
    box.appendChild(img);

    var ops = document.createElement("div");
    ops.className = "ops";

    var coverBtn = document.createElement("button");
    coverBtn.type = "button";
    coverBtn.className = isCover ? "on" : "";
    coverBtn.textContent = I18N.t(isCover ? "当前封面" : "设为封面");
    coverBtn.disabled = isCover;
    coverBtn.addEventListener("click", function () {
      setCover(id, url);
    });
    ops.appendChild(coverBtn);

    var delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "del";
    delBtn.textContent = I18N.t("删");
    var armed = false, t = null;
    delBtn.addEventListener("click", function () {
      if (!armed) {
        armed = true;
        delBtn.textContent = I18N.t("确认");
        t = setTimeout(function () { armed = false; delBtn.textContent = I18N.t("删"); }, 3500);
        return;
      }
      clearTimeout(t);
      removePhoto(id, url);
    });
    ops.appendChild(delBtn);

    box.appendChild(ops);
    return box;
  }

  function setCover(id, url) {
    APP.coverByUrl(id, url).then(function (ok) {
      if (!ok) throw new Error("cover");
      return APP.loadPhotos();
    }).then(function () {
      render();
      openSheet(id);
      toast(I18N.t("封面换了"));
    }).catch(function () { toast(I18N.t("换不了，再试一次")); });
  }

  function removePhoto(id, url) {
    APP.deleteByUrl(url).then(function (ok) {
      if (!ok) throw new Error("del");
      return APP.loadPhotos();
    }).then(function () {
      render();
      if (APP.photos[id] && APP.photos[id].length) openSheet(id);
      else closeSheet();
      toast(I18N.t("删了"));
    }).catch(function () { toast(I18N.t("删不掉")); });
  }

  function pickFor(id) {
    targetId = id;
    picker.value = "";
    picker.click();
  }

  /* 共用图片处理器，让拖放和手机上传使用相同的限制与画质。 */

  picker.addEventListener("change", function () {
    var file = picker.files && picker.files[0];
    if (!file || !targetId) return;
    var id = targetId;
    var btn = listEl.querySelector('.row[data-id="' + id + '"]');
    if (btn) btn.classList.add("busy");
    toast(I18N.t("处理中…"));

    APP.processImage(file).then(function (blobs) {
      return APP.addPhoto(id, blobs.big, blobs.small);
    }).then(function (res) {
      return APP.loadPhotos().then(function () { return res; });
    }).then(function (res) {
      render();
      if (sheetId === id) openSheet(id);
      toast(I18N.t(res.where === "local" ? "存在这台手机里了" : "传好了"));
      if (navigator.vibrate) navigator.vibrate(18);
    }).catch(function (e) {
      if (btn) btn.classList.remove("busy");
      var reason = e && e.message;
      toast(reason === "file-too-large"
        ? I18N.t("图片不能超过 25 MB，请先压缩后再试")
        : reason && reason.indexOf("storage") >= 0
          ? I18N.t("这个浏览器不让存，换个浏览器试试")
          : I18N.t("这张图读不了，换一张试试"));
    });
  });

  /* ── 事件 ── */
  document.getElementById("sheetX").addEventListener("click", closeSheet);
  scrim.addEventListener("click", closeSheet);
  document.getElementById("sheetAdd").addEventListener("click", function () {
    if (sheetId) pickFor(sheetId);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeSheet();
  });

  document.getElementById("q").addEventListener("input", function () {
    var v = this.value.trim();
    clearTimeout(window.__qt);
    window.__qt = setTimeout(function () { query = v; render(); }, 120);
  });

  /* ── 云同步设置 ── */
  var pwEl = document.getElementById("pw");
  if (pwEl) {
    var nowEl = document.getElementById("apiNow");
    var apiUrlEl = document.getElementById("apiUrl");
    var apiKeyEl = document.getElementById("apiKey");
    apiUrlEl.value = APP.apiBase;
    apiKeyEl.value = APP.apiKey || "";

    var boxEl = document.getElementById("cloudBox");
    var tagEl = document.getElementById("cloudTag");

    function refreshCloud() {
      var on = APP.hasCloud();
      boxEl.classList.toggle("off", !on);
      if (on) {
        tagEl.textContent = I18N.tf("已连接 · 同步码 {0}…", APP.uid.slice(0, 8));
        nowEl.textContent = I18N.t("已连接云端。默认服务用同步码保护空间；自建 Worker 可额外要求 X-Key。");
      } else {
        tagEl.textContent = I18N.t("未登录 —— 点这里，数据才能同步");
        nowEl.textContent = "";
      }
    }
    refreshCloud();

    document.getElementById("pwGenerate").addEventListener("click", function () {
      if (!window.crypto || !crypto.getRandomValues) { toast(I18N.t("当前浏览器不支持随机密码生成")); return; }
      var bytes = new Uint8Array(32);
      crypto.getRandomValues(bytes);
      pwEl.value = Array.prototype.map.call(bytes, function (b) {
        return ("0" + b.toString(16)).slice(-2);
      }).join("");
      pwEl.focus();
      toast(I18N.t("已生成 64 位随机密码；保存后记得复制同步码"));
    });
    document.getElementById("pwSave").addEventListener("click", function () {
      var pw = pwEl.value.trim();
      if (pw.length < 4) { toast(I18N.t("密码至少 4 位")); return; }
      if (!window.crypto || !crypto.subtle) { toast(I18N.t("这个浏览器不支持加密，用下面的同步码")); return; }
      APP.passwordId(pw).then(function (nextId) {
        if (APP.hasCloud() && nextId !== APP.uid &&
            !window.confirm(I18N.t("这个密码会切换到另一份云端空间；本机当前打卡会同步到新空间，旧空间数据不会删除。继续吗？"))) return;
        return APP.setPassword(pw).then(function (id) {
          toast(I18N.tf("已连接 {0}", id.slice(0, 8)));
          location.reload();
        });
      }).catch(function (e) { toast(I18N.t("失败了：") + (e && e.message)); });
    });
    document.getElementById("codeSave").addEventListener("click", function () {
      var c = document.getElementById("codeIn").value.trim();
      APP.setUid(c).then(function () { location.reload(); })
        .catch(function () { toast(I18N.t("同步码不对，应为 40 位十六进制字符")); });
    });
    document.getElementById("codeCopy").addEventListener("click", function () {
      if (!APP.hasCloud()) { toast(I18N.t("先设密码")); return; }
      var code = APP.uid;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code)
          .then(function () { toast(I18N.t("同步码已复制")); })
          .catch(function () { toast(code); });
      } else {
        toast(code);
      }
    });
    document.getElementById("apiSave").addEventListener("click", function () {
      APP.setApi(apiUrlEl.value.trim());
      APP.setApiKey(apiKeyEl.value);
      location.reload();
    });
  }

  APP.loadPhotos().then(function () {
    return APP.pullState();
  }).then(render);

  window.addEventListener("hn-synced", function () {
    APP.loadPhotos().then(render);
  });
})();
