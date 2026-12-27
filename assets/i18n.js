/* 越南食单 · 语言切换（中文 / English）。
   选择保存在 localStorage 的 hn-lang；也可以用 ?lang=en 直接打开英文版。
   界面文案字典 D 按中文原文做键；菜名/说明在 data-en.js 里按菜 id 对应。 */
window.I18N = (function () {
  "use strict";
  var KEY = "hn-lang";
  var lang = "zh";
  try {
    var saved = localStorage.getItem(KEY);
    if (saved === "en" || saved === "zh") lang = saved;
  } catch (e) {}
  try {
    var m = /[?&]lang=(en|zh)\b/i.exec(location.search);
    if (m) {
      lang = m[1].toLowerCase();
      try { localStorage.setItem(KEY, lang); } catch (e2) {}
      if (history.replaceState) {
        var clean = location.search.replace(/([?&])lang=(en|zh)\b&?/i, function (_, p) { return p === "?" ? "?" : "&"; })
          .replace(/[?&]$/, "");
        history.replaceState(null, "", location.pathname + clean + location.hash);
      }
    }
  } catch (e) {}

  var D = {
    /* ── 标题 / 品牌 ── */
    "Vietnam Eats · 越南食单": "Vietnam Eats · Vietnamese Food Guide",
    "食单 · 越南美食探索": "Food List · Vietnam Eats",
    "传照片 · 越南食单": "Add Photos · Vietnam Eats",
    "越南食单": "Vietnam Eats",
    "越南美食探索": "Vietnam Eats",
    "越南美食探索计划": "Vietnam Eats Project",

    /* ── 首页 ── */
    "搜越南语名、中文名、地区或店名": "Search by name, region or shop",
    "搜索越南语名、中文名、地区或店名": "Search by name, region or shop",
    "共 — 样": "of — dishes",
    "共 0 样": "of 0 dishes",
    "7 条走法": "7 routes",
    "切换主题": "Toggle theme",
    "切换到浅色": "Switch to light mode",
    "切换到深色": "Switch to dark mode",
    "四星期 · 把这条街吃穿": "Four weeks · eat your way across Vietnam",
    "食单": "Food List",
    "按街区筛，点开看怎么吃": "Filter by area, tap for how to eat it",
    "走法": "Routes",
    "按街区串起路线，一次出门吃一串": "Area-by-area routes — one outing, one string of dishes",
    "相册": "Album",
    "你拍的照片都在这儿": "All your photos live here",
    "栏目": "Sections",
    "吃之前": "Before You Go",
    "今天吃哪样": "What to Eat Today",
    "进度": "Progress",
    "共": "of",
    "样": "dishes",
    "已吃": "Eaten",
    "最近打卡": "Recent check-ins",
    "备份与恢复": "Backup & Restore",
    "手机传图": "Add Photos",
    "有照片的已经算吃过了（共 {0} 样）": "Dishes with photos already count as eaten ({0} total)",
    "还没打卡。去食单点第一个。": "Nothing checked in yet. Pick your first dish on the Food List.",
    "接下来想吃": "Want to Eat Next",
    "还有 {0} 天": "{0} days left",
    "就是今天走": "Leaving today",
    "已过 {0} 天": "{0} days past",
    "离越 {0}": "Leaving {0}",

    /* ── 食单页 ── */
    "筛这一页": "Filter this page",
    "按菜名筛选": "Filter by dish name",
    "首页": "Home",
    "按街区筛，点卡片看细节，右下角加照片。": "Filter by area, tap a card for details, add photos from the corner.",
    "按类别筛选": "Filter by category",
    "全国": "All",
    "北部": "North",
    "中部": "Central",
    "南部": "South",
    "全部": "All",
    "没吃": "To try",
    "想吃": "Wishlist",
    "原序": "Default",
    "评分": "Rating",
    "我的榜": "My Ranking",
    "卡片": "Cards",
    "街区": "By area",
    "全时段": "Any time",
    "早上": "Morning",
    "中午": "Noon",
    "晚上": "Evening",
    "按街区": "By area",
    "没有符合条件的菜。试试清除筛选条件。": "No dishes match. Try clearing the filters.",
    "清除筛选": "Clear filters",
    "按街区串成一串，一次出门吃一条": "Each route strings dishes together by area — one outing, one route",
    "点路线里的菜名，会跳到那张卡片。比按单子随机挑省事。": "Tap a dish name in a route to jump to its card — easier than picking at random.",
    "你拍的都在这儿": "All your photos",
    "在食单里把照片拖到卡片上，或者直接把文件扔进": "Drag photos onto cards in the list, or drop files into",
    "文件夹，刷新就有。": "and refresh.",
    "还没有照片。": "No photos yet.",
    "水、价格、点单": "Water, prices, ordering",
    "换设备 / 备份": "Switch device / Backup",
    "打卡和笔记存在这台电脑的浏览器里。复制下面这串，到别的设备粘回去就能恢复。": "Your check-ins and notes live in this browser. Copy the string below and paste it on another device to restore them.",
    "复制备份": "Copy backup",
    "恢复": "Restore",
    "清空": "Clear",
    "备份文本粘在这里": "Paste backup text here",
    "离越日期": "Departure date",
    "改这个，倒计时和「每天吃几样」会重算。": "Change this and the countdown and dishes-per-day recalculate.",
    "吃到单子外的东西？加进来": "Ate something not on the list? Add it",
    "会归到「我的发现」，照样能打卡、加照片。": "It goes under “My Finds” — you can check it in and add photos like any other.",
    "越南语名 / 店名": "Vietnamese name / shop",
    "中文叫什么": "Name in English",
    "在哪、怎么吃、多少钱": "Where, how to eat, how much",
    "加进食单": "Add to list",
    "至少写个名字": "Enter at least a name",
    "加好了": "Added",
    "我的发现": "My Finds",
    "共 {0} 样": "{0} dishes",
    "当季": "Seasonal",
    "勇气": "Brave",
    "打卡": "Check in",
    "♡ 想吃": "♡ Want",
    "♥ 已想吃": "♥ Wanted",
    "把 {0} 加入想吃清单": "Add {0} to your wishlist",
    "从想吃清单移除": "Remove from wishlist",
    "加入想吃清单": "Add to wishlist",
    "加照片": "Add photo",
    "给 {0} 加照片": "Add a photo to {0}",
    "记一笔": "Add note",
    "给 {0} 记一笔": "Add a note for {0}",
    "还没有想吃的菜。点开卡片，把想尝的菜加入清单。": "No wishlist dishes yet. Open a card and add the ones you want to try.",
    "这个筛选下什么都没有。": "Nothing matches this filter.",
    "哪个更想再吃一次？": "Which would you rather eat again?",
    "刚吃的和最近吃过的比一下。攒够十几次，你的私人榜就出来了。": "Compare what you just ate with a recent favourite. After a dozen or so, your personal ranking takes shape.",
    "跳过": "Skip",
    "记下了 · 切到「我的榜」看排名": "Noted · switch to “My Ranking” to see the standings",
    "显示 {0}/{1} · 横滑 →": "Showing {0}/{1} · swipe →",
    "还没有想吃的菜。点卡片上的「♡ 想吃」加入清单。": "No wishlist dishes yet. Tap “♡ Want” on a card to add it.",
    "还剩 {0} 样 · 每天 {1} 样": "{0} left · {1} per day",
    "还剩 {0} 样 · 还有 {1} 天": "{0} left · {1} days to go",
    "还剩 {0} 样 · 今天走": "{0} left · leaving today",
    "还剩 {0} 样": "{0} left",
    "{0} / {1} 已吃": "{0} / {1} eaten",
    "共 {0} 样 · 已吃 {1} 样 · 点卡片看细节，加照片": "{0} dishes · {1} eaten · tap a card for details, add photos",
    "加入想吃清单：{0}": "Added to wishlist: {0}",
    "已从想吃清单移除：{0}": "Removed from wishlist: {0}",
    "取消打卡：{0}": "Unchecked: {0}",
    "打卡：{0} · 吃掉一样": "Checked in: {0} · one down",
    "打卡：{0}": "Checked in: {0}",
    "食单 · {0}": "List · {0}",
    "关闭": "Close",
    "设为封面": "Set as cover",
    "当前封面": "Current cover",
    "封面换了": "Cover updated",
    "换不了，再试一次": "Couldn't change it — try again",
    "在哪": "Where",
    "大概价": "Price",
    "参考：{0}": "Reference: {0}",
    "在 Google 地图中搜索": "Search on Google Maps",
    "在 Google 地图中搜索 {0}：{1}": "Search Google Maps for {0}: {1}",
    "吃完了什么感觉，多少钱，下次还来吗": "How was it? How much? Coming back?",
    "♡ 加入想吃": "♡ Add to wishlist",
    "换照片": "Change photo",
    "删除照片": "Delete photo",
    "再点一次确认": "Tap again to confirm",
    "照片已删": "Photo deleted",
    "删不掉": "Couldn't delete",
    "已吃 · 点一下取消": "Eaten · tap to undo",
    "打卡吃掉": "Mark as eaten",
    "♥ 已想吃 · 点一下移除": "♥ On wishlist · tap to remove",
    "♡ 加入想吃清单": "♡ Add to wishlist",
    "点这里选照片，或把图片拖进来": "Tap to choose a photo, or drop one here",
    "第 {0} 张": "Photo {0}",
    "{0} 条走法": "{0} routes",
    "已复制": "Copied",
    "已选中，按 Ctrl+C": "Selected — press Ctrl+C",
    "先把备份粘进来": "Paste a backup first",
    "这段读不出来": "Couldn't read that",
    "格式不对": "Wrong format",
    "已恢复": "Restored",
    "再点一次清空": "Tap again to clear",
    "已清空": "Cleared",
    "只能放图片": "Images only",
    "太大了，25MB 以内": "Too large — 25 MB max",
    "处理中…": "Processing…",
    "存在这台设备了": "Saved on this device",
    "传好了": "Uploaded",
    "照片没传上：": "Upload failed: ",
    "读取失败": "couldn't read file",
    "转换失败": "Conversion failed",
    "这张图读不了": "Couldn't read this image",

    /* ── 传图页 ── */
    "云同步": "Cloud Sync",
    "密码只在本机计算空间编号，不会上传。默认服务中，同步码是云端空间的访问钥匙，拿到它的人可以读写数据；自建 Worker 设置 SHARED_KEY 后，API 还会校验 X-Key。首次登录会把本机的打卡和未同步照片导入该空间。请用长随机密码并妥善保管同步码。": "Your password becomes a space ID on this device only — it is never uploaded. On the default service the sync code is the key to your cloud space: anyone holding it can read and write your data. A self-hosted Worker can additionally require X-Key when SHARED_KEY is set. First sign-in imports this device's check-ins and unsynced photos into that space. Use a long random password and keep the sync code safe.",
    "同步密码（建议 16 位以上随机密码）": "Sync password (16+ random characters recommended)",
    "生成随机密码": "Generate random password",
    "保存并重载": "Save & reload",
    "复制同步码": "Copy sync code",
    "已有同步码？直接粘贴即可；它可以在其他设备恢复这个空间。": "Already have a sync code? Paste it — it restores this space on another device.",
    "同步码（40 位十六进制）": "Sync code (40 hex characters)",
    "用这个同步码": "Use this sync code",
    "自建 Worker（可选）": "Self-hosted Worker (optional)",
    "填入你的 Worker 地址。若设置了 SHARED_KEY，API 操作还要填同一个 X-Key；图片链接仍由同步码保护。密钥只保存在本机浏览器。": "Enter your Worker URL. If SHARED_KEY is set, API calls also need the same X-Key; image links are still protected by the sync code. Keys stay in this browser only.",
    "可选 X-Key（仅自建 Worker）": "Optional X-Key (self-hosted Worker only)",
    "保存地址与密钥": "Save URL & key",
    "给菜加照片": "Add photos to dishes",
    "点一道菜 → 拍照或从相册挑。手机上会先摆正、加白边、压到 1600×1200 再传，传完立刻生效。": "Tap a dish → take a photo or pick one. On your phone it's auto-rotated, white-bordered and resized to 1600×1200 before upload — live right away.",
    "搜菜名 / 区域": "Search dish / area",
    "搜索菜": "Search dishes",
    "一次一张。同一道菜可以传多张，第一张当封面。": "One photo at a time. A dish can have many; the first one becomes its cover.",
    "照片存在": "Photos live in",
    "这台设备的浏览器": "this device's browser",
    "里；登录云同步后手机电脑共用一份。": "; after signing in to Cloud Sync, phone and computer share one copy.",
    "照片": "Photos",
    "＋ 再加一张": "＋ Add another",
    "这道菜还没有照片。点下面加一张。": "No photos for this dish yet. Tap below to add one.",
    "删": "Delete",
    "确认": "Confirm",
    "删了": "Deleted",
    "存在这台手机里了": "Saved on this phone",
    "图片不能超过 25 MB，请先压缩后再试": "Image must be under 25 MB — compress it first",
    "这个浏览器不让存，换个浏览器试试": "This browser won't let us save — try another browser",
    "这张图读不了，换一张试试": "Couldn't read this image — try another one",
    "已连接 · 同步码 {0}…": "Connected · code {0}…",
    "已连接云端。默认服务用同步码保护空间；自建 Worker 可额外要求 X-Key。": "Connected to the cloud. The default service protects your space with the sync code; a self-hosted Worker can also require an X-Key.",
    "未登录 —— 点这里，数据才能同步": "Not signed in — tap here to enable sync",
    "当前浏览器不支持随机密码生成": "This browser can't generate random passwords",
    "已生成 64 位随机密码；保存后记得复制同步码": "Generated a 64-character random password; after saving, remember to copy the sync code",
    "密码至少 4 位": "Password must be at least 4 characters",
    "这个浏览器不支持加密，用下面的同步码": "This browser can't encrypt — use the sync code below",
    "这个密码会切换到另一份云端空间；本机当前打卡会同步到新空间，旧空间数据不会删除。继续吗？": "This password switches to a different cloud space. Check-ins on this device will sync to the new space; data in the old space won't be deleted. Continue?",
    "已连接 {0}": "Connected {0}",
    "失败：": "Failed: ",
    "失败了：": "Failed: ",
    "同步码不对，应为 40 位十六进制字符": "Wrong sync code — it should be 40 hex characters",
    "先设密码": "Set a password first",
    "同步码已复制": "Sync code copied",

    /* ── 登录条 / 弹窗 / 底部导航 ── */
    "{0} 张": "{0} photos",
    "已登录 · 同步码 {0}…": "Signed in · code {0}…",
    "退出": "Sign out",
    "还没登录，现在只存在这台设备": "Not signed in — saved on this device only",
    "登录同步": "Sign in to sync",
    "进入你的食单": "Enter your list",
    "输入同步密码，回到自己的照片和打卡。首次使用可在「手机传图」页生成随机密码；同步码不要分享给别人。": "Enter your sync password to get your photos and check-ins back. First time? Generate a random password on the Add Photos page. Never share your sync code.",
    "密码（至少 4 位）": "Password (at least 4 characters)",
    "进入": "Enter",
    "至少 4 位": "At least 4 characters",
    "这个浏览器不支持加密": "This browser doesn't support encryption",
    "正在进入…": "Signing in…",
    "传图": "Photos",
    "主导航": "Main navigation",

    /* ── 搜索 / 时间 ── */
    "没找到。换个词试试，或直接翻食单。": "Nothing found. Try another word, or browse the list.",
    "没找到。换个词试试。": "Nothing found. Try another word.",
    "刚刚": "just now",
    "{0} 分钟前": "{0} min ago",
    "{0} 小时前": "{0} h ago",
    "昨天": "yesterday",
    "{0} 天前": "{0} days ago",
    "{0} 张照片补传好了": "{0} pending photos uploaded"
  };

  var HOOD = {
    "河内": "Hanoi", "顺化": "Hue", "会安": "Hoi An", "岘港": "Da Nang",
    "芽庄": "Nha Trang", "海防": "Hai Phong", "义安": "Nghe An",
    "西北山区": "Northwest Highlands", "东北山区": "Northeast Highlands",
    "湄公河三角洲": "Mekong Delta", "西原": "Central Highlands",
    "西贡": "Ho Chi Minh City", "全国都有": "Nationwide"
  };
  var AREA_FALLBACK = {
    bac: { zh: "河内", en: "Hanoi" },
    trung: { zh: "越南中部", en: "Central Vietnam" },
    nam: { zh: "越南南部", en: "Southern Vietnam" },
    all: { zh: "越南", en: "Vietnam" }
  };

  Object.assign(D, {
  "越南旅行美食指南": "Vietnamese food travel guide",
  "越南食单": "Vietnam Eats",
  "从街边的一碗粉开始，发现越南的城市与风味。": "Discover Vietnam through its cities and a bowl of street-side noodles.",
  "开始探索": "Start exploring",
  "我的日记": "My journal",
  "按城市探索": "Explore by city",
  "选一座城市，看看当地值得尝的味道。": "Choose a city to discover its dishes.",
  "全部食单": "All dishes",
  "今天吃什么": "What to eat today",
  "从你的想吃清单和食单中挑选。": "Picked from your wishlist and the food guide.",
  "浏览食单": "Browse dishes",
  "我的旅行记录": "My travel record",
  "查看日记": "View journal",
  "美食路线": "Food routes",
  "跟着路线，一站一站品尝。": "Follow a route, one stop at a time.",
  "查看路线": "View routes",
  "探索": "Explore",
  "路线": "Routes",
  "日记": "Journal",
  "河内": "Hanoi",
  "顺化": "Huế",
  "会安": "Hội An",
  "岘港": "Đà Nẵng",
  "胡志明市": "Ho Chi Minh City",
  "正在探索{0}": "Exploring {0}",
  "查看全部城市": "All cities",
  "已品尝 {0} / {1} 道菜": "Tried {0} of {1} dishes",
  "加入整条路线": "Save route to wishlist",
  "路线已加入想吃清单": "Route added to your wishlist",
  "添加日记照片": "Add a journal photo"
});

  Object.assign(D, {
    "筛选与排序": "Filters and sorting",
    "美食日记": "Food journal",
    "打开菜品详情记录日期、花费和评分，也可以添加照片。": "Open a dish to record its date, cost and rating, or add a photo.",
    "还没有日记，先在菜品详情里记录一餐。": "Your journal is empty. Open a dish to record your first meal.",
    "按日期回看照片和品尝记录": "Review photos and tasting records by date",
    "我的品尝记录": "My tasting record",
    "品尝日期": "Tasting date",
    "实际花费": "Amount spent",
    "个人评分": "My rating",
    "未评分": "Unrated",
    "越南盾": "VND",
    "未记录日期": "Date unknown",
    "葱与香草": "Scallions and herbs",
    "牛肉片": "Sliced beef",
    "牛肉河粉": "Beef pho",
    "{0} 道菜 · {1} 条路线": "{0} dishes · {1} routes",
    "最近记录 {0} · {1} 道菜": "Latest records {0} · {1} dishes"
  });
  function t(s) {
    if (lang !== "en") return s;
    return Object.prototype.hasOwnProperty.call(D, s) ? D[s] : s;
  }
  function tf(s) {
    var out = t(s);
    for (var i = 1; i < arguments.length; i++) {
      out = out.split("{" + (i - 1) + "}").join(arguments[i]);
    }
    if (lang === "en") {
      out = out.replace(/\b1 days\b/g, "1 day").replace(/\b1 photos\b/g, "1 photo")
               .replace(/\b1 dishes\b/g, "1 dish").replace(/\b1 routes\b/g, "1 route");
    }
    return out;
  }
  function enData() { return (window.HN && window.HN.EN) || {}; }
  function itemEn(it) { return (enData().items || {})[(it && it.id) || ""] || {}; }

  function nameOf(it) {
    if (!it) return "";
    if (lang === "en") {
      var e = itemEn(it);
      return e.name || it.zh || it.vn || "";
    }
    return it.zh || it.vn || "";
  }
  function areaOf(it) {
    if (!it) return "";
    if (lang === "en") {
      var e = itemEn(it);
      return e.area != null ? e.area : "";
    }
    return it.area || "";
  }
  function tipOf(it) {
    if (!it) return "";
    if (lang === "en") {
      var e = itemEn(it);
      return e.tip != null ? e.tip : (it.tip || "");
    }
    return it.tip || "";
  }
  function shopOf(it) {
    if (!it) return "";
    if (lang === "en") {
      var e = itemEn(it);
      return e.shop != null ? e.shop : (it.shop || "");
    }
    return it.shop || "";
  }
  function badgeOf(it) {
    if (!it || !it.badge) return "";
    return lang === "en" ? t(it.badge) : it.badge;
  }
  var PRICE_UNITS = [
    [/\/\s*锅/g, "/pot"], [/\/\s*人/g, "/ person"], [/\/\s*条/g, "/roll"],
    [/\/\s*串/g, "/skewer"], [/\/\s*杯/g, "/glass"], [/\/\s*包/g, "/pack"]
  ];
  function priceOf(it) {
    var p = (it && it.price) || "";
    if (lang !== "en" || !p) return p;
    PRICE_UNITS.forEach(function (r) { p = p.replace(r[0], r[1]); });
    return p;
  }
  function catName(k) {
    var cats = (window.HN && window.HN.CATS) || [];
    for (var i = 0; i < cats.length; i++) {
      if (cats[i].k === k) {
        if (lang === "en") {
          var e = (enData().cats || {})[k];
          if (e) return e;
        }
        return cats[i].n;
      }
    }
    return lang === "en" ? "My Finds" : "我的发现";
  }
  function hoodName(h) {
    if (lang !== "en") return h;
    return HOOD[h] || h;
  }
  function areaFallback(region, which) {
    var f = AREA_FALLBACK[region || "all"] || AREA_FALLBACK.all;
    return which === "en" || (which == null && lang === "en") ? f.en : f.zh;
  }
  /* 路线 / 吃之前：按索引取 HN.ROUTES / HN.TIPS 对应英文 */
  function routeField(i, f) {
    var r = window.HN.ROUTES[i] || {};
    if (lang === "en") {
      var e = (enData().routes || [])[i];
      if (e && e[f] != null) return e[f];
    }
    return r[f];
  }
  function tipField(i, f) {
    var r = window.HN.TIPS[i] || {};
    if (lang === "en") {
      var e = (enData().tips || [])[i];
      if (e && e[f] != null) return e[f];
    }
    return r[f];
  }

  function setLang(next) {
    lang = next === "en" ? "en" : "zh";
    try { localStorage.setItem(KEY, lang); } catch (e) {}
  }

  /* 静态 HTML 里写死的中文：按文本节点 / placeholder / aria-label / title 精确替换 */
  var ATTRS = ["placeholder", "aria-label", "title"];
  function applyDOM(root) {
    if (lang !== "en") return;
    root = root || document.body;
    if (!root) return;
    try {
      if (root === document.body || root === document) {
        if (document.title && D[document.title.trim()]) document.title = D[document.title.trim()];
        var meta = document.querySelector('meta[name="apple-mobile-web-app-title"]');
        if (meta) meta.setAttribute("content", "Vietnam Eats");
      }
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
      var nodes = [], n;
      while ((n = w.nextNode())) {
        var p = n.parentNode && n.parentNode.nodeName;
        if (p === "SCRIPT" || p === "STYLE" || p === "NOSCRIPT") continue;
        nodes.push(n);
      }
      nodes.forEach(function (node) {
        var raw = node.nodeValue || "";
        var key = raw.trim();
        if (key && Object.prototype.hasOwnProperty.call(D, key)) {
          node.nodeValue = raw.replace(key, D[key]);
        }
      });
      var els = root.querySelectorAll("[placeholder],[aria-label],[title]");
      Array.prototype.forEach.call(els, function (el) {
        ATTRS.forEach(function (a) {
          var v = el.getAttribute(a);
          if (v && Object.prototype.hasOwnProperty.call(D, v.trim())) {
            el.setAttribute(a, D[v.trim()]);
          }
        });
      });
    } catch (e) {}
    document.documentElement.lang = "en";
  }

  if (lang === "en") applyDOM(document.body);

  return {
    get lang() { return lang; },
    t: t, tf: tf, setLang: setLang, applyDOM: applyDOM,
    nameOf: nameOf, areaOf: areaOf, tipOf: tipOf, shopOf: shopOf, badgeOf: badgeOf, priceOf: priceOf,
    catName: catName, hoodName: hoodName, areaFallback: areaFallback,
    routeField: routeField, tipField: tipField
  };
})();
