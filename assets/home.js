/* 首页 · 城市与风味导览 */
(function () {
  "use strict";
  APP.load();
  APP.initTheme();
  APP.initSky();
  var cities = [
    { key: "hanoi", name: "河内", vn: "Hà Nội", region: "北部" },
    { key: "hue", name: "顺化", vn: "Huế", region: "中部" },
    { key: "hoian", name: "会安", vn: "Hội An", region: "中部" },
    { key: "danang", name: "岘港", vn: "Đà Nẵng", region: "中部" },
    { key: "saigon", name: "胡志明市", vn: "Sài Gòn", region: "南部" }
  ];
  function node(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function cityCards() {
    var grid = document.getElementById("cityGrid");
    cities.forEach(function (c) {
      var a = node("a", "city-card city-" + c.key);
      a.href = "plan.html?city=" + c.key + "#list";
      a.appendChild(node("span", "city-region", I18N.t(c.region)));
      a.appendChild(node("span", "city-vn", c.vn));
      a.appendChild(node("strong", "", I18N.t(c.name)));
      grid.appendChild(a);
    });
  }
  function render() {
    var items = APP.allItems(), done = APP.doneCount();
    document.getElementById("homeProgressText").textContent =
      I18N.tf("已品尝 {0} / {1} 道菜", done, items.length);
    document.getElementById("homeProgressFill").style.width =
      (items.length ? done / items.length * 100 : 0) + "%";
    var picks = document.getElementById("picks");
    picks.textContent = "";
    var day = Math.floor(Date.now() / 86400000);
    var pool = items.filter(function (it) { return !APP.isEaten(it.id); });
    if (!pool.length) pool = items.slice();
    function score(it) {
      var h = day % 65521;
      for (var i = 0; i < it.id.length; i++) h = (h * 31 + it.id.charCodeAt(i)) % 65521;
      return h;
    }
    pool.sort(function (a, b) {
      return Number(!!APP.state.wanted[b.id]) - Number(!!APP.state.wanted[a.id]) || score(a) - score(b);
    });
    pool.slice(0, 4).forEach(function (it) {
      var a = node("a", "travel-pick");
      a.href = "plan.html?focus=" + encodeURIComponent(it.id);
      var thumb = node("span", "travel-pick-art");
      var url = APP.photoOf(it.id);
      if (url) {
        var im = node("img"); im.src = APP.thumb(url); im.alt = ""; im.loading = "lazy";
        im.onerror = function () { im.replaceWith(APP.dishArt(it.cat, it.id)); };
        thumb.appendChild(im);
      } else thumb.appendChild(APP.dishArt(it.cat, it.id));
      a.appendChild(thumb);
      var copy = node("span", "travel-pick-copy");
      copy.appendChild(node("strong", "", it.vn));
      copy.appendChild(node("span", "", APP.nameOf(it) + (APP.areaOf(it) ? " · " + APP.areaOf(it) : "")));
      a.appendChild(copy);
      picks.appendChild(a);
    });
  }
  document.querySelectorAll("[data-travel-i18n]").forEach(function (n) {
    n.textContent = I18N.t(n.textContent.trim());
  });
  document.getElementById("heroCounts").textContent =
    I18N.tf("{0} 道菜 · {1} 条路线", HN.ITEMS.length, HN.ROUTES.length);
  cityCards();
  var routes = document.getElementById("homeRoutes");
  HN.ROUTES.slice(0, 3).forEach(function (r, i) {
    var a = node("a", "travel-route-link");
    a.href = "plan.html#route-" + i;
    a.appendChild(node("strong", "", I18N.routeField(i, "n")));
    a.appendChild(node("span", "", I18N.routeField(i, "meta")));
    routes.appendChild(a);
  });
  APP.mountSearch(document.getElementById("q"), {
    onPick: function (it) { location.href = "plan.html?focus=" + encodeURIComponent(it.id); }
  });
  APP.loadPhotos().then(APP.pullState).then(render);
  window.addEventListener("hn-synced", function () { APP.loadPhotos().then(render); });
})();
