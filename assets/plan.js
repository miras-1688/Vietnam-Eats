/* 食单页 */
(function () {
  "use strict";
  APP.load();
  APP.initTheme();
  APP.initSky();

  var HN = window.HN;
  var state = APP.state;
  var cards = {};
  var view = "all";
  var query = "";
  var openId = null;
  var shownPhoto = null;
  var cities = {
    hanoi: { name: "河内", match: /河内|西湖|纸桥|还剑|文庙|老城/ },
    hue: { name: "顺化", match: /顺化/ },
    hoian: { name: "会安", match: /会安/ },
    danang: { name: "岘港", match: /岘港/ },
    saigon: { name: "胡志明市", match: /西贡|胡志明/ }
  };
  var cityKey = new URLSearchParams(location.search).get("city") || "";
  if (!Object.prototype.hasOwnProperty.call(cities, cityKey)) cityKey = "";
  if (cityKey) { state.filter = "all"; state.region = "all"; state.when = "all"; }
  function showCityFilter() {
    var banner = document.getElementById("cityFilter");
    if (!banner) return;
    banner.textContent = "";
    banner.classList.toggle("hidden", !cityKey);
    if (!cityKey) return;
    banner.appendChild(el("span", null, I18N.tf("正在探索{0}", I18N.t(cities[cityKey].name))));
    var clear = el("button", "travel-secondary", I18N.t("查看全部城市"));
    clear.type = "button";
    clear.addEventListener("click", function () {
      cityKey = "";
      var url = new URL(location.href); url.searchParams.delete("city");
      history.replaceState(null, "", url.href);
      showCityFilter(); applyFilter();
    });
    banner.appendChild(clear);
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function norm(s) {
    return (s || "").toLowerCase()
      .normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d");
  }

  /* ── 筛选条 ── */
  var chipsWrap = document.getElementById("chips");
  function buildChips() {
    chipsWrap.textContent = "";
    HN.CATS.forEach(function (c) {
      var b = el("button", "chip", APP.catName(c.k));
      b.type = "button";
      b.dataset.f = c.k;
      b.setAttribute("aria-pressed", state.filter === c.k ? "true" : "false");
      var cnt = el("span", "cnt", "0/0");
      b.appendChild(cnt);
      b.addEventListener("click", function () {
        state.filter = c.k;
        APP.save();
        syncChips();
        applyFilter();
      });
      chipsWrap.appendChild(b);
    });
  }
  function syncChips() {
    Array.prototype.forEach.call(chipsWrap.children, function (b) {
      b.setAttribute("aria-pressed", b.dataset.f === state.filter ? "true" : "false");
    });
  }

  /* ── 卡片 ── */
  function makeCard(it, idx) {
    var c = el("article", "card no-photo");
    c.dataset.id = it.id;
    c.dataset.cat = it.cat || "mine";
    c.style.animationDelay = Math.min(idx, 14) * 28 + "ms";

    var ph = el("div", "photo");
    ph.appendChild(APP.dishArt(it.cat, it.id));
    ph.addEventListener("click", function (e) {
      e.stopPropagation();
      openDrawer(it.id);
    });
    c.appendChild(ph);

    var body = el("div", "card-body");

    var top = el("div", "card-top");
    top.appendChild(el("span", null, APP.catName(it.cat)));
    var area = APP.areaOf(it);
    if (area) { top.appendChild(el("span", null, "·")); top.appendChild(el("span", null, area)); }
    if (it.badge) {
      var bd = el("span", "badge" + (it.badge === "当季" ? " season" : ""), APP.badgeOf(it));
      top.appendChild(bd);
    }
    if (it.price && it.price !== "—") top.appendChild(el("span", "price", APP.priceOf(it)));
    body.appendChild(top);

    var names = el("button", "card-names");
    names.type = "button";
    names.addEventListener("click", function (e) { e.stopPropagation(); openDrawer(it.id); });
    names.appendChild(el("span", "vn", it.vn));
    names.appendChild(el("span", "zh", APP.nameOf(it)));
    body.appendChild(names);

    if (it.rating) {
      var st = el("div", "stars");
      for (var i = 1; i <= 5; i++) {
        var s = el("i", i <= it.rating ? "on" : null, "★");
        st.appendChild(s);
      }
      body.appendChild(st);
    }

    if (it.tip) body.appendChild(el("p", "card-tip", APP.tipOf(it)));

    var foot = el("div", "card-foot");
    var tick = el("button", "tickbtn");
    tick.type = "button";
    var box = el("span", "box");
    tick.appendChild(box);
    tick.appendChild(document.createTextNode(I18N.t("打卡")));
    tick.addEventListener("click", function (e) {
      e.stopPropagation();
      toggleEaten(it.id, true);
      tick.classList.add("stamp");
      setTimeout(function () { tick.classList.remove("stamp"); }, 360);
    });
    var want = el("button", "wishbtn", I18N.t("♡ 想吃"));
    want.type = "button";
    want.setAttribute("aria-label", I18N.tf("把 {0} 加入想吃清单", APP.nameOf(it)));
    want.setAttribute("aria-pressed", "false");
    want.addEventListener("click", function (e) {
      e.stopPropagation();
      toggleWanted(it.id);
    });
    foot.appendChild(want);
    foot.appendChild(tick);

    var mini = el("div", "mini");
    var pbtn = el("button", null, "＋");
    pbtn.type = "button";
    pbtn.title = I18N.t("加照片");
    pbtn.setAttribute("aria-label", I18N.tf("给 {0} 加照片", APP.nameOf(it)));
    pbtn.addEventListener("click", function (e) {
      e.stopPropagation();
      pickPhoto(it.id);
    });
    mini.appendChild(pbtn);

    var nbtn = el("button", "notebtn");
    nbtn.type = "button";
    nbtn.title = I18N.t("记一笔");
    nbtn.setAttribute("aria-label", I18N.tf("给 {0} 记一笔", APP.nameOf(it)));
    nbtn.appendChild(el("span", "ndot"));
    if (state.notes[it.id]) nbtn.classList.add("has-note");
    nbtn.addEventListener("click", function (e) {
      e.stopPropagation();
      openDrawer(it.id, true);
    });
    mini.appendChild(nbtn);
    foot.appendChild(mini);

    body.appendChild(foot);
    c.appendChild(body);

    c.addEventListener("click", function () { openDrawer(it.id); });

    /* 拖照片进来 */
    c.addEventListener("dragover", function (e) {
      e.preventDefault();
      c.style.borderColor = "var(--gold)";
    });
    c.addEventListener("dragleave", function () { c.style.borderColor = ""; });
    c.addEventListener("drop", function (e) {
      e.preventDefault();
      c.style.borderColor = "";
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) uploadFor(it.id, f);
    });

    return c;
  }

  function renderGrid() {
    var grid = document.getElementById("grid");
    grid.textContent = "";
    cards = {};
    APP.allItems().forEach(function (it, i) {
      var c = makeCard(it, i);
      cards[it.id] = c;
      grid.appendChild(c);
      paintCardState(it.id);
    });
    APP.allItems().forEach(function (it) { paintPhoto(it.id); });
    renderAlbum();
    renderRoutes();
    applyFilter();
    deepLink();
  }

  function paintCardState(id) {
    var c = cards[id];
    if (!c) return;
    var done = APP.isEaten(id);
    c.classList.toggle("done", done);
    var wanted = !!(state.wanted && state.wanted[id]);
    c.classList.toggle("wanted", wanted);
    var wish = c.querySelector(".wishbtn");
    if (wish) {
      wish.setAttribute("aria-pressed", wanted ? "true" : "false");
      wish.textContent = I18N.t(wanted ? "♥ 已想吃" : "♡ 想吃");
      wish.setAttribute("aria-label", I18N.t(wanted ? "从想吃清单移除" : "加入想吃清单"));
    }
    var tick = c.querySelector(".tickbtn");
    tick.setAttribute("aria-pressed", done ? "true" : "false");
    tick.lastChild.textContent = I18N.t(done ? "已吃" : "打卡");
    var nb = c.querySelector(".mini .notebtn");
    if (nb) nb.classList.toggle("has-note", !!state.notes[id]);
  }

  function paintPhoto(id) {
    var c = cards[id];
    if (!c) return;
    var it = APP.byId(id);
    var url = APP.photoOf(id);
    var ph = c.querySelector(".photo");
    if (!url) {
      c.classList.add("no-photo");
      var old = ph.querySelector("img");
      if (old) old.remove();
      return;
    }
    c.classList.remove("no-photo");
    ph.classList.remove("hidden");
    var img = ph.querySelector("img");
    if (!img) {
      img = el("img");
      img.loading = "lazy";
      img.decoding = "async";
      ph.appendChild(img);
    }
    img.src = APP.thumb(url);
    img.alt = it ? APP.nameOf(it) : "";
    img.onerror = function () { img.onerror = null; img.src = url; };
  }

  /* ── 筛选/排序 ── */
  function matches(it) {
    if (cityKey && !cities[cityKey].match.test(it.area || "")) return false;
    if (state.filter !== "all" && (it.cat || "mine") !== state.filter) return false;
    if (state.region && state.region !== "all" && (it.region || "all") !== state.region) return false;
    if (state.when && state.when !== "all") {
      var w = whenOf(it);
      if (w !== "any" && w !== state.when) return false;
    }
    if (view === "left" && APP.isEaten(it.id)) return false;
    if (view === "done" && !APP.isEaten(it.id)) return false;
    if (view === "want" && !(state.wanted && state.wanted[it.id])) return false;
    if (query) {
      var q = norm(query);
      if (norm(it.vn).indexOf(q) < 0 && norm(APP.nameOf(it)).indexOf(q) < 0 &&
          norm(it.zh).indexOf(q) < 0 && norm(it.area).indexOf(q) < 0 &&
          norm(APP.areaOf(it)).indexOf(q) < 0) return false;
    }
    return true;
  }

  /* ── 街区视图 ── */
  var HOODS = ["河内", "顺化", "会安", "岘港", "芽庄", "海防", "义安",
               "西北山区", "东北山区", "湄公河三角洲", "西原", "全国都有"];

  function hoodOf(it) {
    var a = it.area || "";
    if (/河内|西湖|纸桥|还剑|文庙/.test(a)) return "河内";
    if (/顺化/.test(a)) return "顺化";
    if (/会安/.test(a)) return "会安";
    if (/岘港/.test(a)) return "岘港";
    if (/芽庄|宁和|归仁/.test(a)) return "芽庄";
    if (/海防/.test(a)) return "海防";
    if (/义安|荣市/.test(a)) return "义安";
    if (/老街/.test(a)) return "西北山区";
    if (/高平|谅山/.test(a)) return "东北山区";
    if (/西贡/.test(a)) return "西贡";
    if (/朔庄|湄公河|茶荣|南部/.test(a)) return "湄公河三角洲";
    if (/西原/.test(a)) return "西原";
    return "全国都有";
  }

  function renderHood(items) {
    var host = document.getElementById("hoodView");
    host.textContent = "";

    var groups = {};
    items.forEach(function (it) {
      var h = hoodOf(it);
      (groups[h] = groups[h] || []).push(it);
    });

    var order = HOODS.filter(function (h) { return groups[h] && groups[h].length; });
    Object.keys(groups).forEach(function (h) {
      if (order.indexOf(h) < 0) order.push(h);
    });

    if (!order.length) {
      var p = el("p", "album-empty");
      p.textContent = view === "want"
        ? I18N.t("还没有想吃的菜。点开卡片，把想尝的菜加入清单。")
        : I18N.t("这个筛选下什么都没有。");
      host.appendChild(p);
      return;
    }

    order.forEach(function (h, gi) {
      var list = groups[h];
      var doneN = list.filter(function (it) { return APP.isEaten(it.id); }).length;

      var d = document.createElement("details");
      d.className = "hgroup";
      if (gi < 2) d.open = true;

      var s = document.createElement("summary");
      var name = document.createElement("span");
      name.textContent = I18N.hoodName(h);
      var cnt = document.createElement("span");
      cnt.className = "cnt";
      cnt.textContent = doneN + "/" + list.length;
      s.appendChild(name);
      s.appendChild(cnt);
      d.appendChild(s);

      list.forEach(function (it) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "hrow" + (APP.isEaten(it.id) ? " done" : "");

        var th = el("span", "hth");
        var url = APP.photoOf(it.id);
        if (url) {
          var im = document.createElement("img");
          im.src = APP.thumb(url);
          im.loading = "lazy";
          im.alt = "";
          im.onerror = function () { im.onerror = null; im.src = url; };
          th.appendChild(im);
        } else {
          th.textContent = "·";
        }
        b.appendChild(th);

        var nm = el("span", "hn");
        nm.appendChild(el("span", "vn", it.vn));
        nm.appendChild(el("span", "zh", APP.nameOf(it) + (it.price && it.price !== "—" ? " · " + APP.priceOf(it) : "")));
        b.appendChild(nm);

        if (APP.isEaten(it.id)) b.appendChild(el("span", "tk", "✓"));

        b.addEventListener("click", function () { openDrawer(it.id); });
        d.appendChild(b);
      });

      host.appendChild(d);
    });
  }

  /* ── 时段：按菜品类型推断，不用给 115 条都加字段 ── */
  function whenOf(it) {
    var id = it.id || "";
    if (/^(oc-|thit-xien|bia-hoi|trung-vit|banh-trang-tron|night-market|student-night|lau-)/.test(id)) return "night";
    if (/^(com-tam|com-ga|com-nieu|com-nha|com-lam|bun-cha|bun-rieu|bun-bo-hue|bun-nam-bo|bun-dau|hu-tieu|mi-quang|cao-lau|banh-xeo|banh-khot|bun-mam|bun-thit)/.test(id)) return "noon";
    if (/^(pho-|banh-mi|banh-cuon|banh-uot|xoi-|banh-gio|banh-duc|mien-ga|mien-luon|chao)/.test(id)) return "morning";
    return "any";
  }

  /* ── 两两对比：攒出自己的榜 ── */
  function pickOpponent(id) {
    var eaten = APP.allItems().filter(function (it) {
      return it.id !== id && APP.isEaten(it.id);
    });
    if (!eaten.length) return null;
    var manual = Object.keys(state.eaten).filter(function (k) { return k !== id; });
    if (manual.length) {
      manual.sort(function (a, b) { return state.eaten[b] - state.eaten[a]; });
      var it = APP.byId(manual[0]);
      if (it && it.id !== id) return it;
    }
    return eaten[Math.floor(Math.random() * eaten.length)];
  }

  function maybeCompare(id) {
    var op = pickOpponent(id);
    if (!op) return;
    var a = APP.byId(id);
    if (!a) return;

    var wrap = document.createElement("div");
    wrap.className = "authwrap";

    function row(it) {
      var b = el("button", "pick");
      b.type = "button"; b.dataset.w = it.id;
      b.appendChild(el("b", null, it.vn));
      b.appendChild(el("span", null, APP.nameOf(it)));
      return b;
    }
    wrap.innerHTML =
      '<div class="authbox">' +
      "<h2>" + I18N.t("哪个更想再吃一次？") + "</h2>" +
      "<p>" + I18N.t("刚吃的和最近吃过的比一下。攒够十几次，你的私人榜就出来了。") + "</p>" +
      '<button class="skip">' + I18N.t("跳过") + "</button>" +
      "</div>";
    var box = wrap.querySelector(".authbox"), skip = box.querySelector(".skip");
    box.insertBefore(row(a), skip);
    box.insertBefore(row(op), skip);
    document.body.appendChild(wrap);
    wrap.classList.add("open");

    function close() { wrap.remove(); }

    wrap.addEventListener("click", function (e) {
      if (e.target === wrap || e.target.classList.contains("skip")) { close(); return; }
      var b = e.target.closest(".pick");
      if (!b) return;
      var win = b.dataset.w;
      var lose = win === id ? op.id : id;
      var r = state.rank || (state.rank = {});
      r[win] = (r[win] || 0) + 2;
      r[lose] = (r[lose] || 0) - 1;
      APP.saveNow();
      if (navigator.vibrate) { try { navigator.vibrate(10); } catch (err) {} }
      close();
      APP.toast(I18N.t("记下了 · 切到「我的榜」看排名"));
    });
  }

  function applyFilter() {
    var shown = 0, total = 0;
    var list = APP.allItems().slice();
    if (state.sort === "rating") {
      list.sort(function (a, b) { return (b.rating || 0) - (a.rating || 0); });
    } else if (state.sort === "rank") {
      var rk = state.rank || {};
      list.sort(function (a, b) { return (rk[b.id] || 0) - (rk[a.id] || 0); });
    } else {
      // 原序：先 ITEMS 后自定义，保持稳定
      var order = {};
      APP.allItems().forEach(function (it, i) { order[it.id] = i; });
      list.sort(function (a, b) { return order[a.id] - order[b.id]; });
    }
    var grid = document.getElementById("grid");
    list.forEach(function (it) { grid.appendChild(cards[it.id]); });
    list.forEach(function (it) {
      total++;
      var ok = matches(it);
      cards[it.id].classList.toggle("hidden", !ok);
      if (ok) shown++;
    });
    document.getElementById("shown").textContent = I18N.tf("显示 {0}/{1} · 横滑 →", shown, total);
    var wishCount = document.getElementById("wantCount");
    if (wishCount) {
      wishCount.textContent = APP.allItems().filter(function (it) {
        return !!(state.wanted && state.wanted[it.id]);
      }).length;
    }
    var empty = document.getElementById("gridEmpty");
    empty.textContent = view === "want" && shown === 0
      ? I18N.t("还没有想吃的菜。点卡片上的「♡ 想吃」加入清单。")
      : I18N.t("没有符合条件的菜。试试清除筛选条件。");
    empty.classList.toggle("hidden", shown > 0);
    syncChips();

    var hoodEl = document.getElementById("hoodView");
    var gridEl = document.getElementById("grid");
    if (state.mode === "hood") {
      gridEl.classList.add("hidden");
      document.getElementById("gridEmpty").classList.add("hidden");
      hoodEl.classList.remove("hidden");
      renderHood(list.filter(matches));
    } else {
      hoodEl.classList.add("hidden");
      gridEl.classList.remove("hidden");
    }

    refreshStats();
  }

  /* ── 统计 ── */
  var RING = 2 * Math.PI * 34;
  var barEls = {};

  /* 分类条只建一次，之后原地改宽度，这样才有过渡动画 */
  function buildBars() {
    var bars = document.getElementById("bars");
    bars.textContent = "";
    barEls = {};
    HN.CATS.forEach(function (c) {
      if (c.k === "all" || c.k === "mine") return;
      var row = el("div", "bar-row");
      var n = el("span", null, APP.catName(c.k));
      var v = el("span", "n", "—");
      var tr = el("div", "bar-track");
      var fi = el("i", "bar-fill");
      fi.style.width = "0%";
      tr.appendChild(fi);
      row.appendChild(n); row.appendChild(v); row.appendChild(tr);
      bars.appendChild(row);
      barEls[c.k] = { v: v, fill: fi };
    });
  }

  function updateBars(counts) {
    HN.CATS.forEach(function (c) {
      var e = barEls[c.k];
      if (!e) return;
      var t = counts[c.k] || { d: 0, t: 0 };
      if (!t.t) { e.v.textContent = "—"; e.fill.style.width = "0%"; return; }
      e.v.textContent = t.d + "/" + t.t;
      e.fill.style.width = (t.d / t.t * 100).toFixed(1) + "%";
    });
  }

  function refreshStats() {
    var items = APP.allItems();
    var done = APP.doneCount();
    var p = items.length ? done / items.length : 0;
    document.getElementById("doneNum").textContent = done;
    document.getElementById("totalNum").textContent = items.length;
    var bar = document.getElementById("ringBar");
    bar.setAttribute("stroke-dasharray", RING.toFixed(2));
    bar.setAttribute("stroke-dashoffset", (RING * (1 - p)).toFixed(2));
    APP.setAxis(done, items.length);

    var counts = {};
    HN.CATS.forEach(function (c) { counts[c.k] = { d: 0, t: 0 }; });
    items.forEach(function (it) {
      var k = (it.cat && counts[it.cat]) ? it.cat : "mine";
      counts[k].t++;
      counts.all.t++;
      if (APP.isEaten(it.id)) { counts[k].d++; counts.all.d++; }
    });
    Array.prototype.forEach.call(chipsWrap.children, function (b) {
      var c = counts[b.dataset.f] || { d: 0, t: 0 };
      b.querySelector(".cnt").textContent = c.d + "/" + c.t;
    });

    var days = APP.daysLeft();
    var dEl = document.getElementById("daysNum");
    var left = items.length - done;
    if (days > 0) {
      var per = left / days;
      dEl.textContent = per >= 1
        ? I18N.tf("还剩 {0} 样 · 每天 {1} 样", left, Math.ceil(per))
        : I18N.tf("还剩 {0} 样 · 还有 {1} 天", left, days);
    } else if (days === 0) {
      dEl.textContent = I18N.tf("还剩 {0} 样 · 今天走", left);
    } else if (days < 0) {
      dEl.textContent = I18N.tf("还剩 {0} 样", left);
    } else {
      dEl.textContent = I18N.tf("还剩 {0} 样", left);
    }

    var bars = document.getElementById("bars");
    if (!bars.children.length) buildBars();
    updateBars(counts);

    document.getElementById("fCount").textContent = I18N.tf("{0} / {1} 已吃", done, items.length);
    document.getElementById("phSub").textContent =
      I18N.tf("共 {0} 样 · 已吃 {1} 样 · 点卡片看细节，加照片", items.length, done);
  }

  /* ── 打卡 ── */
  function toggleWanted(id) {
    var it = APP.byId(id);
    if (!it) return;
    if (!state.wanted || typeof state.wanted !== "object") state.wanted = {};
    var on = !state.wanted[id];
    if (on) state.wanted[id] = Date.now();
    else delete state.wanted[id];
    APP.saveNow();
    paintCardState(id);
    applyFilter();
    if (openId === id) paintDrawerState();
    APP.toast(on ? I18N.tf("加入想吃清单：{0}", APP.nameOf(it)) : I18N.tf("已从想吃清单移除：{0}", APP.nameOf(it)));
  }

  function toggleEaten(id, fromCard) {
    var it = APP.byId(id);
    if (!it) return;
    var was = APP.isEaten(id);
    APP.setEaten(id, !was);
    if (navigator.vibrate) { try { navigator.vibrate(was ? 6 : 14); } catch (e) {} }
    if (!was) setTimeout(function () { maybeCompare(id); }, 420);
    APP.toast(was ? I18N.tf("取消打卡：{0}", APP.nameOf(it)) : (fromCard ? I18N.tf("打卡：{0} · 吃掉一样", APP.nameOf(it)) : I18N.tf("打卡：{0}", APP.nameOf(it))));
    APP.saveNow();
    paintCardState(id);
    refreshStats();
    renderRoutes();
    if (openId === id) paintDrawerState();
  }

  /* ── 上传 ── */
  var filePick = document.createElement("input");
  filePick.type = "file";
  filePick.accept = "image/*";
  filePick.className = "hidden";
  document.body.appendChild(filePick);
  var pickTarget = null;
  filePick.addEventListener("change", function () {
    if (pickTarget && filePick.files && filePick.files[0]) uploadFor(pickTarget, filePick.files[0]);
    filePick.value = "";
  });
  function pickPhoto(id) { pickTarget = id; filePick.click(); }

  function uploadFor(id, file) {
    if (!/^image\//.test(file.type || "")) { APP.toast(I18N.t("只能放图片")); return; }
    if (file.size > 25 * 1024 * 1024) { APP.toast(I18N.t("太大了，25MB 以内")); return; }
    APP.toast(I18N.t("处理中…"));
    APP.processImage(file).then(function (b) {
      return APP.addPhoto(id, b.big, b.small);
    }).then(function (res) {
      return APP.loadPhotos().then(function () { return res; });
    }).then(function (res) {
      paintPhoto(id);
      renderAlbum();
      refreshStats();
      if (openId === id) paintDrawerPhoto();
      APP.toast(I18N.t(res.where === "local" ? "存在这台设备了" : "传好了"));
    }).catch(function (e) {
      APP.toast(I18N.t("照片没传上：") + (e && e.message ? e.message : I18N.t("读取失败")));
    });
  }

  /* ── 抽屉 ── */
  var drawer = document.getElementById("drawer");
  var scrim = document.getElementById("scrim");

  function openDrawer(id, focusNote) {
    var it = APP.byId(id);
    if (!it) return;
    openId = id;
    drawer.textContent = "";

    var head = el("div", "drawer-head");
    head.appendChild(el("span", "dt", I18N.tf("食单 · {0}", APP.catName(it.cat))));
    var x = el("button", "x", "×");
    x.type = "button";
    x.setAttribute("aria-label", I18N.t("关闭"));
    x.addEventListener("click", closeDrawer);
    head.appendChild(x);
    drawer.appendChild(head);

    var body = el("div", "drawer-body");

    var img = el("div", "drawer-img");
    img.id = "dImg";
    img.addEventListener("click", function () {
      var shown = img.querySelector("img");
      if (shown) APP.openLightbox(shown.src, APP.nameOf(it));
      else pickPhoto(id);
    });
    body.appendChild(img);

    var thumbs = el("div", "drawer-thumbs hidden");
    thumbs.id = "dThumbs";
    body.appendChild(thumbs);

    var coverBtn = el("button", "btn hidden", I18N.t("设为封面"));
    coverBtn.type = "button";
    coverBtn.id = "dCover";
    coverBtn.style.cssText = "align-self:flex-start;padding:.35rem .8rem;font-size:.75rem";
    coverBtn.addEventListener("click", function () {
      if (!openId || !shownPhoto) return;
      var id = openId;
      APP.coverByUrl(id, shownPhoto).then(function (ok) {
        if (!ok) throw new Error("cover");
        return APP.loadPhotos();
      }).then(function () {
        paintPhoto(id);
        paintDrawerPhoto();
        renderAlbum();
        APP.toast(I18N.t("封面换了"));
      }).catch(function () { APP.toast(I18N.t("换不了，再试一次")); });
    });
    body.appendChild(coverBtn);

    var title = el("h2", null, it.vn);
    title.id = "drawerTitle";
    body.appendChild(title);
    body.appendChild(el("p", "dz", APP.nameOf(it)));

    var kv = el("dl", "kv");
    [[I18N.t("在哪"), APP.areaOf(it) || "—"], [I18N.t("大概价"), APP.priceOf(it) || "—"],
     [I18N.t("评分"), it.rating ? "★".repeat(it.rating) + "☆".repeat(5 - it.rating) : "—"]]
      .forEach(function (row) {
        kv.appendChild(el("dt", null, row[0]));
        kv.appendChild(el("dd", null, row[1]));
      });
    body.appendChild(kv);

    if (it.tip) body.appendChild(el("p", null, APP.tipOf(it)));
    if (it.shop) {
      var sp = el("p", null, I18N.tf("参考：{0}", APP.shopOf(it)));
      sp.style.cssText = "font-size:.82rem;color:var(--fg-3);border-left:2px solid var(--line-2);padding-left:.6rem";
      body.appendChild(sp);
    }

    var mapArea = (it.area || "").split(/[\/·]/)[0].trim();
    if (!mapArea || /^(全城|全国|夜市|早市|街头|市场|本地人家)/.test(mapArea)) {
      mapArea = I18N.areaFallback(it.region || "all");
    }
    var mapQuery = (it.shop ? APP.shopOf(it) : "") || [it.vn, mapArea].filter(Boolean).join(" ");
    var mapLink = el("a", "btn", I18N.t("在 Google 地图中搜索"));
    mapLink.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(mapQuery);
    mapLink.target = "_blank";
    mapLink.rel = "noopener noreferrer";
    mapLink.setAttribute("aria-label", I18N.tf("在 Google 地图中搜索 {0}：{1}", it.vn, mapQuery));
    body.appendChild(mapLink);

    var nb = el("div", "note-block");
    nb.appendChild(el("label", null, I18N.t("记一笔")));
    var ta = el("textarea");
    ta.placeholder = I18N.t("吃完了什么感觉，多少钱，下次还来吗");
    ta.value = state.notes[id] || "";
    ta.id = "dNote";
    ta.addEventListener("input", function () {
      var v = ta.value.trim();
      if (v) state.notes[id] = ta.value; else delete state.notes[id];
      APP.save();
      paintCardState(id);
    });
    nb.appendChild(ta);
    body.appendChild(nb);

    var journal = state.journal[id] || {};
    var details = el("fieldset", "journal-fields");
    details.appendChild(el("legend", null, I18N.t("我的品尝记录")));
    function field(label, control) {
      var l = el("label", null, I18N.t(label));
      l.appendChild(control); details.appendChild(l);
    }
    var date = el("input"); date.type = "date"; date.value = journal.date || "";
    var spent = el("input"); spent.type = "number"; spent.min = "0"; spent.step = "1";
    spent.placeholder = I18N.t("越南盾"); spent.value = journal.spent == null ? "" : journal.spent;
    var rating = el("select");
    for (var score = 0; score <= 5; score++) {
      var option = el("option", null, score ? String(score) : I18N.t("未评分"));
      option.value = score; rating.appendChild(option);
    }
    rating.value = journal.rating || 0;
    field("品尝日期", date); field("实际花费", spent); field("个人评分", rating);
    function saveJournal() {
      if (!spent.validity.valid) return;
      var next = { date: date.value, rating: Number(rating.value) };
      if (spent.value !== "") next.spent = Number(spent.value);
      if (next.date || next.rating || next.spent != null) state.journal[id] = next;
      else delete state.journal[id];
      APP.save(); renderAlbum();
    }
    [date, spent, rating].forEach(function (c) { c.addEventListener("change", saveJournal); });
    body.appendChild(details);

    var acts = el("div", "drawer-actions");
    var dTick = el("button", "btn gold", I18N.t("打卡"));
    dTick.type = "button";
    dTick.id = "dTick";
    dTick.addEventListener("click", function () { toggleEaten(id); });
    acts.appendChild(dTick);

    var dWant = el("button", "btn", I18N.t("♡ 加入想吃"));
    dWant.type = "button";
    dWant.id = "dWant";
    dWant.addEventListener("click", function () { toggleWanted(id); });
    acts.appendChild(dWant);

    var dPhoto = el("button", "btn", I18N.t("换照片"));
    dPhoto.type = "button";
    dPhoto.addEventListener("click", function () { pickPhoto(id); });
    acts.appendChild(dPhoto);

    var dDel = el("button", "btn", I18N.t("删除照片"));
    dDel.type = "button";
    dDel.id = "dDel";
    var armed = false, armT = null;
    dDel.addEventListener("click", function () {
      if (!armed) {
        armed = true;
        dDel.textContent = I18N.t("再点一次确认");
        armT = setTimeout(function () { armed = false; dDel.textContent = I18N.t("删除照片"); }, 4000);
        return;
      }
      clearTimeout(armT);
      var url = APP.photoOf(id);
      if (!url) return;
      APP.deleteByUrl(url).then(function (ok) {
        if (!ok) throw new Error("del");
        return APP.loadPhotos();
      }).then(function () {
        paintPhoto(id);
        paintDrawerPhoto();
        renderAlbum();
        APP.toast(I18N.t("照片已删"));
      }).catch(function () { APP.toast(I18N.t("删不掉")); });
      armed = false;
      dDel.textContent = I18N.t("删除照片");
    });
    acts.appendChild(dDel);

    body.appendChild(acts);
    drawer.appendChild(body);

    scrim.classList.add("open");
    drawer.classList.add("open");
    document.body.style.overflow = "hidden";
    paintDrawerState();
    paintDrawerPhoto();
    if (focusNote) setTimeout(function () { ta.focus(); }, 320);
  }

  function paintDrawerState() {
    if (!openId) return;
    var it = APP.byId(openId);
    var dTick = document.getElementById("dTick");
    if (!dTick) return;
    var done = APP.isEaten(openId);
    dTick.textContent = I18N.t(done ? "已吃 · 点一下取消" : "打卡吃掉");
    dTick.className = "btn " + (done ? "jade" : "gold");
    var dWant = document.getElementById("dWant");
    if (dWant) {
      var wanted = !!(state.wanted && state.wanted[openId]);
      dWant.textContent = I18N.t(wanted ? "♥ 已想吃 · 点一下移除" : "♡ 加入想吃清单");
      dWant.className = "btn " + (wanted ? "gold" : "");
    }
  }

  function paintDrawerPhoto() {
    if (!openId) return;
    var box = document.getElementById("dImg");
    if (!box) return;
    var it = APP.byId(openId);
    var list = (APP.photos[openId] || []);
    shownPhoto = list.length ? list[0] : null;
    box.textContent = "";
    if (list.length) {
      var im = el("img");
      im.src = list[0];
      im.alt = it ? APP.nameOf(it) : "";
      im.decoding = "async";
      box.appendChild(im);
      document.getElementById("dDel").classList.remove("hidden");
    } else {
      box.appendChild(document.createTextNode(I18N.t("点这里选照片，或把图片拖进来")));
      document.getElementById("dDel").classList.add("hidden");
    }

    var cov = document.getElementById("dCover");
    if (cov) {
      cov.classList.toggle("hidden", list.length < 2);
      cov.disabled = !list.length || shownPhoto === list[0];
      cov.textContent = I18N.t(shownPhoto === list[0] ? "当前封面" : "设为封面");
    }

    var thumbs = document.getElementById("dThumbs");
    if (!thumbs) return;
    thumbs.textContent = "";
    if (list.length < 2) { thumbs.classList.add("hidden"); return; }
    thumbs.classList.remove("hidden");
    list.forEach(function (u, i) {
      var b = el("button");
      b.type = "button";
      b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
      b.setAttribute("aria-label", I18N.tf("第 {0} 张", i + 1));
      var tim = el("img");
      tim.src = u;
      tim.alt = "";
      tim.loading = "lazy";
      tim.decoding = "async";
      b.appendChild(tim);
      b.addEventListener("click", function () {
        var main = box.querySelector("img");
        if (main) main.src = u;
        shownPhoto = u;
        if (cov) {
          cov.disabled = (u === list[0]);
          cov.textContent = I18N.t((u === list[0]) ? "当前封面" : "设为封面");
        }
        Array.prototype.forEach.call(thumbs.children, function (x) {
          x.setAttribute("aria-pressed", x === b ? "true" : "false");
        });
      });
      thumbs.appendChild(b);
    });
  }

  function closeDrawer() {
    openId = null;
    drawer.classList.remove("open");
    scrim.classList.remove("open");
    document.body.style.overflow = "";
    renderAlbum();
  }
  scrim.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeDrawer(); APP.closeLightbox(); }
  });

  /* 抽屉里也能拖照片 */
  drawer.addEventListener("dragover", function (e) { e.preventDefault(); });
  drawer.addEventListener("drop", function (e) {
    e.preventDefault();
    if (!openId) return;
    var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) uploadFor(openId, f);
  });

  /* ── 相册 ── */
  function renderAlbum() {
    var g = document.getElementById("albumGrid");
    var empty = document.getElementById("albumEmpty");
    if (!g) return;
    var list = APP.allPhotos();
    var withPhotos = {};
    list.forEach(function (p) { withPhotos[p.id] = true; });
    APP.allItems().forEach(function (it) {
      if (!withPhotos[it.id] && (state.journal[it.id] || state.eaten[it.id] || state.notes[it.id])) {
        list.push({ id: it.id, url: null, ts: state.eaten[it.id] || 0 });
      }
    });
    g.textContent = "";
    empty.classList.toggle("hidden", list.length > 0);
    function dayOf(p) {
      var j = state.journal[p.id] || {};
      if (j.date && /^\d{4}-\d{2}-\d{2}$/.test(j.date)) return j.date;
      if (!p.ts) return "";
      var d = new Date(p.ts);
      if (isNaN(d.getTime())) return "";
      return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    }
    list.sort(function (a, b) { return dayOf(b).localeCompare(dayOf(a)) || (b.ts || 0) - (a.ts || 0); });
    var latest = list.length ? dayOf(list[0]).slice(0, 7) : "";
    if (latest) {
      var counted = {}, count = 0, spentTotal = 0, hasSpent = false;
      list.forEach(function (p) {
        if (dayOf(p).slice(0, 7) !== latest || counted[p.id]) return;
        counted[p.id] = true; count++;
        var j = state.journal[p.id] || {};
        if (j.spent != null && Number.isFinite(Number(j.spent))) {
          spentTotal += Number(j.spent); hasSpent = true;
        }
      });
      var summary = el("p", "journal-summary", I18N.tf("最近记录 {0} · {1} 道菜", latest, count));
      if (hasSpent) summary.textContent += " · ₫" + spentTotal.toLocaleString();
      g.appendChild(summary);
    }
    var day = null, group;
    list.forEach(function (p) {
      var key = dayOf(p);
      if (key !== day) {
        day = key;
        var section = el("section", "album-day");
        section.appendChild(el("h3", null, key || I18N.t("未记录日期")));
        group = el("div", "album");
        section.appendChild(group); g.appendChild(section);
      }
      var fig = el("figure");
      var it = APP.byId(p.id);
      if (p.url) {
        var im = el("img");
        im.src = APP.thumb(p.url); im.loading = "lazy"; im.decoding = "async";
        im.onerror = function () { im.onerror = null; im.src = p.url; };
        im.alt = it ? APP.nameOf(it) : "";
        fig.appendChild(im);
      } else fig.appendChild(APP.dishArt(it && it.cat, p.id));
      var caption = it ? it.vn + " · " + APP.nameOf(it) : p.id;
      var j = state.journal[p.id] || {};
      if (j.rating) caption += " · " + j.rating + "/5";
      if (j.spent != null) caption += " · ₫" + Number(j.spent).toLocaleString();
      var cap = el("figcaption", null, caption);
      fig.appendChild(cap);
      fig.tabIndex = 0; fig.setAttribute("role", "button");
      fig.addEventListener("click", function () { openDrawer(p.id); });
      fig.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openDrawer(p.id); }
      });
      group.appendChild(fig);
    });
  }

  /* ── 走法 ── */
  function renderRoutes() {
    var wrap = document.getElementById("routesWrap");
    wrap.textContent = "";
    var heading = document.querySelector("#routes .section-head h2");
    if (heading) heading.textContent = I18N.tf("{0} 条走法", HN.ROUTES.length);
    HN.ROUTES.forEach(function (r, ri) {
      var d = el("div", "route");
      d.id = "route-" + ri;
      d.appendChild(el("h3", null, I18N.routeField(ri, "n")));
      d.appendChild(el("p", "rm", I18N.routeField(ri, "meta")));
      d.appendChild(el("p", "rd", I18N.routeField(ri, "d")));
      var ids = el("ol", "route-stops");
      (r.ids || []).forEach(function (id) {
        var it = APP.byId(id);
        if (!it) return;
        var stop = el("li");
        var b = el("button", null, it.vn + " · " + APP.nameOf(it) + (APP.isEaten(id) ? " ✓" : ""));
        b.type = "button";
        b.addEventListener("click", function () {
          var c = cards[id];
          if (c) {
            c.classList.remove("hidden");
            c.scrollIntoView({ behavior: "smooth", block: "center" });
          }
          setTimeout(function () { openDrawer(id); }, 420);
        });
        stop.appendChild(b);
        ids.appendChild(stop);
      });
      d.appendChild(ids);
      var add = el("button", "travel-secondary", I18N.t("加入整条路线"));
      add.type = "button";
      add.addEventListener("click", function () {
        if (!state.wanted) state.wanted = {};
        (r.ids || []).forEach(function (id) {
          if (APP.byId(id) && !state.wanted[id]) state.wanted[id] = Date.now();
        });
        APP.saveNow();
        renderGrid();
        APP.toast(I18N.t("路线已加入想吃清单"));
      });
      d.appendChild(add);
      wrap.appendChild(d);
    });
  }

  /* ── 吃之前 ── */
  function renderKnow() {
    var ul = document.getElementById("know");
    HN.TIPS.forEach(function (t, ti) {
      var li = el("li");
      li.appendChild(el("span", "kk", I18N.tipField(ti, "k")));
      li.appendChild(el("span", null, I18N.tipField(ti, "v")));
      ul.appendChild(li);
    });
  }

  /* ── 备份 ── */
  function initBackup() {
    var box = document.getElementById("backupBox");
    document.getElementById("btnCopy").addEventListener("click", function () {
      var text = JSON.stringify(state);
      box.value = text;
      box.select();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text)
          .then(function () { APP.toast(I18N.t("已复制")); })
          .catch(function () { APP.toast(I18N.t("已选中，按 Ctrl+C")); });
      } else {
        APP.toast(I18N.t("已选中，按 Ctrl+C"));
      }
    });
    document.getElementById("btnRestore").addEventListener("click", function () {
      var raw = box.value.trim();
      if (!raw) { APP.toast(I18N.t("先把备份粘进来")); return; }
      var o;
      try { o = JSON.parse(raw); } catch (e) { APP.toast(I18N.t("这段读不出来")); return; }
      if (!o || typeof o !== "object" || !o.eaten) { APP.toast(I18N.t("格式不对")); return; }
      state.eaten = o.eaten;
      state.wanted = o.wanted || {};
      state.notes = o.notes || {};
      state.journal = o.journal || {};
      if (Array.isArray(o.custom)) {
        var have = {};
        state.custom.forEach(function (c) { have[c.id] = true; });
        o.custom.forEach(function (c) { if (!have[c.id]) state.custom.push(c); });
      }
      if (typeof o.target === "string" && /^\d{4}-\d{2}-\d{2}$/.test(o.target)) {
        state.target = o.target;
        document.getElementById("target").value = o.target;
      }
      APP.saveNow();
      renderGrid();
      APP.toast(I18N.t("已恢复"));
    });
    var armed = false, t = null;
    document.getElementById("btnClear").addEventListener("click", function () {
      var b = this;
      if (!armed) {
        armed = true;
        b.textContent = I18N.t("再点一次清空");
        t = setTimeout(function () { armed = false; b.textContent = I18N.t("清空"); }, 4000);
        return;
      }
      clearTimeout(t); armed = false; b.textContent = I18N.t("清空");
      state.eaten = {}; state.wanted = {}; state.notes = {}; state.journal = {}; state.custom = [];
      APP.saveNow();
      renderGrid();
      APP.toast(I18N.t("已清空"));
    });
  }

  /* ── 顶部工具 ── */
  function initTools() {
    var details = document.querySelector(".filter-details");
    if (details && window.matchMedia) {
      var compact = window.matchMedia("(max-width:720px)");
      function setDetails() { details.open = !compact.matches; }
      setDetails();
      if (compact.addEventListener) compact.addEventListener("change", setDetails);
    }
    document.getElementById("regionSeg").addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      state.region = b.dataset.r;
      APP.save();
      Array.prototype.forEach.call(this.children, function (x) {
        x.setAttribute("aria-pressed", x === b ? "true" : "false");
      });
      applyFilter();
    });
    document.getElementById("viewSeg").addEventListener("click", function (e) {      var b = e.target.closest("button");
      if (!b) return;
      view = b.dataset.v;
      Array.prototype.forEach.call(this.children, function (x) {
        x.setAttribute("aria-pressed", x === b ? "true" : "false");
      });
      applyFilter();
    });
    document.getElementById("sortSeg").addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      state.sort = b.dataset.s;
      APP.save();
      Array.prototype.forEach.call(this.children, function (x) {
        x.setAttribute("aria-pressed", x === b ? "true" : "false");
      });
      applyFilter();
    });
    document.getElementById("modeSeg").addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      state.mode = b.dataset.m;
      APP.save();
      Array.prototype.forEach.call(this.children, function (x) {
        x.setAttribute("aria-pressed", x === b ? "true" : "false");
      });
      applyFilter();
    });
    document.getElementById("whenSeg").addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      state.when = b.dataset.w;
      APP.save();
      Array.prototype.forEach.call(this.children, function (x) {
        x.setAttribute("aria-pressed", x === b ? "true" : "false");
      });
      applyFilter();
    });

    var q = document.getElementById("q");
    var reset = document.getElementById("resetFilters");
    if (reset) reset.addEventListener("click", function () {
      if (cityKey) {
        cityKey = "";
        var url = new URL(location.href); url.searchParams.delete("city");
        history.replaceState(null, "", url.href);
        showCityFilter();
      }
      state.filter = "all";
      state.region = "all";
      state.when = "all";
      state.sort = "default";
      state.mode = "grid";
      view = "all";
      query = "";
      q.value = "";
      syncChips();
      [
        ["regionSeg", "r", "all"],
        ["viewSeg", "v", "all"],
        ["sortSeg", "s", "default"],
        ["modeSeg", "m", "grid"],
        ["whenSeg", "w", "all"]
      ].forEach(function (spec) {
        Array.prototype.forEach.call(document.getElementById(spec[0]).children, function (x) {
          x.setAttribute("aria-pressed", x.dataset[spec[1]] === spec[2] ? "true" : "false");
        });
      });
      APP.save();
      applyFilter();
    });
    var t = null;
    q.addEventListener("input", function () {
      clearTimeout(t);
      t = setTimeout(function () {
        query = q.value.trim();
        applyFilter();
      }, 120);
    });
    q.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { q.value = ""; query = ""; applyFilter(); q.blur(); }
    });

    var tgt = document.getElementById("target");
    tgt.value = state.target;
    tgt.addEventListener("change", function () {
      if (/^\d{4}-\d{2}-\d{2}$/.test(tgt.value)) {
        state.target = tgt.value;
        APP.saveNow();
        refreshStats();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "/" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA") {
        e.preventDefault();
        q.focus();
      }
    });
  }

  /* ── 深链 ── */
  function deepLink() {
    var m = /[?&]focus=([^&]+)/.exec(location.search);
    if (!m) return;
    var id = decodeURIComponent(m[1]);
    if (!APP.byId(id)) return;
    var c = cards[id];
    if (c) {
      c.classList.remove("hidden");
      c.scrollIntoView({ block: "center" });
    }
    openDrawer(id);
  }

  /* ── 加一条 ── */
  function renderAddCard() {
    var wrap = document.getElementById("addWrap");
    wrap.textContent = "";
    var box = el("div", "addcard");
    box.appendChild(el("h3", null, I18N.t("吃到单子外的东西？加进来")));
    box.appendChild(el("p", "hint", I18N.t("会归到「我的发现」，照样能打卡、加照片。")));
    var row = el("div", "row");
    var i1 = el("input"); i1.placeholder = I18N.t("越南语名 / 店名"); i1.autocomplete = "off";
    var i2 = el("input"); i2.placeholder = I18N.t("中文叫什么"); i2.autocomplete = "off";
    var i3 = el("input"); i3.placeholder = I18N.t("在哪、怎么吃、多少钱"); i3.autocomplete = "off";
    row.appendChild(i1); row.appendChild(i2); row.appendChild(i3);
    box.appendChild(row);
    var acts = el("div", "acts");
    var btn = el("button", "btn gold", I18N.t("加进食单"));
    btn.type = "button";
    acts.appendChild(btn);
    box.appendChild(acts);
    wrap.appendChild(box);

    btn.addEventListener("click", function () {
      var vn = i1.value.trim(), zh = i2.value.trim(), tip = i3.value.trim();
      if (!vn && !zh) { i1.focus(); APP.toast(I18N.t("至少写个名字")); return; }
      var it = { id: "c" + Date.now().toString(36), vn: vn || zh, zh: zh || vn,
                 cat: "mine", area: "", tip: tip, rating: 0 };
      state.custom.push(it);
      APP.saveNow();
      var c = makeCard(it, 0);
      cards[it.id] = c;
      document.getElementById("grid").appendChild(c);
      paintCardState(it.id);
      i1.value = ""; i2.value = ""; i3.value = "";
      state.filter = "mine";
      APP.save();
      applyFilter();
      APP.toast(I18N.t("加好了"));
      c.scrollIntoView({ block: "center", behavior: "smooth" });
    });
  }

  /* ── 启动 ── */
  if (HN.CATS.every(function (c) { return c.k !== state.filter; })) state.filter = "all";
  buildChips();
  showCityFilter();
  renderRoutes();
  renderKnow();
  renderAddCard();
  initBackup();
  initTools();
  APP.loadPhotos().then(APP.pullState).then(renderGrid);

  /* 断网拍的照片补传成功后，重排一次 */
  window.addEventListener("hn-synced", function () {
    APP.loadPhotos().then(renderGrid);
  });
  Array.prototype.forEach.call(document.getElementById("sortSeg").children, function (x) {
    x.setAttribute("aria-pressed", x.dataset.s === state.sort ? "true" : "false");
  });
  Array.prototype.forEach.call(document.getElementById("regionSeg").children, function (x) {
    x.setAttribute("aria-pressed", x.dataset.r === (state.region || "all") ? "true" : "false");
  });
  Array.prototype.forEach.call(document.getElementById("modeSeg").children, function (x) {
    x.setAttribute("aria-pressed", x.dataset.m === (state.mode || "grid") ? "true" : "false");
  });
  Array.prototype.forEach.call(document.getElementById("whenSeg").children, function (x) {
    x.setAttribute("aria-pressed", x.dataset.w === (state.when || "all") ? "true" : "false");
  });
  /* 锚点滚到区块 */
  if (location.hash) {
    var target = document.querySelector(location.hash);
    if (target) setTimeout(function () { target.scrollIntoView({ block: "start" }); }, 60);
  }
})();
