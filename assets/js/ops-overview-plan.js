(function (global) {
  "use strict";

  var chartInstances = {};
  var currentScope = "national";
  var currentStoreId = "";
  var currentStoreMarket = "";
  var storeQueryState = "empty";
  var currentTimeRange = "week";
  var currentStoreType = "direct";
  var currentDeviceType = "all";
  var topoMode = false;
  var topoOpen = { store: true, cloud: true, ipc: true, water: false, meter: false, dtu: false, ac: false, cold: false, fridge: false, waterDev: false, meterDev: false, acDev: false, coldDev: false };

  var DEVICE_TYPE_META = {
    all: { label: "全部设备", factor: 1 },
    meter: { label: "电表", factor: 0.202, access: 95.8, online: 93.8 },
    water: { label: "水表", factor: 0.221, access: 81.0, online: 94.1 },
    fridge: { label: "冰箱", factor: 0.302, access: 97.3, online: 95.4 },
    cold: { label: "冷库", factor: 0.106, access: 96.2, online: 94.1 },
    ac: { label: "空调", factor: 0.168, access: 95.2, online: 95.8 },
  };
  var customStart = "2026-11-04";
  var customEnd = "2026-11-10";

  var STORE_TYPE_META = {
    all: { label: "全部类型", factor: 1.34, rateDelta: -0.4 },
    direct: { label: "直营", factor: 1, rateDelta: 0 },
    indirect: { label: "非直营", factor: 0.34, rateDelta: -1.6 },
  };

  var TIME_CONFIG = {
    week: {
      label: "本周",
      trendMeta: "本周",
      alertMeta: "本周累计",
      compareLabel: "较昨日",
      points: 7,
      labels: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
      alertFactor: 1,
      workFactor: 1,
    },
    month: {
      label: "本月",
      trendMeta: "本月",
      alertMeta: "本月累计",
      compareLabel: "较上月",
      points: 4,
      labels: ["第1周", "第2周", "第3周", "第4周"],
      alertFactor: 4.2,
      workFactor: 4,
    },
    halfYear: {
      label: "近半年",
      trendMeta: "近半年",
      alertMeta: "近半年累计",
      compareLabel: "较上周期",
      points: 6,
      labels: ["5月", "6月", "7月", "8月", "9月", "10月"],
      alertFactor: 26,
      workFactor: 24,
    },
    year: {
      label: "近一年",
      trendMeta: "近一年",
      alertMeta: "近一年累计",
      compareLabel: "较上年同期",
      points: 12,
      labels: ["11月", "12月", "1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月"],
      alertFactor: 52,
      workFactor: 48,
    },
  };

  var PALETTE = {
    blue: { line: "#FFC72C", top: "rgba(255, 214, 90, 0.58)", bottom: "rgba(255, 199, 44, 0.22)" },
    sky: { line: "#FFD666", top: "rgba(255, 224, 138, 0.55)", bottom: "rgba(255, 214, 102, 0.20)" },
    teal: { line: "#F0B429", top: "rgba(255, 208, 96, 0.55)", bottom: "rgba(240, 180, 41, 0.20)" },
    green: { line: "#F0B429", top: "rgba(255, 208, 96, 0.55)", bottom: "rgba(240, 180, 41, 0.20)" },
    orange: { line: "#FFB347", top: "rgba(255, 196, 120, 0.55)", bottom: "rgba(255, 179, 71, 0.22)" },
    coral: { line: "#E85A4A", top: "rgba(240, 150, 140, 0.52)", bottom: "rgba(232, 90, 74, 0.20)" },
    purple: { line: "#F08A7A", top: "rgba(246, 180, 170, 0.50)", bottom: "rgba(240, 138, 122, 0.20)" },
    gray: { line: "#C8B89A", top: "rgba(220, 208, 184, 0.50)", bottom: "rgba(200, 184, 154, 0.20)" },
  };

  var COLORS = {
    yellow: PALETTE.orange.line,
    yellowFill: "rgba(255, 179, 71, 0.14)",
    blue: PALETTE.blue.line,
    blueFill: "rgba(255, 199, 44, 0.16)",
    green: PALETTE.teal.line,
    greenFill: "rgba(240, 180, 41, 0.16)",
    greenArea: PALETTE.teal.bottom,
    orange: PALETTE.orange.line,
    gray: PALETTE.gray.line,
    slate: PALETTE.teal.line,
    slateFill: PALETTE.teal.bottom,
    magenta: PALETTE.coral.line,
    indigo: PALETTE.purple.line,
  };

  function gradientFill(tone) {
    return function (ctx) {
      var chart = ctx.chart;
      var area = chart.chartArea;
      if (!area) return tone.top;
      var gradient = chart.ctx.createLinearGradient(0, area.top, 0, area.bottom);
      gradient.addColorStop(0, tone.top);
      gradient.addColorStop(1, tone.bottom);
      return gradient;
    };
  }

  var MARKET_META = {
    northeast: { label: "东北市场", factor: 0.22, ipcBase: 845, deviceBase: 28280 },
    southeast: { label: "东南市场", factor: 0.28, ipcBase: 1076, deviceBase: 35990 },
    southwest: { label: "西南市场", factor: 0.2, ipcBase: 768, deviceBase: 25710 },
    northwest: { label: "西北市场", factor: 0.18, ipcBase: 692, deviceBase: 23140 },
  };

  var STORES_BY_MARKET = {
    northeast: [
      { id: "ne-001", code: "1400001", name: "沈阳中街餐厅", scale: 0.34, storeType: "direct" },
      { id: "ne-002", code: "1400002", name: "大连青泥洼桥餐厅", scale: 0.31, storeType: "direct" },
      { id: "ne-003", code: "1400003", name: "哈尔滨中央大街餐厅", scale: 0.35, storeType: "indirect" },
      { id: "ne-004", code: "1400008", name: "大连罗斯福餐厅", scale: 0.28, storeType: "indirect" },
    ],
    southeast: [
      { id: "se-001", code: "3500001", name: "福州东百中心餐厅", scale: 0.33, storeType: "direct" },
      { id: "se-002", code: "3500002", name: "厦门SM城市广场餐厅", scale: 0.36, storeType: "direct" },
      { id: "se-003", code: "3200001", name: "南京新街口餐厅", scale: 0.31, storeType: "indirect" },
      { id: "se-004", code: "3100001", name: "上海南京东路餐厅", scale: 0.42, storeType: "direct" },
      { id: "se-005", code: "3300001", name: "杭州西湖餐厅", scale: 0.38, storeType: "indirect" },
    ],
    southwest: [
      { id: "sw-001", code: "5100001", name: "成都春熙路餐厅", scale: 0.35, storeType: "direct" },
      { id: "sw-002", code: "5000001", name: "重庆解放碑餐厅", scale: 0.32, storeType: "direct" },
      { id: "sw-003", code: "5300001", name: "昆明南屏街餐厅", scale: 0.33, storeType: "indirect" },
    ],
    northwest: [
      { id: "nw-001", code: "6100001", name: "西安钟楼餐厅", scale: 0.34, storeType: "direct" },
      { id: "nw-002", code: "6200001", name: "兰州张掖路餐厅", scale: 0.33, storeType: "direct" },
      { id: "nw-003", code: "6500001", name: "乌鲁木齐友好餐厅", scale: 0.33, storeType: "indirect" },
      { id: "nw-004", code: "6500008", name: "乌鲁木齐红山餐厅", scale: 0.24, storeType: "indirect" },
    ],
  };

  /** 门店IOT工程状况：设备类型固定 5 行（不含工控机），顺序不可变 */
  var ENGINEERING_ROWS = [
    {
      deviceType: "水表",
      deviceCount: 46020,
      pendingDeploy: 8732,
      deploying: 2186,
      deployed: 37288,
      accessRate: 96.67,
      onlineRate: 94.13,
    },
    {
      deviceType: "电表",
      deviceCount: 35606,
      pendingDeploy: 9318,
      deploying: 2107,
      deployed: 34122,
      accessRate: 95.83,
      onlineRate: 93.8,
    },
    {
      deviceType: "冰箱",
      deviceCount: 52418,
      pendingDeploy: 11798,
      deploying: 2347,
      deployed: 51002,
      accessRate: 97.3,
      onlineRate: 95.4,
    },
    {
      deviceType: "冷库",
      deviceCount: 18672,
      pendingDeploy: 6448,
      deploying: 1066,
      deployed: 17954,
      accessRate: 96.16,
      onlineRate: 94.05,
    },
    {
      deviceType: "空调",
      deviceCount: 29844,
      pendingDeploy: 8614,
      deploying: 1205,
      deployed: 28416,
      accessRate: 95.21,
      onlineRate: 95.76,
    },
  ];

  var NATIONAL = {
    scopeLabel: "全国",
    kpi: {
      ipcCount: 3842,
      ipcCountSub: "",
      ipcAccess: 96.8,
      ipcAccessDelta: 0.3,
      ipcOnline: 94.2,
      ipcOnlineDelta: -0.5,
      deviceCount: 128560,
      deviceCountSub: "",
      deviceAccess: 91.5,
      deviceAccessDelta: 0.2,
      deviceOnline: 88.3,
      deviceOnlineDelta: 0.1,
      pendingDeployStores: 412,
      pendingAcceptStores: 856,
      deferredAcceptStores: 186,
      rejectedAcceptStores: 64,
      acceptedStores: 5946,
      openAlerts: 186,
      handledAlerts: 1952,
      deviceRepairs: 328,
    },
    charts: {
      ipcCountTrend: [3788, 3796, 3804, 3815, 3822, 3831, 3842],
      deviceCountTrend: [126420, 126880, 127210, 127540, 127890, 128220, 128560],
      pendingDeployTrend: [468, 455, 442, 438, 428, 419, 412],
      pendingAcceptTrend: [790, 808, 822, 835, 844, 851, 856],
      deferredAcceptTrend: [210, 204, 198, 194, 191, 188, 186],
      rejectedAcceptTrend: [82, 79, 76, 73, 70, 67, 64],
      acceptedTrend: [5680, 5742, 5798, 5846, 5888, 5920, 5946],
      ipcAccessTrend: [95.2, 95.8, 96.1, 96.0, 96.5, 96.6, 96.8],
      ipcAcceptTrend: [74.8, 75.6, 76.2, 76.8, 77.4, 77.9, 78.4],
      deviceAccessTrend: [89.5, 90.1, 90.4, 90.8, 91.0, 91.2, 91.5],
      ipcOnlineTrend: [93.8, 94.5, 94.1, 93.9, 94.8, 94.0, 94.2],
      deviceOnlineTrend: [86.5, 87.2, 87.0, 87.8, 88.0, 88.1, 88.3],
      alerts: [1240, 386, 512],
      alertHandlingShare: [4520, 2510, 1808, 1207],
      northWork: [18, 22, 20, 25, 23, 21, 19],
      southWork: [24, 28, 26, 30, 29, 25, 23],
      workNew: [42, 38, 55, 48, 51, 46, 44],
      workDone: [36, 40, 49, 52, 50, 48, 47],
      repairDispatch: [28, 32, 30, 35, 33, 31, 29],
      repairComplete: [22, 26, 25, 30, 28, 27, 26],
    },
  };

  function pid(id) {
    if (!id) return id;
    if (id.charAt(0) === "#") id = id.slice(1);
    return id.indexOf("plan-") === 0 ? id : "plan-" + id;
  }

  function $(id) {
    return document.getElementById(pid(id));
  }

  function formatNum(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function formatPct(n) {
    return n.toFixed(1);
  }

  function parseIsoDate(value) {
    var parts = String(value || "").split("-");
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  }

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function formatChartDate(date) {
    return date.getFullYear() + "." + pad2(date.getMonth() + 1) + "." + pad2(date.getDate());
  }

  function formatUpdateTime(date) {
    return formatChartDate(date) + " " + pad2(date.getHours()) + ":" + pad2(date.getMinutes()) + ":" + pad2(date.getSeconds());
  }

  function updateRealtimeStamp() {
    var pane = document.querySelector('.content-pane[data-page-id="ops-overview-plan"]');
    if (!pane) return;
    var text = "更新于 " + formatUpdateTime(new Date());
    pane.querySelectorAll("[data-plan-update-time]").forEach(function (el) {
      el.textContent = text;
    });
  }

  function shiftDate(date, days) {
    var next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    next.setDate(next.getDate() + days);
    return next;
  }

  function chartDateLabels(end, count, stepDays) {
    var labels = [];
    var i;
    for (i = count - 1; i >= 0; i--) labels.push(formatChartDate(shiftDate(end, -i * stepDays)));
    return labels;
  }

  function chartMonthLabels(lastMonth, count) {
    var labels = [];
    var i;
    for (i = count - 1; i >= 0; i--) {
      labels.push(formatChartDate(new Date(lastMonth.getFullYear(), lastMonth.getMonth() - i, 1)));
    }
    return labels;
  }

  TIME_CONFIG.week.labels = chartDateLabels(parseIsoDate("2026-11-16"), 7, 1);
  TIME_CONFIG.month.labels = chartDateLabels(parseIsoDate("2026-11-16"), 4, 7);
  TIME_CONFIG.halfYear.labels = chartMonthLabels(new Date(2026, 9, 1), 6);
  TIME_CONFIG.year.labels = chartMonthLabels(new Date(2026, 9, 1), 12);

  function buildCustomTime() {
    var start = parseIsoDate(customStart);
    var end = parseIsoDate(customEnd);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return TIME_CONFIG.week;
    }
    if (end < start) {
      var swap = start;
      start = end;
      end = swap;
    }
    var days = Math.round((end.getTime() - start.getTime()) / 86400000) + 1;
    var points;
    if (days <= 14) points = days;
    else if (days <= 62) points = Math.max(2, Math.ceil(days / 7));
    else points = Math.max(2, Math.min(12, Math.ceil(days / 30)));
    var labels = [];
    var i;
    if (points <= 1) labels = [formatChartDate(start)];
    else {
      var span = end.getTime() - start.getTime();
      for (i = 0; i < points; i++) labels.push(formatChartDate(new Date(start.getTime() + Math.round((span * i) / (points - 1)))));
    }
    var label = customStart + " 至 " + customEnd;
    var factor = Math.max(1, Math.round((days / 7) * 10) / 10);
    return {
      label: label,
      trendMeta: label,
      alertMeta: label,
      compareLabel: "较上期",
      points: points,
      labels: labels,
      alertFactor: factor,
      workFactor: factor,
    };
  }

  function getTimeConfig() {
    if (currentTimeRange === "custom") return buildCustomTime();
    return TIME_CONFIG[currentTimeRange] || TIME_CONFIG.week;
  }

  function storeTypeMeta() {
    return STORE_TYPE_META[currentStoreType] || STORE_TYPE_META.direct;
  }

  function deviceTypeMeta() {
    return DEVICE_TYPE_META[currentDeviceType] || DEVICE_TYPE_META.all;
  }

  function applyDeviceType(data) {
    var meta = deviceTypeMeta();
    if (meta.factor === 1) return data;
    function cnt(v) {
      return Math.max(0, Math.round(v * meta.factor));
    }
    function vol(arr) {
      return arr.map(function (v) {
        return Math.max(1, cnt(v));
      });
    }
    function shift(arr, target, base) {
      var delta = target - base;
      return arr.map(function (v) {
        return Math.max(0, Math.min(99.9, Math.round((v + delta) * 10) / 10));
      });
    }
    var k = data.kpi;
    var c = data.charts;
    return {
      scopeLabel: data.scopeLabel,
      kpi: {
        ipcCount: k.ipcCount,
        ipcCountSub: k.ipcCountSub,
        ipcAccess: k.ipcAccess,
        ipcAccessDelta: k.ipcAccessDelta,
        ipcOnline: k.ipcOnline,
        ipcOnlineDelta: k.ipcOnlineDelta,
        deviceCount: Math.max(1, cnt(k.deviceCount)),
        deviceCountSub: meta.factor === 1 ? k.deviceCountSub : meta.label + "设备",
        deviceAccess: meta.access,
        deviceAccessDelta: k.deviceAccessDelta,
        deviceOnline: meta.online,
        deviceOnlineDelta: k.deviceOnlineDelta,
        pendingDeployStores: k.pendingDeployStores,
        pendingAcceptStores: k.pendingAcceptStores,
        deferredAcceptStores: k.deferredAcceptStores,
        rejectedAcceptStores: k.rejectedAcceptStores,
        acceptedStores: k.acceptedStores,
        openAlerts: cnt(k.openAlerts),
        handledAlerts: cnt(k.handledAlerts),
        deviceRepairs: cnt(k.deviceRepairs),
      },
      charts: {
        ipcCountTrend: c.ipcCountTrend,
        deviceCountTrend: vol(c.deviceCountTrend),
        pendingDeployTrend: c.pendingDeployTrend,
        pendingAcceptTrend: c.pendingAcceptTrend,
        deferredAcceptTrend: c.deferredAcceptTrend,
        rejectedAcceptTrend: c.rejectedAcceptTrend,
        acceptedTrend: c.acceptedTrend,
        ipcAccessTrend: c.ipcAccessTrend,
        ipcAcceptTrend: c.ipcAcceptTrend,
        deviceAccessTrend: shift(c.deviceAccessTrend, meta.access, 91.5),
        ipcOnlineTrend: c.ipcOnlineTrend,
        deviceOnlineTrend: shift(c.deviceOnlineTrend, meta.online, 88.3),
        alerts: vol(c.alerts),
        alertHandlingShare: vol(c.alertHandlingShare),
        northWork: vol(c.northWork),
        southWork: vol(c.southWork),
        workNew: vol(c.workNew),
        workDone: vol(c.workDone),
        repairDispatch: vol(c.repairDispatch),
        repairComplete: vol(c.repairComplete),
      },
    };
  }

  function allStores() {
    var list = [];
    Object.keys(STORES_BY_MARKET).forEach(function (market) {
      STORES_BY_MARKET[market].forEach(function (store) {
        list.push({
          id: store.id,
          code: store.code,
          name: store.name,
          scale: store.scale,
          storeType: store.storeType,
          market: market,
        });
      });
    });
    return list;
  }

  function storeLabel(store) {
    return store.name + "（" + store.code + "）";
  }

  function findStore(keyword) {
    var q = (keyword || "").trim().toLowerCase();
    if (!q) return { state: "empty" };
    var all = allStores();
    var exactLabel = all.filter(function (store) {
      return storeLabel(store).toLowerCase() === q;
    });
    if (exactLabel.length === 1) return { state: "one", store: exactLabel[0] };
    var exactCode = all.filter(function (store) {
      return String(store.code).toLowerCase() === q;
    });
    if (exactCode.length === 1) return { state: "one", store: exactCode[0] };
    var exactName = all.filter(function (store) {
      return store.name.toLowerCase() === q;
    });
    if (exactName.length === 1) return { state: "one", store: exactName[0] };
    var fuzzy = all.filter(function (store) {
      return store.name.toLowerCase().indexOf(q) >= 0 || String(store.code).toLowerCase().indexOf(q) >= 0;
    });
    if (fuzzy.length === 1) return { state: "one", store: fuzzy[0] };
    if (fuzzy.length > 1) return { state: "many" };
    return { state: "none" };
  }

  function applyStoreQuery(keyword) {
    var found = findStore(keyword);
    storeQueryState = found.state;
    if (found.state === "one") {
      var sameStore = currentStoreId === found.store.id && currentStoreMarket === found.store.market;
      currentStoreId = found.store.id;
      currentStoreMarket = found.store.market;
      if (!sameStore) {
        ["store", "cloud", "ipc"].forEach(function (key) { topoOpen[key] = true; });
        ["dtu", "water", "meter", "ac", "cold", "fridge", "waterDev", "meterDev", "acDev", "coldDev"].forEach(function (key) {
          topoOpen[key] = false;
        });
      }
      var storeInput = $("ops-store-query");
      if (storeInput) storeInput.value = storeLabel(found.store);
    } else {
      currentStoreId = "";
      currentStoreMarket = "";
    }
  }

  function applyStoreType(data) {
    if (currentStoreId) return data;
    var meta = storeTypeMeta();
    if (meta.factor === 1 && meta.rateDelta === 0) return data;
    function rate(v) {
      return Math.max(0, Math.min(99.9, Math.round((v + meta.rateDelta) * 10) / 10));
    }
    function cnt(v) {
      return Math.max(0, Math.round(v * meta.factor));
    }
    function vol(arr) {
      return arr.map(function (v) {
        return Math.max(1, cnt(v));
      });
    }
    var k = data.kpi;
    var c = data.charts;
    return {
      scopeLabel: data.scopeLabel,
      kpi: {
        ipcCount: Math.max(1, cnt(k.ipcCount)),
        ipcCountSub: k.ipcCountSub,
        ipcAccess: rate(k.ipcAccess),
        ipcAccessDelta: k.ipcAccessDelta,
        ipcOnline: rate(k.ipcOnline),
        ipcOnlineDelta: k.ipcOnlineDelta,
        deviceCount: Math.max(1, cnt(k.deviceCount)),
        deviceCountSub: k.deviceCountSub,
        deviceAccess: rate(k.deviceAccess),
        deviceAccessDelta: k.deviceAccessDelta,
        deviceOnline: rate(k.deviceOnline),
        deviceOnlineDelta: k.deviceOnlineDelta,
        pendingDeployStores: cnt(k.pendingDeployStores),
        pendingAcceptStores: cnt(k.pendingAcceptStores),
        deferredAcceptStores: cnt(k.deferredAcceptStores),
        rejectedAcceptStores: cnt(k.rejectedAcceptStores),
        acceptedStores: cnt(k.acceptedStores),
        openAlerts: cnt(k.openAlerts),
        handledAlerts: cnt(k.handledAlerts),
        deviceRepairs: cnt(k.deviceRepairs),
      },
      charts: {
        ipcCountTrend: vol(c.ipcCountTrend),
        deviceCountTrend: vol(c.deviceCountTrend),
        pendingDeployTrend: vol(c.pendingDeployTrend),
        pendingAcceptTrend: vol(c.pendingAcceptTrend),
        deferredAcceptTrend: vol(c.deferredAcceptTrend),
        rejectedAcceptTrend: vol(c.rejectedAcceptTrend),
        acceptedTrend: vol(c.acceptedTrend),
        ipcAccessTrend: c.ipcAccessTrend.map(rate),
        ipcAcceptTrend: c.ipcAcceptTrend.map(rate),
        deviceAccessTrend: c.deviceAccessTrend.map(rate),
        ipcOnlineTrend: c.ipcOnlineTrend.map(rate),
        deviceOnlineTrend: c.deviceOnlineTrend.map(rate),
        alerts: vol(c.alerts),
        alertHandlingShare: vol(c.alertHandlingShare),
        northWork: vol(c.northWork),
        southWork: vol(c.southWork),
        workNew: vol(c.workNew),
        workDone: vol(c.workDone),
        repairDispatch: vol(c.repairDispatch),
        repairComplete: vol(c.repairComplete),
      },
    };
  }

  function trendHtml(delta) {
    var cls = delta >= 0 ? "ops-trend-up" : "ops-trend-down";
    var sign = delta >= 0 ? "+" : "";
    var label = getTimeConfig().compareLabel;
    return label + ' <span class="' + cls + '">' + sign + delta.toFixed(1) + "%</span>";
  }

  function resizeSeries(series, count) {
    if (!series || !series.length) return [];
    if (count === 1) return [series[series.length - 1]];
    if (series.length === count) return series.slice();
    var result = [];
    for (var i = 0; i < count; i++) {
      var t = (count === 1 ? 0 : i / (count - 1)) * (series.length - 1);
      var lo = Math.floor(t);
      var hi = Math.min(series.length - 1, Math.ceil(t));
      var frac = t - lo;
      var val = series[lo] * (1 - frac) + series[hi] * frac;
      result.push(Math.round(val * 10) / 10);
    }
    return result;
  }

  function applyTimeRangeToCharts(charts) {
    var cfg = getTimeConfig();
    return {
      ipcCountTrend: resizeSeries(charts.ipcCountTrend, cfg.points).map(function (v) { return Math.max(0, Math.round(v)); }),
      deviceCountTrend: resizeSeries(charts.deviceCountTrend, cfg.points).map(function (v) { return Math.max(0, Math.round(v)); }),
      pendingDeployTrend: resizeSeries(charts.pendingDeployTrend, cfg.points).map(function (v) { return Math.max(0, Math.round(v)); }),
      pendingAcceptTrend: resizeSeries(charts.pendingAcceptTrend, cfg.points).map(function (v) { return Math.max(0, Math.round(v)); }),
      deferredAcceptTrend: resizeSeries(charts.deferredAcceptTrend, cfg.points).map(function (v) { return Math.max(0, Math.round(v)); }),
      rejectedAcceptTrend: resizeSeries(charts.rejectedAcceptTrend, cfg.points).map(function (v) { return Math.max(0, Math.round(v)); }),
      acceptedTrend: resizeSeries(charts.acceptedTrend, cfg.points).map(function (v) { return Math.max(0, Math.round(v)); }),
      ipcAccessTrend: resizeSeries(charts.ipcAccessTrend, cfg.points),
      ipcAcceptTrend: resizeSeries(charts.ipcAcceptTrend, cfg.points),
      deviceAccessTrend: resizeSeries(charts.deviceAccessTrend, cfg.points),
      ipcOnlineTrend: resizeSeries(charts.ipcOnlineTrend, cfg.points),
      deviceOnlineTrend: resizeSeries(charts.deviceOnlineTrend, cfg.points),
      alerts: charts.alerts.map(function (v) {
        return Math.max(1, Math.round(v * cfg.alertFactor));
      }),
      alertHandlingShare: charts.alertHandlingShare.map(function (v) {
        return Math.max(1, Math.round(v * cfg.alertFactor));
      }),
      northWork: resizeSeries(
        charts.northWork.map(function (v) {
          return Math.max(1, Math.round(v * cfg.workFactor));
        }),
        cfg.points
      ),
      southWork: resizeSeries(
        charts.southWork.map(function (v) {
          return Math.max(1, Math.round(v * cfg.workFactor));
        }),
        cfg.points
      ),
      workNew: resizeSeries(
        charts.workNew.map(function (v) {
          return Math.max(1, Math.round(v * cfg.workFactor));
        }),
        cfg.points
      ),
      workDone: resizeSeries(
        charts.workDone.map(function (v) {
          return Math.max(1, Math.round(v * cfg.workFactor));
        }),
        cfg.points
      ),
      repairDispatch: resizeSeries(
        charts.repairDispatch.map(function (v) {
          return Math.max(1, Math.round(v * cfg.workFactor));
        }),
        cfg.points
      ),
      repairComplete: resizeSeries(
        charts.repairComplete.map(function (v) {
          return Math.max(1, Math.round(v * cfg.workFactor));
        }),
        cfg.points
      ),
    };
  }

  function jitter(arr, amount) {
    return arr.map(function (v, i) {
      var offset = ((i % 3) - 1) * amount;
      return Math.round((v + offset) * 10) / 10;
    });
  }

  function scaleSeries(arr, delta) {
    return arr.map(function (v) {
      return Math.round((v + delta) * 10) / 10;
    });
  }

  function scaleAlerts(arr, factor) {
    return arr.map(function (v) {
      return Math.max(1, Math.round(v * factor));
    });
  }

  function scaleWork(arr, factor) {
    return arr.map(function (v) {
      return Math.max(1, Math.round(v * factor));
    });
  }

  function buildMarketData(scope) {
    var meta = MARKET_META[scope];
    var seed = scope.charCodeAt(0) % 5;
    var k = NATIONAL.kpi;
    return {
      scopeLabel: meta.label,
      kpi: {
        ipcCount: meta.ipcBase + seed * 3,
        ipcCountSub: meta.label + "工控机",
        ipcAccess: k.ipcAccess - 0.4 + seed * 0.1,
        ipcAccessDelta: 0.2,
        ipcOnline: k.ipcOnline - 0.6 + seed * 0.08,
        ipcOnlineDelta: -0.2,
        deviceCount: meta.deviceBase + seed * 120,
        deviceCountSub: meta.label + "设备",
        deviceAccess: k.deviceAccess - 0.8 + seed * 0.1,
        deviceAccessDelta: 0.15,
        deviceOnline: k.deviceOnline - 1.2 + seed * 0.12,
        deviceOnlineDelta: 0.05,
        pendingDeployStores: Math.max(1, Math.round(k.pendingDeployStores * meta.factor)),
        pendingAcceptStores: Math.max(1, Math.round(k.pendingAcceptStores * meta.factor)),
        deferredAcceptStores: Math.max(1, Math.round(k.deferredAcceptStores * meta.factor)),
        rejectedAcceptStores: Math.max(1, Math.round(k.rejectedAcceptStores * meta.factor)),
        acceptedStores: Math.max(1, Math.round(k.acceptedStores * meta.factor)),
        openAlerts: Math.max(1, Math.round(k.openAlerts * meta.factor)),
        handledAlerts: Math.max(1, Math.round(k.handledAlerts * meta.factor)),
        deviceRepairs: Math.max(1, Math.round(k.deviceRepairs * meta.factor)),
      },
      charts: {
        ipcCountTrend: scaleWork(NATIONAL.charts.ipcCountTrend, meta.ipcBase / NATIONAL.kpi.ipcCount),
        deviceCountTrend: scaleWork(NATIONAL.charts.deviceCountTrend, meta.deviceBase / NATIONAL.kpi.deviceCount),
        pendingDeployTrend: scaleWork(NATIONAL.charts.pendingDeployTrend, meta.factor),
        pendingAcceptTrend: scaleWork(NATIONAL.charts.pendingAcceptTrend, meta.factor),
        deferredAcceptTrend: scaleWork(NATIONAL.charts.deferredAcceptTrend, meta.factor),
        rejectedAcceptTrend: scaleWork(NATIONAL.charts.rejectedAcceptTrend, meta.factor),
        acceptedTrend: scaleWork(NATIONAL.charts.acceptedTrend, meta.factor),
        ipcAccessTrend: scaleSeries(NATIONAL.charts.ipcAccessTrend, -0.5 + seed * 0.05),
        ipcAcceptTrend: scaleSeries(NATIONAL.charts.ipcAcceptTrend, -0.8 + seed * 0.06),
        deviceAccessTrend: scaleSeries(NATIONAL.charts.deviceAccessTrend, -0.9 + seed * 0.05),
        ipcOnlineTrend: jitter(scaleSeries(NATIONAL.charts.ipcOnlineTrend, -0.7), 0.15),
        deviceOnlineTrend: jitter(scaleSeries(NATIONAL.charts.deviceOnlineTrend, -1.1), 0.2),
        alerts: scaleAlerts(NATIONAL.charts.alerts, meta.factor),
        alertHandlingShare: scaleAlerts(NATIONAL.charts.alertHandlingShare, meta.factor),
        northWork: scaleWork(NATIONAL.charts.northWork, meta.factor + 0.1),
        southWork: scaleWork(NATIONAL.charts.southWork, meta.factor + 0.14),
        workNew: scaleWork(NATIONAL.charts.workNew, meta.factor + 0.15),
        workDone: scaleWork(NATIONAL.charts.workDone, meta.factor + 0.12),
        repairDispatch: scaleWork(NATIONAL.charts.repairDispatch, meta.factor + 0.12),
        repairComplete: scaleWork(NATIONAL.charts.repairComplete, meta.factor + 0.1),
      },
    };
  }

  function buildStoreData(scope, storeId) {
    var market = buildMarketData(scope);
    var stores = STORES_BY_MARKET[scope] || [];
    var store = stores.filter(function (s) {
      return s.id === storeId;
    })[0];
    if (!store) return market;
    var k = market.kpi;
    return {
      scopeLabel: store.name,
      kpi: {
        ipcCount: Math.max(1, Math.round(k.ipcCount * store.scale)),
        ipcCountSub: store.name + " · 工控机",
        ipcAccess: Math.min(99.9, k.ipcAccess + 0.2),
        ipcAccessDelta: 0.1,
        ipcOnline: Math.min(99.9, k.ipcOnline - 0.3),
        ipcOnlineDelta: -0.1,
        deviceCount: Math.max(1, Math.round(k.deviceCount * store.scale)),
        deviceCountSub: store.name + " · 设备",
        deviceAccess: Math.min(99.9, k.deviceAccess + 0.1),
        deviceAccessDelta: 0.08,
        deviceOnline: Math.min(99.9, k.deviceOnline - 0.2),
        deviceOnlineDelta: 0.05,
        pendingDeployStores: 0,
        pendingAcceptStores: 0,
        deferredAcceptStores: 0,
        rejectedAcceptStores: 0,
        acceptedStores: 1,
        openAlerts: 1,
        handledAlerts: Math.max(1, Math.round(6 * store.scale)),
        deviceRepairs: 1,
      },
      charts: {
        ipcCountTrend: scaleWork(market.charts.ipcCountTrend, store.scale),
        deviceCountTrend: scaleWork(market.charts.deviceCountTrend, store.scale),
        pendingDeployTrend: [0, 0, 0, 0, 0, 0, 0],
        pendingAcceptTrend: [0, 0, 0, 0, 0, 0, 0],
        deferredAcceptTrend: [0, 0, 0, 0, 0, 0, 0],
        rejectedAcceptTrend: [0, 0, 0, 0, 0, 0, 0],
        acceptedTrend: [1, 1, 1, 1, 1, 1, 1],
        ipcAccessTrend: jitter(scaleSeries(market.charts.ipcAccessTrend, 0.1), 0.25),
        ipcAcceptTrend: jitter(scaleSeries(market.charts.ipcAcceptTrend, 0.2), 0.3),
        deviceAccessTrend: jitter(scaleSeries(market.charts.deviceAccessTrend, 0.08), 0.3),
        ipcOnlineTrend: jitter(scaleSeries(market.charts.ipcOnlineTrend, -0.15), 0.35),
        deviceOnlineTrend: jitter(scaleSeries(market.charts.deviceOnlineTrend, -0.2), 0.4),
        alerts: scaleAlerts(market.charts.alerts, store.scale * 0.85),
        alertHandlingShare: scaleAlerts(market.charts.alertHandlingShare, store.scale * 0.85),
        northWork: scaleWork(market.charts.northWork, store.scale * 0.88),
        southWork: scaleWork(market.charts.southWork, store.scale * 0.9),
        workNew: scaleWork(market.charts.workNew, store.scale * 0.9),
        workDone: scaleWork(market.charts.workDone, store.scale * 0.88),
        repairDispatch: scaleWork(market.charts.repairDispatch, store.scale * 0.88),
        repairComplete: scaleWork(market.charts.repairComplete, store.scale * 0.85),
      },
    };
  }

  function resolveData() {
    if (currentStoreId && currentStoreMarket) return buildStoreData(currentStoreMarket, currentStoreId);
    if (currentScope === "national") return NATIONAL;
    return buildMarketData(currentScope);
  }

  function ipcDeployedCount(total, accessRate) {
    var safeTotal = Math.max(0, Math.round(Number(total) || 0));
    return Math.max(0, Math.min(safeTotal, Math.round(safeTotal * (Number(accessRate) || 0) / 100)));
  }

  function deployedTotalText(total, accessRate) {
    var safeTotal = Math.max(0, Math.round(Number(total) || 0));
    var deployed = ipcDeployedCount(total, accessRate);
    return formatNum(deployed) + "/" + formatNum(safeTotal);
  }

  function ipcOnlineCount(total, accessRate, onlineRate) {
    var deployed = ipcDeployedCount(total, accessRate);
    return Math.max(0, Math.min(deployed, Math.round(deployed * (Number(onlineRate) || 0) / 100)));
  }

  function deviceAcceptMeta() {
    var rows = HEALTH_ROWS.filter(function (row) {
      return currentDeviceType === "all" || row.key === currentDeviceType;
    });
    var should = 0;
    var accepted = 0;
    var acceptedOnline = 0;
    var unaccepted = 0;
    var unacceptedOnline = 0;
    rows.forEach(function (row) {
      var acceptedCount = row.should * row.acceptedRate / 100;
      var unacceptedCount = row.should - acceptedCount;
      should += row.should;
      accepted += acceptedCount;
      unaccepted += unacceptedCount;
      acceptedOnline += acceptedCount * row.acceptedOnlineRate / 100;
      unacceptedOnline += unacceptedCount * row.unacceptedOnlineRate / 100;
    });
    return {
      acceptedRate: should ? accepted / should * 100 : 0,
      acceptedOnlineRate: accepted ? acceptedOnline / accepted * 100 : 0,
      unacceptedOnlineRate: unaccepted ? unacceptedOnline / unaccepted * 100 : 0,
    };
  }

  function setKpiText(id, text) {
    var el = $(id);
    if (el) el.textContent = text;
  }

  function setKpiShareBar(onId, offId, left, right) {
    var onEl = $(onId);
    var offEl = $(offId);
    if (!onEl || !offEl) return;
    var a = Math.max(0, Number(left) || 0);
    var b = Math.max(0, Number(right) || 0);
    var total = a + b;
    var onPct = total > 0 ? (a / total) * 100 : 50;
    var offPct = total > 0 ? (b / total) * 100 : 50;
    onEl.style.width = onPct + "%";
    offEl.style.width = offPct + "%";
  }

  function setKpiPct(id, value) {
    var el = $(id);
    if (el) el.innerHTML = formatPct(value) + '<span class="ops-kpi-unit">%</span>';
  }

  function syncDeviceTypeTabs() {
    var root = $("ops-device-type-tabs");
    if (!root) return;
    root.querySelectorAll(".ops-scope-tab[data-device-type]").forEach(function (tab) {
      var active = tab.getAttribute("data-device-type") === currentDeviceType;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  function onDeviceTypeChange(type) {
    var next = type || "all";
    if (next === currentDeviceType) return;
    currentDeviceType = next;
    refreshDashboard();
  }

  function updateKpi(data) {
    var ipcTotal = Math.max(0, Math.round(Number(data.kpi.ipcCount) || 0));
    var ipcDeployed = ipcDeployedCount(data.kpi.ipcCount, data.kpi.ipcAccess);
    setKpiText("ops-kpi-ipc-total", formatNum(ipcTotal));
    setKpiText("ops-kpi-ipc-deployed", formatNum(ipcDeployed));
    setKpiText("ops-kpi-ipc-total-sub", data.kpi.ipcCountSub || "");
    $("ops-kpi-ipc-access").innerHTML = formatPct(data.kpi.ipcAccess) + '<span class="ops-kpi-unit">%</span>';
    setKpiText(
      "ops-kpi-ipc-online-count",
      formatNum(ipcOnlineCount(data.kpi.ipcCount, data.kpi.ipcAccess, data.kpi.ipcOnline))
    );
    $("ops-kpi-ipc-online").innerHTML = formatPct(data.kpi.ipcOnline) + '<span class="ops-kpi-unit">%</span>';
    var deviceTotal = Math.max(0, Math.round(Number(data.kpi.deviceCount) || 0));
    var deviceAccessed = Math.max(0, Math.min(deviceTotal, Math.round(deviceTotal * (Number(data.kpi.deviceAccess) || 0) / 100)));
    var acceptMeta = deviceAcceptMeta();
    var deviceAccepted = Math.max(0, Math.min(deviceTotal, Math.round(deviceTotal * acceptMeta.acceptedRate / 100)));
    setKpiText("ops-kpi-device-total", formatNum(deviceTotal));
    setKpiText("ops-kpi-device-accessed", formatNum(deviceAccessed));
    setKpiText("ops-kpi-device-unaccessed", formatNum(Math.max(0, deviceTotal - deviceAccessed)));
    setKpiText("ops-kpi-device-accepted", formatNum(deviceAccepted));
    setKpiText("ops-kpi-device-unaccepted", formatNum(Math.max(0, deviceTotal - deviceAccepted)));
    setKpiShareBar("ops-kpi-access-bar-on", "ops-kpi-access-bar-off", deviceAccessed, Math.max(0, deviceTotal - deviceAccessed));
    setKpiShareBar("ops-kpi-accept-bar-on", "ops-kpi-accept-bar-off", deviceAccepted, Math.max(0, deviceTotal - deviceAccepted));
    var storeTaskTotal =
      Math.max(0, Math.round(Number(data.kpi.pendingDeployStores) || 0)) +
      Math.max(0, Math.round(Number(data.kpi.pendingAcceptStores) || 0)) +
      Math.max(0, Math.round(Number(data.kpi.acceptedStores) || 0)) +
      Math.max(0, Math.round(Number(data.kpi.deferredAcceptStores) || 0)) +
      Math.max(0, Math.round(Number(data.kpi.rejectedAcceptStores) || 0));
    setKpiText("ops-kpi-store-deploy-total", formatNum(storeTaskTotal));
    $("ops-kpi-store-pending").textContent = formatNum(data.kpi.pendingDeployStores);
    $("ops-kpi-store-accepting").textContent = formatNum(data.kpi.pendingAcceptStores);
    $("ops-kpi-store-deferred").textContent = formatNum(data.kpi.deferredAcceptStores);
    $("ops-kpi-store-rejected").textContent = formatNum(data.kpi.rejectedAcceptStores);
    $("ops-kpi-store-accepted").textContent = formatNum(data.kpi.acceptedStores);
  }

  function updateChartMetaTexts() {
    var cfg = getTimeConfig();
    var metaPane = document.querySelector('.content-pane[data-page-id="ops-overview-plan"]');
    if (!metaPane) return;
    metaPane.querySelectorAll(".ops-chart-meta-trend").forEach(function (el) {
      el.textContent = cfg.trendMeta;
    });
    metaPane.querySelectorAll(".ops-chart-meta-alert").forEach(function (el) {
      el.textContent = cfg.alertMeta;
    });
  }

  function baseOptions(yLabel) {
    return {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: {
          position: "top",
          align: "end",
          labels: { boxWidth: 10, boxHeight: 10, font: { size: 12 } },
        },
        tooltip: {
          backgroundColor: "rgba(0,0,0,0.78)",
          padding: 10,
          titleFont: { size: 12 },
          bodyFont: { size: 12 },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { size: 11 }, color: "#999", maxRotation: 40, autoSkip: true },
        },
        y: {
          beginAtZero: false,
          grid: { color: "#f0f0f0" },
          ticks: { font: { size: 11 }, color: "#999" },
          title: yLabel
            ? { display: true, text: yLabel, font: { size: 11 }, color: "#bbb" }
            : undefined,
        },
      },
    };
  }

  function destroyChart(id) {
    if (chartInstances[id]) {
      chartInstances[id].destroy();
      delete chartInstances[id];
    }
  }

  function integerCountStep(max) {
    var top = Math.max(1, Math.ceil(Number(max) || 1));
    if (top <= 6) return 1;
    var rough = top / 5;
    var pow = Math.pow(10, Math.floor(Math.log10(rough)));
    var n = rough / pow;
    var nice = n >= 7.5 ? 10 : n >= 3.5 ? 5 : n >= 1.5 ? 2 : 1;
    return Math.max(1, Math.round(nice * pow));
  }

  function createLineChart(id, datasets, yMin, yMax, yLabel, xLabels, integerY) {
    var canvas = $(id);
    if (!canvas || typeof Chart === "undefined") return;
    destroyChart(id);
    var opts = baseOptions(yLabel);
    if (yMin != null) opts.scales.y.min = yMin;
    if (yMax != null) opts.scales.y.max = yMax;
    if (integerY) {
      var step = integerCountStep(yMax);
      opts.scales.y.min = 0;
      opts.scales.y.max = Math.max(step, Math.ceil((Number(yMax) || step) / step) * step);
      opts.scales.y.ticks.stepSize = step;
      opts.scales.y.ticks.precision = 0;
      opts.scales.y.ticks.callback = function (value) {
        return String(Math.round(value));
      };
    }
    chartInstances[id] = new Chart(canvas, {
      type: "line",
      data: { labels: xLabels || getTimeConfig().labels, datasets: datasets },
      options: opts,
    });
  }

  var ALERT_HANDLING_LABELS = ["设备自检", "800客服", "TSI", "IOTS服务商"];

  function createAlertHandlingPie(id, values) {
    var canvas = $(id);
    if (!canvas || typeof Chart === "undefined") return;
    destroyChart(id);
    var colors = [PALETTE.blue.line, PALETTE.orange.line, PALETTE.teal.line, PALETTE.coral.line];
    chartInstances[id] = new Chart(canvas, {
      type: "pie",
      data: {
        labels: ALERT_HANDLING_LABELS,
        datasets: [
          {
            data: values,
            backgroundColor: colors,
            borderColor: "#fff",
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "right",
            align: "center",
            labels: { boxWidth: 10, boxHeight: 10, padding: 12, font: { size: 12 } },
          },
          tooltip: {
            backgroundColor: "rgba(0,0,0,0.78)",
            padding: 10,
            callbacks: {
              label: function (ctx) {
                var data = ctx.dataset.data;
                var total = data.reduce(function (sum, n) {
                  return sum + n;
                }, 0);
                var pct = total ? ((ctx.raw / total) * 100).toFixed(1) : "0";
                return ctx.label + ": " + formatNum(ctx.raw) + " (" + pct + "%)";
              },
            },
          },
        },
      },
    });
  }

  function createBarChart(id, values) {
    var canvas = $(id);
    if (!canvas || typeof Chart === "undefined") return;
    destroyChart(id);
    var opts = baseOptions("数量");
    opts.scales.y.beginAtZero = true;
    chartInstances[id] = new Chart(canvas, {
      type: "bar",
      data: {
        labels: ["温度异常", "电量不足", "无数据"],
        datasets: [
          {
            label: "告警数量",
            data: values,
            backgroundColor: [PALETTE.coral.line, PALETTE.orange.line, PALETTE.teal.line],
            borderRadius: 4,
            barThickness: 48,
          },
        ],
      },
      options: opts,
    });
  }

  function countBounds(series) {
    var min = Math.min.apply(null, series);
    var max = Math.max.apply(null, series);
    var pad = Math.max(1, Math.round((max - min) * 0.8) || Math.round(max * 0.01) || 1);
    return [Math.max(0, min - pad), max + pad];
  }

  function clampPct(value) {
    var n = Number(value);
    if (!isFinite(n)) return 0;
    return Math.max(0, Math.min(100, n));
  }

  function roundPct(value) {
    return Math.round(value * 10) / 10;
  }

  function buildStatusShare(accessSeries, onlineSeries) {
    var online = [];
    var offline = [];
    var unaccess = [];
    for (var i = 0; i < accessSeries.length; i++) {
      var access = clampPct(accessSeries[i]);
      var onlineRate = clampPct(onlineSeries[i]);
      var onlineShare = roundPct((access * onlineRate) / 100);
      var offlineShare = roundPct(Math.max(0, access - onlineShare));
      var unaccessShare = Math.max(0, 100 - access);
      online.push(roundPct(onlineShare));
      offline.push(roundPct(offlineShare));
      unaccess.push(roundPct(unaccessShare));
    }
    return { online: online, offline: offline, unaccess: unaccess };
  }

  function stackedAreaOptions(countSeries, countLabel, yMax, ySuffix) {
    var opts = baseOptions(ySuffix || "%");
    opts.scales.x.stacked = true;
    opts.scales.y.stacked = true;
    opts.scales.y.beginAtZero = true;
    opts.scales.y.min = 0;
    opts.scales.y.max = yMax;
    opts.scales.y.ticks.callback = function (value) {
      return value + (ySuffix || "%");
    };
    opts.plugins.legend.position = "bottom";
    opts.plugins.legend.align = "center";
    opts.plugins.legend.labels.usePointStyle = true;
    opts.plugins.legend.labels.pointStyle = "circle";
    opts.plugins.legend.labels.boxWidth = 8;
    opts.plugins.legend.labels.boxHeight = 8;
    opts.plugins.tooltip.callbacks = {
      label: function (ctx) {
        var pct = Number(ctx.raw) || 0;
        var total = Number(countSeries[ctx.dataIndex]) || 0;
        var count = Math.round((total * pct) / 100);
        return ctx.dataset.label + "：" + pct.toFixed(1) + "%（" + formatNum(count) + "台）";
      },
      footer: function (items) {
        if (!items.length) return "";
        var total = Number(countSeries[items[0].dataIndex]) || 0;
        return countLabel + " " + formatNum(total) + "台";
      },
    };
    return opts;
  }

  function areaSet(label, data, color, fill, fillTarget) {
    return {
      label: label,
      data: data,
      borderColor: color,
      backgroundColor: fill,
      fill: fillTarget == null ? "origin" : fillTarget,
      tension: 0,
      pointRadius: 4,
      pointHoverRadius: 5,
      pointBackgroundColor: "#fff",
      pointBorderColor: color,
      pointBorderWidth: 2,
      borderWidth: 2,
      stack: "status",
    };
  }

  function stackedCountOptions(yMax) {
    var opts = baseOptions("台");
    opts.scales.x.stacked = true;
    opts.scales.y.stacked = true;
    opts.scales.y.beginAtZero = true;
    opts.scales.y.min = 0;
    opts.scales.y.max = yMax;
    var step = integerCountStep(yMax);
    opts.scales.y.ticks.stepSize = step;
    opts.scales.y.ticks.precision = 0;
    opts.scales.y.ticks.callback = function (value) {
      return String(Math.round(value));
    };
    opts.plugins.legend.position = "bottom";
    opts.plugins.legend.align = "center";
    opts.plugins.legend.labels.usePointStyle = true;
    opts.plugins.legend.labels.pointStyle = "circle";
    opts.plugins.legend.labels.boxWidth = 8;
    opts.plugins.legend.labels.boxHeight = 8;
    opts.plugins.legend.labels.filter = function (item) {
      return !!item.text;
    };
    opts.plugins.tooltip.filter = function (item) {
      return !!(item.dataset && item.dataset.label);
    };
    opts.plugins.tooltip.callbacks = {
      label: function (ctx) {
        var count = Number(ctx.raw) || 0;
        var datasets = ctx.chart.data.datasets || [];
        var total = 0;
        for (var i = 0; i < datasets.length; i++) {
          if (!datasets[i].label) continue;
          total += Number(datasets[i].data[ctx.dataIndex]) || 0;
        }
        var pct = total ? (count / total) * 100 : 0;
        return ctx.dataset.label + "：" + formatNum(count) + "台（" + pct.toFixed(1) + "%）";
      },
      footer: function (items) {
        if (!items.length) return "";
        var total = items.reduce(function (sum, item) {
          return sum + (Number(item.raw) || 0);
        }, 0);
        return "合计 " + formatNum(total) + "台";
      },
    };
    return opts;
  }

  function createIpcCheckStackChart(id, repairSeries, failSeries, xLabels) {
    var canvas = $(id);
    if (!canvas || typeof Chart === "undefined") return;
    destroyChart(id);
    var stackedMax = 0;
    for (var i = 0; i < repairSeries.length; i++) {
      stackedMax = Math.max(
        stackedMax,
        (Number(repairSeries[i]) || 0) + (Number(failSeries[i]) || 0)
      );
    }
    var step = integerCountStep(Math.max(1, Math.ceil(stackedMax * 1.08)));
    var yMax = Math.max(step, Math.ceil((stackedMax * 1.08) / step) * step);
    chartInstances[id] = new Chart(canvas, {
      type: "line",
      data: {
        labels: xLabels,
        datasets: [
          areaSet("修复成功", repairSeries, PALETTE.teal.line, gradientFill(PALETTE.teal), "origin"),
          areaSet("修复失败", failSeries, PALETTE.coral.line, gradientFill(PALETTE.coral), "-1"),
        ],
      },
      options: stackedCountOptions(yMax),
    });
  }

  function shareToCountSeries(countSeries, shareSeries) {
    return shareSeries.map(function (share, index) {
      var total = Number(countSeries[index]) || 0;
      return Math.max(0, Math.round((total * (Number(share) || 0)) / 100));
    });
  }

  function createDeviceCountTrendChart(id, label, series, totalSeries, color, fill, countLabel, xLabels) {
    var canvas = $(id);
    if (!canvas || typeof Chart === "undefined") return;
    destroyChart(id);
    var maxValue = 0;
    for (var i = 0; i < series.length; i++) {
      maxValue = Math.max(maxValue, Number(series[i]) || 0);
    }
    var step = integerCountStep(Math.max(1, Math.ceil(maxValue * 1.08)));
    var yMax = Math.max(step, Math.ceil((maxValue * 1.08) / step) * step);
    var opts = deviceCountStackOptions(totalSeries, yMax, countLabel);
    opts.scales.x.stacked = false;
    opts.scales.y.stacked = false;
    var dataset = areaSet(label, series, color, fill, "origin");
    delete dataset.stack;
    chartInstances[id] = new Chart(canvas, {
      type: "line",
      data: {
        labels: xLabels,
        datasets: [dataset],
      },
      options: opts,
    });
  }

  function splitCountByRate(totalSeries, rateSeries) {
    var yes = [];
    var no = [];
    for (var i = 0; i < totalSeries.length; i++) {
      var total = Math.max(0, Math.round(Number(totalSeries[i]) || 0));
      var matched = Math.max(0, Math.min(total, Math.round((total * clampPct(rateSeries[i])) / 100)));
      yes.push(matched);
      no.push(total - matched);
    }
    return { yes: yes, no: no };
  }

  function pctSeriesBounds(series) {
    if (!series.length) return [0, 100];
    var min = Math.min.apply(null, series.map(clampPct));
    var max = Math.max.apply(null, series.map(clampPct));
    var span = Math.max(max - min, 2);
    var pad = Math.max(0.6, span * 0.35);
    return [
      Math.max(0, roundPct(min - pad)),
      Math.min(100, roundPct(max + pad)),
    ];
  }

  function accessPctSeries(accessSeries) {
    return accessSeries.map(function (value) {
      return roundPct(clampPct(value));
    });
  }

  function createRateTrendChart(id, label, pctSeries, countSeries, totalSeries, tone, xLabels, totalLabel) {
    var footerLabel = totalLabel || "工控机总数";
    var canvas = $(id);
    if (!canvas || typeof Chart === "undefined") return;
    destroyChart(id);
    var bounds = pctSeriesBounds(pctSeries);
    var opts = baseOptions("%");
    opts.scales.y.beginAtZero = false;
    opts.scales.y.min = bounds[0];
    opts.scales.y.max = bounds[1];
    opts.scales.y.ticks.callback = function (value) {
      return value + "%";
    };
    opts.plugins.legend.position = "bottom";
    opts.plugins.legend.align = "center";
    opts.plugins.legend.labels.usePointStyle = true;
    opts.plugins.legend.labels.pointStyle = "circle";
    opts.plugins.legend.labels.boxWidth = 8;
    opts.plugins.legend.labels.boxHeight = 8;
    opts.plugins.tooltip.callbacks = {
      label: function (ctx) {
        var pct = Number(ctx.raw) || 0;
        var count = Number(countSeries[ctx.dataIndex]) || 0;
        return label + "：" + pct.toFixed(1) + "%（" + formatNum(count) + "台）";
      },
      footer: function (items) {
        if (!items.length) return "";
        return footerLabel + " " + formatNum(Number(totalSeries[items[0].dataIndex]) || 0) + "台";
      },
    };
    var dataset = areaSet(label, pctSeries, tone.line, gradientFill(tone), "origin");
    delete dataset.stack;
    chartInstances[id] = new Chart(canvas, {
      type: "line",
      data: {
        labels: xLabels,
        datasets: [dataset],
      },
      options: opts,
    });
  }

  function createDualCountStackChart(id, firstLabel, firstSeries, firstTone, secondLabel, secondSeries, secondTone, totalSeries, totalLabel, xLabels) {
    var canvas = $(id);
    if (!canvas || typeof Chart === "undefined") return;
    destroyChart(id);
    var stackedMax = 0;
    for (var i = 0; i < firstSeries.length; i++) {
      stackedMax = Math.max(stackedMax, (Number(firstSeries[i]) || 0) + (Number(secondSeries[i]) || 0));
    }
    var step = integerCountStep(Math.max(1, Math.ceil(stackedMax * 1.08)));
    var yMax = Math.max(step, Math.ceil((stackedMax * 1.08) / step) * step);
    chartInstances[id] = new Chart(canvas, {
      type: "line",
      data: {
        labels: xLabels,
        datasets: [
          areaSet(firstLabel, firstSeries, firstTone.line, gradientFill(firstTone), "origin"),
          areaSet(secondLabel, secondSeries, secondTone.line, gradientFill(secondTone), "-1"),
        ],
      },
      options: deviceCountStackOptions(totalSeries, yMax, totalLabel),
    });
  }

  function renderDeviceDeployReviewCharts(charts, xLabels) {
    var deploy = splitCountByRate(charts.deviceCountTrend, charts.deviceAccessTrend);
    var deployedPct = accessPctSeries(charts.deviceAccessTrend);
    var undeployedPct = deployedPct.map(function (value) {
      return roundPct(100 - value);
    });
    createRateTrendChart(
      "ops-chart-device-deploy-on",
      "已部署占比",
      deployedPct,
      deploy.yes,
      charts.deviceCountTrend,
      PALETTE.blue,
      xLabels,
      "设备总数"
    );
    createRateTrendChart(
      "ops-chart-device-deploy-off",
      "未部署占比",
      undeployedPct,
      deploy.no,
      charts.deviceCountTrend,
      PALETTE.coral,
      xLabels,
      "设备总数"
    );
  }

  function renderIpcReviewCharts(charts, xLabels) {
    var deploy = splitCountByRate(charts.ipcCountTrend, charts.ipcAccessTrend);
    var online = [];
    for (var i = 0; i < deploy.yes.length; i++) {
      var deployed = deploy.yes[i];
      var onlineCount = Math.max(0, Math.min(deployed, Math.round((deployed * clampPct(charts.ipcOnlineTrend[i])) / 100)));
      online.push(onlineCount);
    }
    var deployedPct = accessPctSeries(charts.ipcAccessTrend);
    var undeployedPct = deployedPct.map(function (value) {
      return roundPct(100 - value);
    });
    createRateTrendChart(
      "ops-chart-ipc-deploy-on",
      "已部署占比",
      deployedPct,
      deploy.yes,
      charts.ipcCountTrend,
      PALETTE.blue,
      xLabels
    );
    createRateTrendChart(
      "ops-chart-ipc-deploy-off",
      "未部署占比",
      undeployedPct,
      deploy.no,
      charts.ipcCountTrend,
      PALETTE.coral,
      xLabels
    );
    createRateTrendChart(
      "ops-chart-ipc-health-online",
      "在线占比",
      accessPctSeries(charts.ipcOnlineTrend),
      online,
      deploy.yes,
      PALETTE.teal,
      xLabels,
      "已部署工控机"
    );
  }

  function renderIpcHealthCheckChart(xLabels) {
    createIpcCheckStackChart(
      "ops-chart-ipc-health-check",
      scaleExtraCount(EXTRA_SERIES.ipcCheckRepair),
      scaleExtraCount(EXTRA_SERIES.ipcRepairFail),
      xLabels
    );
  }

  function runPlanChartTask(name, task) {
    try {
      task();
    } catch (err) {
      if (typeof console !== "undefined" && console.error) {
        console.error("Plan chart task failed: " + name, err);
      }
    }
  }

  function showPlanChartLoadIssue(show) {
    var pane = document.querySelector('.content-pane[data-page-id="ops-overview-plan"]');
    if (!pane) return;
    var host = pane.querySelector(".ops-plan-modules");
    if (!host) return;
    var el = pane.querySelector(".ops-plan-chart-load-issue");
    if (!show) {
      if (el) el.remove();
      return;
    }
    if (!el) {
      el = document.createElement("div");
      el.className = "ops-plan-chart-load-issue";
      el.setAttribute("role", "alert");
      el.textContent = "图表库未加载成功，请强制刷新页面（Ctrl+F5）。若仍无图，请检查网络是否能访问 GitHub Pages。";
      host.parentNode.insertBefore(el, host);
    }
  }

  function renderCharts(charts) {
    var xLabels = getTimeConfig().labels;
    runPlanChartTask("ipc-review", function () {
      renderIpcReviewCharts(charts, xLabels);
    });
    runPlanChartTask("device-deploy-review", function () {
      renderDeviceDeployReviewCharts(charts, xLabels);
    });
    runPlanChartTask("device-offline", function () {
      renderDeviceOfflineTrendCharts();
    });
    var storeMax = Math.max.apply(null, charts.pendingAcceptTrend.concat(charts.pendingDeployTrend));
    runPlanChartTask("store-deploy-trend", function () {
      createLineChart(
        "chart-store-deploy-trend",
        [
          { label: "待部署任务", data: charts.pendingDeployTrend, borderColor: PALETTE.orange.line, backgroundColor: "rgba(255, 179, 71, 0.14)", fill: false, tension: 0.35, pointRadius: 3, borderWidth: 2 },
          { label: "待验收任务", data: charts.pendingAcceptTrend, borderColor: PALETTE.blue.line, backgroundColor: "rgba(255, 199, 44, 0.16)", fill: false, tension: 0.35, pointRadius: 3, borderWidth: 2 },
        ],
        0,
        Math.max(1, Math.ceil(storeMax * 1.08)),
        "个",
        xLabels,
        true
      );
    });
    var exceptionSeries = charts.deferredAcceptTrend.concat(charts.rejectedAcceptTrend);
    var exceptionMax = Math.max.apply(null, exceptionSeries);
    runPlanChartTask("store-exception-trend", function () {
      createLineChart(
        "chart-deferred-accept-trend",
        [
          { label: "暂缓验收任务", data: charts.deferredAcceptTrend, borderColor: PALETTE.purple.line, backgroundColor: "rgba(240, 138, 122, 0.14)", fill: false, tension: 0.35, pointRadius: 3, borderWidth: 2 },
          { label: "验收不通过任务", data: charts.rejectedAcceptTrend, borderColor: PALETTE.coral.line, backgroundColor: "rgba(232, 90, 74, 0.14)", fill: false, tension: 0.35, pointRadius: 3, borderWidth: 2 },
        ],
        0,
        Math.max(1, Math.ceil(exceptionMax * 1.08)),
        "个",
        xLabels
      );
    });
  }

  function formatEngineeringNum(n) {
    if (typeof n === "string") return n;
    return formatNum(n);
  }

  function formatPctCell(n) {
    return n.toFixed(2) + "%";
  }

  function scaleEngineeringRow(row, factor) {
    if (factor >= 0.999) return row;
    var r = Object.assign({}, row);
    r.deviceCount = Math.max(1, Math.round(row.deviceCount * factor));
    r.pendingDeploy = Math.max(0, Math.round(row.pendingDeploy * factor));
    r.deploying = Math.max(0, Math.round(row.deploying * factor));
    r.deployed = Math.max(0, Math.round(row.deployed * factor));
    return r;
  }

  function getEngineeringScaleFactor() {
    if (currentStoreId && currentStoreMarket) {
      var stores = STORES_BY_MARKET[currentStoreMarket] || [];
      var store = stores.filter(function (s) {
        return s.id === currentStoreId;
      })[0];
      return store ? Math.max(0.0003, store.scale * 0.002) : 0.001;
    }
    if (currentScope === "national") return 1;
    var meta = MARKET_META[currentScope];
    return meta ? meta.factor : 1;
  }

  function renderEngineeringTable() {
    var tbody = $("ops-engineering-table-body");
    if (!tbody) return;
    var factor = getEngineeringScaleFactor();
    tbody.innerHTML = ENGINEERING_ROWS.map(function (row) {
      var r = scaleEngineeringRow(row, factor);
      return (
        "<tr>" +
        "<td>" +
        r.deviceType +
        "</td>" +
        "<td>" +
        formatEngineeringNum(r.deviceCount) +
        "</td>" +
        "<td>" +
        formatEngineeringNum(r.pendingDeploy) +
        "</td>" +
        "<td>" +
        formatEngineeringNum(r.deploying) +
        "</td>" +
        "<td>" +
        formatEngineeringNum(r.deployed) +
        "</td>" +
        "<td>" +
        formatPctCell(r.accessRate) +
        "</td>" +
        "<td>" +
        formatPctCell(r.onlineRate) +
        "</td>" +
        "</tr>"
      );
    }).join("");
  }

  var HEALTH_ROWS = [
    { key: "water", type: "水表", should: 46020, linked: 37288, online: 35102, acceptedRate: 76.5, acceptedOnlineRate: 95.2, unacceptedOnlineRate: 90.5 },
    { key: "meter", type: "电表", should: 35606, linked: 34122, online: 32015, acceptedRate: 79.5, acceptedOnlineRate: 94.8, unacceptedOnlineRate: 70.9 },
    { key: "fridge", type: "冰箱", should: 52418, linked: 51002, online: 48655, acceptedRate: 76.9, acceptedOnlineRate: 97.2, unacceptedOnlineRate: 89.4 },
    { key: "cold", type: "冷库", should: 18672, linked: 17954, online: 16888, acceptedRate: 69.6, acceptedOnlineRate: 96.8, unacceptedOnlineRate: 74.2 },
    { key: "ac", type: "空调", should: 29844, linked: 28416, online: 27211, acceptedRate: 69.7, acceptedOnlineRate: 97.0, unacceptedOnlineRate: 93.0 },
  ];

  var RADAR_DEVICES = [
    { key: "water", label: "水表" },
    { key: "meter", label: "电表" },
    { key: "ac", label: "空调" },
    { key: "cold", label: "冷库" },
    { key: "fridge", label: "冰箱" },
  ];

  function radarDeviceActive(index) {
    if (currentDeviceType === "all") return true;
    var item = RADAR_DEVICES[index];
    return !!(item && item.key === currentDeviceType);
  }

  function radarSelectedIndex() {
    if (currentDeviceType === "all") return -1;
    for (var i = 0; i < RADAR_DEVICES.length; i++) {
      if (RADAR_DEVICES[i].key === currentDeviceType) return i;
    }
    return -1;
  }

  var radarHighlightPlugin = {
    id: "radarHighlightPlugin",
    afterDatasetsDraw: function (chart) {
      var selected = radarSelectedIndex();
      if (selected < 0) return;
      var scale = chart.scales.r;
      if (!scale) return;
      var ctx = chart.ctx;
      var count = RADAR_DEVICES.length;
      chart.data.datasets.forEach(function (dataset, datasetIndex) {
        var meta = chart.getDatasetMeta(datasetIndex);
        if (!meta || meta.hidden) return;
        var prev = (selected - 1 + count) % count;
        var next = (selected + 1) % count;
        var points = [prev, selected, next].map(function (index) {
          return meta.data[index];
        });
        if (points.some(function (point) { return !point; })) return;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        ctx.lineTo(points[1].x, points[1].y);
        ctx.lineTo(points[2].x, points[2].y);
        ctx.strokeStyle = dataset.highlightColor || dataset.borderColor;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(scale.xCenter, scale.yCenter);
        ctx.lineTo(points[1].x, points[1].y);
        ctx.strokeStyle = dataset.highlightColor || dataset.borderColor;
        ctx.lineWidth = 1.5;
        ctx.globalAlpha = 0.7;
        ctx.stroke();
        ctx.restore();
      });
    },
  };

  function radarHealthRow(key) {
    return HEALTH_ROWS.filter(function (row) {
      return row.key === key;
    })[0];
  }

  function radarRateSeries() {
    return RADAR_DEVICES.map(function (item) {
      var row = radarHealthRow(item.key) || { should: 0, linked: 0, online: 0 };
      return {
        access: row.should ? (row.linked / row.should) * 100 : 0,
        online: row.linked ? (row.online / row.linked) * 100 : 0,
      };
    });
  }

  function radarPointColors(activeColor, dimColor) {
    return RADAR_DEVICES.map(function (_, index) {
      return radarDeviceActive(index) ? activeColor : dimColor;
    });
  }

  function radarPointRadii() {
    return RADAR_DEVICES.map(function (_, index) {
      return radarDeviceActive(index) ? 5 : 3;
    });
  }

  function radarPointRadiiForCanvas(canvas) {
    var realtime = canvas && canvas.closest && canvas.closest(".ops-plan-radar-chart-realtime");
    var activeR = realtime ? 5 : 5;
    var dimR = realtime ? 3 : 3;
    return RADAR_DEVICES.map(function (_, index) {
      return radarDeviceActive(index) ? activeR : dimR;
    });
  }

  function radarLabelFont(active, weight) {
    var size = active ? 13 : 12;
    var family = (typeof Chart !== "undefined" && Chart.defaults && Chart.defaults.font && Chart.defaults.font.family) || "sans-serif";
    return (weight || (active ? "700" : "400")) + " " + size + "px " + family;
  }

  var radarRateLabelPlugin = {
    id: "radarRateLabelPlugin",
    afterDraw: function (chart) {
      var scale = chart.scales.r;
      if (!scale || typeof scale.getPointLabelPosition !== "function") return;
      var values = (chart.data.datasets[0] && chart.data.datasets[0].data) || [];
      var ctx = chart.ctx;
      ctx.save();
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      for (var i = 0; i < RADAR_DEVICES.length; i++) {
        var box = scale.getPointLabelPosition(i);
        if (!box) continue;
        var active = radarDeviceActive(i);
        var name = RADAR_DEVICES[i].label;
        var pct = " " + formatPct(Number(values[i]) || 0) + "%";
        var nameFont = radarLabelFont(active);
        var pctFont = nameFont;
        ctx.font = nameFont;
        var nameWidth = ctx.measureText(name).width;
        var onRealtime = !!(chart.canvas && chart.canvas.closest && chart.canvas.closest(".ops-plan-radar-chart-realtime"));
        ctx.fillStyle = active ? "#000000" : "#c8b89a";
        ctx.fillText(name, box.left, (box.top + box.bottom) / 2);
        ctx.font = pctFont;
        ctx.fillStyle = active ? (onRealtime ? "#8a7d68" : "#9a8468") : "#d9cdb8";
        ctx.fillText(pct, box.left + nameWidth, (box.top + box.bottom) / 2);
      }
      ctx.restore();
    },
  };

  var realtimeRadarBgPlugin = {
    id: "realtimeRadarBg",
    beforeDraw: function (chart) {
      var ctx = chart.ctx;
      ctx.save();
      ctx.globalCompositeOperation = "destination-over";
      ctx.fillStyle = "#fff8e1";
      ctx.fillRect(0, 0, chart.width, chart.height);
      ctx.restore();
    },
  };

  function renderRadarChart(id, label, values, tone, dimBorder, fill, dimFill, dimPoint) {
    var canvas = $(id);
    if (!canvas || typeof Chart === "undefined") return;
    destroyChart(id);
    var filtering = currentDeviceType !== "all";
    var isRealtimeRadar = !!(canvas.closest && canvas.closest(".ops-plan-radar-chart-realtime"));
    var radarPlugins = [radarHighlightPlugin, radarRateLabelPlugin];
    if (isRealtimeRadar) {
      radarPlugins.unshift(realtimeRadarBgPlugin);
    }
    var areaFill = filtering ? dimFill : fill;
    var lineColor = filtering ? dimBorder : tone.line;
    var borderW = 2;
    var pointBorder = radarPointColors("#fff", "rgba(255, 255, 255, 0.4)");
    var gridColor = "rgba(228, 205, 158, 0.42)";
    var tickColor = "#b8a078";
    if (isRealtimeRadar) {
      borderW = 2;
      pointBorder = radarPointColors("#fff", "rgba(255, 255, 255, 0.65)");
      gridColor = "rgba(200, 175, 130, 0.4)";
      tickColor = "#c4a878";
      if (!filtering) {
        lineColor = tone.line;
        areaFill = fill;
      }
    }
    chartInstances[id] = new Chart(canvas, {
      type: "radar",
      data: {
        labels: RADAR_DEVICES.map(function (item, index) {
          return item.label + " " + formatPct(Number(values[index]) || 0) + "%";
        }),
        datasets: [
          {
            label: label,
            data: values,
            highlightColor: tone.line,
            borderColor: lineColor,
            backgroundColor: areaFill,
            pointBackgroundColor: radarPointColors(tone.line, dimPoint),
            pointBorderColor: pointBorder,
            pointRadius: isRealtimeRadar ? radarPointRadiiForCanvas(canvas) : radarPointRadii(),
            pointHoverRadius: 7,
            borderWidth: borderW,
          },
        ],
      },
      plugins: radarPlugins,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: {
          padding: { top: 10, right: 36, bottom: 8, left: 36 },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "rgba(0,0,0,0.78)",
            padding: 10,
            callbacks: {
              label: function (ctx) {
                return ctx.dataset.label + " " + formatPct(ctx.parsed.r) + "%";
              },
            },
          },
        },
        scales: {
          r: {
            min: 0,
            max: 100,
            ticks: {
              stepSize: 20,
              backdropColor: "transparent",
              color: tickColor,
              font: { size: 11, weight: isRealtimeRadar ? "500" : "400" },
              callback: function (value) {
                return value + "%";
              },
            },
            grid: { color: gridColor, lineWidth: 1 },
            angleLines: { color: gridColor, lineWidth: 1 },
            pointLabels: {
              color: "transparent",
              font: function (ctx) {
                return radarDeviceActive(ctx.index)
                  ? { size: 13, weight: "700" }
                  : { size: 12, weight: "400" };
              },
            },
          },
        },
      },
    });
  }

  function renderDeviceRadarChart() {
    var rates = radarRateSeries();
    var radarDimBorder = "rgba(196, 175, 130, 0.55)";
    var radarDimFill = "rgba(255, 248, 228, 0.45)";
    var radarDimPoint = "rgba(196, 175, 130, 0.5)";
    var accessRealtimeTone = { line: "#D4B86A" };
    var onlineRealtimeTone = { line: "#EDB07A" };
    renderRadarChart(
      "ops-chart-device-access-radar",
      "接入率",
      rates.map(function (item) { return Math.round(item.access * 10) / 10; }),
      accessRealtimeTone,
      radarDimBorder,
      "rgba(212, 184, 106, 0.22)",
      radarDimFill,
      radarDimPoint
    );
    renderRadarChart(
      "ops-chart-device-online-radar",
      "在线率",
      rates.map(function (item) { return Math.round(item.online * 10) / 10; }),
      onlineRealtimeTone,
      radarDimBorder,
      "rgba(237, 176, 122, 0.2)",
      radarDimFill,
      radarDimPoint
    );
  }

  var EXTRA_SERIES = {
    ipcCheckCount: [2860, 3010, 2940, 3120, 3050, 2980, 3210],
    ipcCheckIssue: [86, 92, 78, 101, 88, 84, 96],
    ipcCheckRepair: [72, 80, 70, 88, 79, 76, 90],
    ipcUnchecked: [928, 786, 864, 695, 772, 851, 632],
    ipcRepairFail: [14, 12, 8, 13, 9, 8, 6],
    deviceCheckCount: [18200, 19120, 18640, 19880, 19350, 18990, 20110],
    deviceCheckIssue: [420, 455, 398, 510, 462, 441, 488],
    ratioUnmaintained: [18, 22, 16, 24, 19, 21, 17],
    ratioMismatch: [9, 11, 8, 13, 10, 9, 12],
    wirelessOffline: [4320, 4480, 4210, 4560, 4390, 4280, 4510],
    wiredOffline: [10240, 10680, 9980, 10920, 10460, 10180, 10750],
    allDeviceOffline: [14560, 15160, 14190, 15580, 14850, 14460, 15260],
    wirelessOnlineRate: [94.2, 94.6, 94.8, 95.0, 95.1, 95.3, 95.4],
    wiredOnlineRate: [93.6, 93.8, 93.9, 94.1, 94.2, 94.3, 94.4],
  };

  var STABILITY_DEVICES = [
    { key: "water", label: "水表", online: 94.1, color: "#FFC72C", trends: { "0-20": [8.2, 9.4, 7.6, 10.2, 8.8, 9.1, 8.4], "20-50": [32.4, 35.1, 31.6, 38.2, 34.5, 33.8, 36.0], "50-80": [62.1, 66.4, 64.2, 70.5, 68.1, 65.4, 67.2], "80-100": [92.4, 93.1, 92.8, 93.6, 93.9, 94.0, 94.1] } },
    { key: "meter", label: "电表", online: 93.8, color: "#F0B429", trends: { "0-20": [6.4, 7.8, 6.1, 8.6, 7.2, 6.9, 7.5], "20-50": [28.6, 31.2, 27.4, 34.8, 30.5, 29.6, 32.1], "50-80": [58.4, 61.2, 59.6, 66.8, 63.4, 60.8, 64.2], "80-100": [92.6, 93.2, 93.0, 93.4, 93.5, 93.7, 93.8] } },
    { key: "fridge", label: "冰箱", online: 95.4, color: "#FFB347", trends: { "0-20": [4.2, 5.1, 3.8, 6.4, 4.8, 4.4, 5.2], "20-50": [26.4, 29.2, 25.6, 32.8, 28.4, 27.1, 30.2], "50-80": [55.2, 58.6, 56.4, 63.8, 60.2, 57.6, 61.4], "80-100": [94.2, 94.6, 94.8, 95.0, 95.1, 95.3, 95.4] } },
    { key: "cold", label: "冷库", online: 94.1, color: "#E85A4A", trends: { "0-20": [5.6, 6.8, 5.1, 7.4, 6.2, 5.8, 6.4], "20-50": [29.2, 32.6, 28.4, 36.1, 31.8, 30.4, 33.5], "50-80": [57.8, 61.4, 59.2, 66.6, 62.8, 60.2, 64.1], "80-100": [93.2, 93.6, 93.4, 93.8, 94.0, 94.0, 94.1] } },
    { key: "ac", label: "空调", online: 95.8, color: "#F08A7A", trends: { "0-20": [3.8, 4.6, 3.2, 5.8, 4.4, 3.9, 4.8], "20-50": [27.1, 30.4, 26.2, 33.6, 29.2, 28.0, 31.4], "50-80": [56.4, 59.8, 57.6, 64.2, 61.0, 58.4, 62.6], "80-100": [94.4, 94.8, 95.0, 95.2, 95.4, 95.6, 95.8] } },
  ];

  function scopeVolumeFactor() {
    if (currentStoreId && currentStoreMarket) {
      var store = allStores().filter(function (item) {
        return item.id === currentStoreId && item.market === currentStoreMarket;
      })[0];
      return Math.max((store ? store.scale : 0.3) * 0.08, 0.004);
    }
    var marketFactor = currentScope === "national" || !MARKET_META[currentScope] ? 1 : MARKET_META[currentScope].factor;
    return Math.max(marketFactor * storeTypeMeta().factor, 0.02);
  }

  function scaleExtraSeries(series, withDevice) {
    var factor = getTimeConfig().workFactor * scopeVolumeFactor();
    if (withDevice) factor *= deviceTypeMeta().factor;
    return resizeSeries(series, getTimeConfig().points).map(function (value) {
      return Math.max(1, Math.round(value * factor));
    });
  }

  function scaleExtraCount(series) {
    var factor = getTimeConfig().workFactor * scopeVolumeFactor();
    return resizeSeries(series, getTimeConfig().points).map(function (value) {
      return Math.max(0, Math.round(value * factor));
    });
  }

  function filterStabilityCards() {
    var pane = document.querySelector('.content-pane[data-page-id="ops-overview-plan"]');
    if (!pane) return;
    pane.querySelectorAll("[data-device]").forEach(function (el) {
      var keys = el.getAttribute("data-device").split(/\s+/);
      var show = currentDeviceType === "all" || keys.indexOf(currentDeviceType) >= 0;
      el.classList.toggle("is-hidden", !show);
    });
  }

  var STABILITY_BANDS = [
    { key: "100", label: "完整度 80-100%", tone: { line: "#FFC72C", top: "rgba(255, 199, 44, 0.94)", bottom: "rgba(255, 199, 44, 0.82)" } },
    { key: "80", label: "完整度 50-80%", tone: { line: "#C48A00", top: "rgba(196, 138, 0, 0.92)", bottom: "rgba(196, 138, 0, 0.80)" } },
    { key: "50", label: "完整度 20-50%", tone: { line: "#FF8C00", top: "rgba(255, 140, 0, 0.90)", bottom: "rgba(255, 140, 0, 0.78)" } },
    { key: "20", label: "完整度 0-20%", tone: { line: "#DA291C", top: "rgba(218, 41, 28, 0.90)", bottom: "rgba(218, 41, 28, 0.78)" } },
  ];

  var STABILITY_BAND_STACK = ["100", "80", "50", "20"];

  function stabilityBandTone(key) {
    for (var i = 0; i < STABILITY_BANDS.length; i++) {
      if (STABILITY_BANDS[i].key === key) return STABILITY_BANDS[i];
    }
    return STABILITY_BANDS[0];
  }

  var STABILITY_BAND_BASE = {
    water: [0.031, 0.054, 0.112, 0.803],
    meter: [0.024, 0.046, 0.098, 0.832],
    fridge: [0.018, 0.038, 0.086, 0.858],
    cold: [0.026, 0.049, 0.104, 0.821],
    ac: [0.015, 0.034, 0.079, 0.872],
  };

  function stabilityScopeDevices() {
    return STABILITY_DEVICES.filter(function (item) {
      return currentDeviceType === "all" || item.key === currentDeviceType;
    });
  }

  function stabilityDeviceTotal(deviceKey) {
    var factor = scopeVolumeFactor();
    var row = HEALTH_ROWS.filter(function (item) {
      return item.key === deviceKey;
    })[0];
    return row ? Math.max(1, Math.round(row.should * factor)) : 1;
  }

  var STABILITY_WAVE_PATTERNS = {
    4: [-0.22, 0.58, -0.16, 0.36],
    6: [-0.2, 0.6, -0.28, 0.46, -0.14, 0.32],
    7: [-0.24, 0.64, -0.2, 0.5, -0.18, 0.32, -0.14],
    12: [-0.18, 0.28, 0.62, -0.22, -0.48, 0.44, 0.16, -0.3, 0.26, -0.18, 0.22, -0.2],
  };

  function stabilityWave(index, points) {
    var seq = STABILITY_WAVE_PATTERNS[points];
    if (seq && index < seq.length) return seq[index];
    var t = points > 1 ? index / (points - 1) : 0;
    var damp = 1 - 0.45 * t;
    return (Math.sin(t * Math.PI * 3.2 + 0.35) * 0.42 + Math.sin(t * Math.PI * 6.4 - 0.4) * 0.16) * damp;
  }

  function stabilityBandShares(deviceKey, index) {
    var base = STABILITY_BAND_BASE[deviceKey] || STABILITY_BAND_BASE.water;
    var points = getTimeConfig().points || 7;
    var phase = deviceKey.length * 0.41 + deviceKey.charCodeAt(0) * 0.013;
    var local = Math.sin((index + 1) * 1.35 + phase) * 0.05;
    var stress = stabilityWave(index, points) + local;
    var bias = (base[3] - 0.83) * 0.28;
    var high = Math.min(0.92, Math.max(0.58, 0.78 - stress * 0.16 + bias));
    var rest = 1 - high;
    var low0 = rest * (0.2 + Math.max(-0.03, Math.min(0.04, stress * 0.04)));
    var low1 = rest * (0.33 + Math.max(-0.03, Math.min(0.04, stress * 0.03)));
    var low2 = rest - low0 - low1;
    var sum = low0 + low1 + low2 + high;
    if (sum <= 0) return base.slice();
    return [low0 / sum, low1 / sum, low2 / sum, high / sum];
  }

  function allocateBandCounts(total, shares) {
    var counts = [];
    var used = 0;
    for (var i = 0; i < shares.length - 1; i++) {
      var count = Math.max(0, Math.round(total * shares[i]));
      counts.push(count);
      used += count;
    }
    counts.push(Math.max(0, total - used));
    return counts;
  }

  function stabilityLowHighCounts(deviceKey, index) {
    var total = stabilityDeviceTotal(deviceKey);
    return allocateBandCounts(total, stabilityBandShares(deviceKey, index));
  }

  function stabilityBandSeries() {
    var points = getTimeConfig().points;
    var devices = stabilityScopeDevices();
    var series = STABILITY_BAND_STACK.map(function () {
      return [];
    });
    var totals = [];
    for (var i = 0; i < points; i++) {
      var lowHigh = [0, 0, 0, 0];
      var pointTotal = 0;
      devices.forEach(function (device) {
        var counts = stabilityLowHighCounts(device.key, i);
        pointTotal += stabilityDeviceTotal(device.key);
        for (var b = 0; b < 4; b++) lowHigh[b] += counts[b];
      });
      totals.push(pointTotal);
      for (var j = 0; j < STABILITY_BAND_STACK.length; j++) {
        var bandKey = STABILITY_BAND_STACK[j];
        var bandIndex = bandKey === "20" ? 0 : bandKey === "50" ? 1 : bandKey === "80" ? 2 : 3;
        series[j].push(lowHigh[bandIndex]);
      }
    }
    return { series: series, totals: totals };
  }

  function stabilityStackFill(tone) {
    return tone.top;
  }

  function stabilityShareStackOptions(countSeries, totalSeries) {
    var opts = baseOptions("占比（%）");
    opts.scales.x.stacked = true;
    opts.scales.y.stacked = true;
    opts.scales.y.beginAtZero = true;
    opts.scales.y.min = 0;
    opts.scales.y.max = 100;
    opts.scales.y.ticks.stepSize = 20;
    opts.scales.y.ticks.callback = function (value) {
      return String(Math.round(value));
    };
    opts.plugins.legend.position = "bottom";
    opts.plugins.legend.align = "center";
    opts.plugins.legend.labels.usePointStyle = true;
    opts.plugins.legend.labels.pointStyle = "circle";
    opts.plugins.legend.labels.boxWidth = 8;
    opts.plugins.legend.labels.boxHeight = 8;
    opts.plugins.tooltip.callbacks = {
      label: function (ctx) {
        var count = Number(countSeries[ctx.datasetIndex][ctx.dataIndex]) || 0;
        var total = Number(totalSeries[ctx.dataIndex]) || 0;
        var pct = total ? (count / total) * 100 : 0;
        return ctx.dataset.label + "：" + formatNum(count) + "台（" + pct.toFixed(1) + "%）";
      },
      footer: function (items) {
        if (!items.length) return "";
        var total = Number(totalSeries[items[0].dataIndex]) || 0;
        return "设备总数 " + formatNum(total) + "台";
      },
    };
    return opts;
  }

  function renderStabilityTrend() {
    var canvas = $("ops-chart-stability");
    if (!canvas || typeof Chart === "undefined") return;
    destroyChart("ops-chart-stability");
    var bandData = stabilityBandSeries();
    var shareSeries = bandData.series.map(function (counts) {
      return counts.map(function (count, index) {
        var total = bandData.totals[index] || 0;
        return total ? (count / total) * 100 : 0;
      });
    });
    chartInstances["ops-chart-stability"] = new Chart(canvas, {
      type: "line",
      data: {
        labels: getTimeConfig().labels,
        datasets: STABILITY_BAND_STACK.map(function (bandKey, index) {
          var band = stabilityBandTone(bandKey);
          var set = areaSet(
            band.label,
            shareSeries[index],
            band.tone.line,
            stabilityStackFill(band.tone),
            index === 0 ? "origin" : "-1"
          );
          set.borderWidth = 2.5;
          return set;
        }),
      },
      options: stabilityShareStackOptions(bandData.series, bandData.totals),
    });
  }

  function renderSplitChart(id, datasets, leftTitle, rightTitle) {
    var canvas = $(id);
    if (!canvas || typeof Chart === "undefined") return;
    destroyChart(id);
    var opts = baseOptions(leftTitle);
    opts.scales.y.beginAtZero = true;
    opts.scales.y1 = {
      position: "right",
      beginAtZero: true,
      grid: { drawOnChartArea: false },
      ticks: { font: { size: 11 }, color: "#999" },
      title: { display: true, text: rightTitle, font: { size: 11 }, color: "#bbb" },
    };
    chartInstances[id] = new Chart(canvas, {
      type: "line",
      data: { labels: getTimeConfig().labels, datasets: datasets },
      options: opts,
    });
  }

  function renderExtraCharts() {
    if (typeof Chart === "undefined") return;
    var line = { fill: false, tension: 0.35, pointRadius: 3, borderWidth: 2 };
    renderIpcHealthCheckChart(getTimeConfig().labels);
    var ratio = $("ops-chart-ratio");
    if (ratio) {
      destroyChart("ops-chart-ratio");
      var ratioOpts = baseOptions("次");
      ratioOpts.scales.y.beginAtZero = true;
      chartInstances["ops-chart-ratio"] = new Chart(ratio, {
        type: "line",
        data: {
          labels: getTimeConfig().labels,
          datasets: [
            Object.assign({ label: "倍率与配置不一致", data: scaleExtraSeries(EXTRA_SERIES.ratioMismatch, true), borderColor: PALETTE.coral.line, backgroundColor: "rgba(232, 90, 74, 0.14)" }, line),
          ],
        },
        options: ratioOpts,
      });
    }
    renderStabilityTrend();
  }

  function togglePlanChartCard(mod, show) {
    var pane = document.querySelector('.content-pane[data-page-id="ops-overview-plan"]');
    if (!pane) return;
    var card = pane.querySelector('[data-dash-mod="' + mod + '"]');
    if (card) card.classList.toggle("is-hidden", !show);
  }

  function deviceGroupStats(kind) {
    var factor = scopeVolumeFactor();
    var should = 0;
    var linked = 0;
    var online = 0;
    HEALTH_ROWS.forEach(function (row) {
      var wireless = row.key === "fridge";
      if (kind === "wireless" && !wireless) return;
      if (kind === "wired" && wireless) return;
      if (currentDeviceType !== "all" && row.key !== currentDeviceType) return;
      should += row.should;
      linked += row.linked;
      online += row.online;
    });
    should = Math.max(0, Math.round(should * factor));
    linked = Math.max(0, Math.round(linked * factor));
    online = Math.max(0, Math.round(online * factor));
    if (linked > should) linked = should;
    if (online > linked) online = linked;
    return {
      total: should,
      offline: Math.max(0, linked - online),
      unactivated: Math.max(0, should - linked),
    };
  }

  function fitCountSeries(baseSeries, endValue) {
    var factor = scopeVolumeFactor();
    var resized = resizeSeries(baseSeries, getTimeConfig().points).map(function (value) {
      return Math.max(0, Math.round(value * factor));
    });
    if (!resized.length) return [];
    var delta = endValue - resized[resized.length - 1];
    return resized.map(function (value) {
      return Math.max(0, Math.round(value + delta));
    });
  }

  function buildUnactivatedSeries(endValue) {
    var points = getTimeConfig().points;
    var series = [];
    var start = Math.max(endValue, Math.round(endValue * 1.08));
    for (var i = 0; i < points; i++) {
      var t = points === 1 ? 1 : i / (points - 1);
      series.push(Math.max(0, Math.round(start + (endValue - start) * t)));
    }
    return series;
  }

  function deviceCountStackOptions(totalSeries, yMax, totalLabel) {
    var opts = stackedCountOptions(yMax);
    var footerLabel = totalLabel || "设备总数";
    opts.plugins.tooltip.callbacks = {
      label: function (ctx) {
        var count = Number(ctx.raw) || 0;
        var total = Number(totalSeries[ctx.dataIndex]) || 0;
        var pct = total ? (count / total) * 100 : 0;
        return ctx.dataset.label + "：" + formatNum(count) + "台（" + pct.toFixed(1) + "%）";
      },
      footer: function (items) {
        if (!items.length) return "";
        var total = Number(totalSeries[items[0].dataIndex]) || 0;
        return footerLabel + " " + formatNum(total) + "台";
      },
    };
    return opts;
  }

  function renderDeviceOfflineTrendCharts() {
    var showWireless = currentDeviceType === "all" || currentDeviceType === "fridge";
    var showWired = currentDeviceType === "all" || currentDeviceType !== "fridge";
    togglePlanChartCard("trend-wireless", showWireless);
    togglePlanChartCard("trend-wired", showWired);
    renderDeviceCountTrendChart("chart-device-offline", "all", EXTRA_SERIES.allDeviceOffline);
    if (showWireless) {
      renderDeviceCountTrendChart("ops-chart-wireless", "wireless", EXTRA_SERIES.wirelessOffline);
    } else {
      destroyChart("ops-chart-wireless");
    }
    if (showWired) {
      renderDeviceCountTrendChart("ops-chart-wired", "wired", EXTRA_SERIES.wiredOffline);
    } else {
      destroyChart("ops-chart-wired");
    }
  }

  function renderDeviceCountTrendChart(id, kind, offlineBase) {
    var canvas = $(id);
    if (!canvas || typeof Chart === "undefined") return;
    destroyChart(id);
    var stats = deviceGroupStats(kind);
    var offlineSeries = fitCountSeries(offlineBase, stats.offline);
    var totalSeries = offlineSeries.map(function () {
      return stats.total;
    });
    createDeviceCountTrendChart(
      id,
      "离线",
      offlineSeries,
      totalSeries,
      PALETTE.coral.line,
      gradientFill(PALETTE.coral),
      "设备总数",
      getTimeConfig().labels
    );
  }

  function topoSpecificStore() {
    if (!(storeQueryState === "one" && currentStoreId)) return null;
    return allStores().filter(function (store) {
      return store.id === currentStoreId && store.market === currentStoreMarket;
    })[0] || null;
  }

  function topoStoreTitle() {
    var store = topoSpecificStore();
    if (!store) {
      var scopeName = currentScope === "national" || !MARKET_META[currentScope] ? "全国" : MARKET_META[currentScope].label;
      if (currentStoreType === "all") return topoEsc(scopeName);
      return topoEsc(scopeName + "-" + storeTypeMeta().label);
    }
    var name = store.name === "杭州市大江东龙湖天街" ? "杭州市大江东龙湖<br>天街" : topoEsc(store.name);
    if (!store.code) return name;
    return name + "（" + topoEsc(store.code) + "）";
  }

  function topoEsc(text) {
    return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function topoDateText() {
    if (currentTimeRange === "custom") return String(customEnd || "2026-11-16").replace(/-/g, ".");
    if (currentTimeRange === "halfYear" || currentTimeRange === "year") return "2026.10.31";
    if (currentTimeRange === "month") return "2026.11.01";
    return "2026.11.16";
  }

  function topoOnlineText() {
    var base = 100;
    if (currentDeviceType !== "all" && deviceTypeMeta().online) base = deviceTypeMeta().online;
    if (!(storeQueryState === "one" && currentStoreId)) base += storeTypeMeta().rateDelta || 0;
    base = Math.max(0, Math.min(100, Math.round(base * 10) / 10));
    if (base === 100) return "100%";
    return (base % 1 ? base.toFixed(1) : String(Math.round(base))) + "%";
  }

  function topoIp(store) {
    if (!store || store.id === "sample") return "100.78.243.250";
    var seed = 0;
    String(store.code || "").split("").forEach(function (ch) { seed += ch.charCodeAt(0); });
    return "100.78." + (20 + (seed % 180)) + "." + (10 + (seed % 200));
  }

  function topoClock(clock) {
    return topoDateText() + " " + clock;
  }

  function topoSummaryPorts() {
    var rate = topoOnlineText();
    var catalog = [
      { key: "dtu", device: "fridge", name: "无线网关", icon: "dtu", clock: "14:16:12", total: 8 },
      { key: "water", device: "water", name: "水表", icon: "water", clock: "14:16:44", total: 2 },
      { key: "meter", device: "meter", name: "电表", icon: "meter", clock: "14:14:17", total: 8 },
      { key: "ac", device: "ac", name: "空调", icon: "ac", clock: "14:11:20", total: 0 },
      { key: "cold", device: "cold", name: "冷库", icon: "cold", clock: "14:10:05", total: 0 },
    ];
    var list = currentDeviceType === "all" ? catalog : catalog.filter(function (port) { return port.device === currentDeviceType; });
    return list.map(function (port) {
      var time = port.total ? topoClock(port.clock) : "/";
      var online = port.total ? rate : "/";
      return { key: port.key, name: port.name, icon: port.icon, time: time, online: online, total: String(port.total) };
    });
  }

  function topoStorePorts() {
    var rate = topoOnlineText();
    var fridges = [
      { tag: "网关", name: "厨房-冰箱-1", code: "SEC661944076432157", time: topoClock("14:14:26") },
      { tag: "网关", name: "无线网关-1", code: "SEC661982424950741", time: topoClock("14:14:48") },
      { tag: "网关", name: "厨房-冰箱-2", code: "SEC661982252936465", time: topoClock("14:14:37") },
      { tag: "网关", name: "厨房-冰箱-3", code: "SEC755147823756642", time: topoClock("14:14:33") },
      { tag: "网关", name: "厨房-冰箱-4", code: "SEC661982424950736", time: topoClock("14:14:52") },
      { tag: "网关", name: "厨房-冰箱-5", code: "SEC661982252936453", time: topoClock("14:14:53") },
      { tag: "网关", name: "走道箱-冰箱-1", code: "SEC755147823756066", time: topoClock("14:14:22") },
      { tag: "网关", name: "厨房-冰箱-6", code: "SEC661982252936477", time: topoClock("14:14:12") },
    ];
    var waters = [
      { tag: "接口", name: "Water1总水总表", code: "481b327d3ad2434c9d5a2719fe6db394", time: topoClock("14:16:54") },
      { tag: "接口", name: "Water2产区用水", code: "6bd2170e37aa461e9527f597dd2d11acb", time: topoClock("14:16:17") },
    ];
    var meters = [
      { tag: "接口", name: "DTSU12照明", code: "dcbddf1da2121445b8\na21a7410c921b74", time: topoClock("14:45:19") },
      { tag: "接口", name: "DTSU13通风设备", code: "4ab4bb266eb04a3e\n8b8ac566931af14c", time: topoClock("14:45:21") },
      { tag: "接口", name: "DTSU11总表（1号\n进线）", code: "0c2afda3ba/14a95b\n7e6ecacb7ec4bd1", time: topoClock("14:46:22") },
      { tag: "接口", name: "DTSU14空调", code: "28c9138ac3c6499/b\n101b9b465162b95", time: topoClock("14:45:20") },
      { tag: "接口", name: "DTSU15冷藏库15", code: "1bec5c/b391445248\nd1c0288515eb1c6", time: topoClock("14:45:24") },
      { tag: "接口", name: "DTSU22薯条炉", code: "282964dbc13d464d9\n79d9d8733939678", time: topoClock("14:45:23") },
      { tag: "接口", name: "DTSU23炸鸡炉", code: "632d39e9beca4af6b\nac6a65c5078b1c5", time: topoClock("14:45:22") },
      { tag: "接口", name: "DTSU24煎炉", code: "8918339fc40c4875b8\n57d2ad773bd2c6", time: topoClock("14:46:23") },
    ];
    var acs = [
      { tag: "接口", name: "外围-空调-1", code: "SEC66198224249508\n01", time: topoClock("14:45:16") },
      { tag: "接口", name: "大堂-空调-1", code: "SEC66199877743517\n17", time: topoClock("14:42:28") },
      { tag: "接口", name: "外围-空调-2", code: "SEC66198224249508\n00", time: topoClock("14:42:28") },
      { tag: "接口", name: "外围-空调-3", code: "SEC66199877743517\n25", time: topoClock("14:43:57") },
      { tag: "接口", name: "大堂-空调-2", code: "SEC6619822529864\n99", time: topoClock("14:45:17") },
      { tag: "接口", name: "后区-空调-1", code: "SEC6619822529865\n00", time: topoClock("14:45:28") },
      { tag: "接口", name: "经理室-空调-1", code: "SEC6619822529865\n01", time: topoClock("14:42:28") },
    ];
    var colds = [
      { tag: "接口", name: "后区-冷库-2", code: "SEC6619822529865\n09", time: topoClock("14:46:07") },
      { tag: "接口", name: "后区-冷库-3", code: "SEC66199877743517\n20", time: topoClock("14:45:37") },
      { tag: "接口", name: "外围-冷库-1", code: "SEC6619822529865\n02", time: topoClock("14:42:21") },
      { tag: "接口", name: "外围-冷库-2", code: "SEC66199877743517\n18", time: topoClock("14:42:18") },
    ];
    var catalog = [
      { key: "dtu", device: "fridge", name: "无线网关", icon: "dtu", clock: "14:16:12", total: 8, child: { key: "fridge", name: "冰箱", icon: "fridge", devices: fridges } },
      { key: "water", device: "water", name: "水表接口", icon: "port", clock: "14:16:07", total: 2, child: { key: "waterDev", name: "水表", icon: "water", devices: waters } },
      { key: "meter", device: "meter", name: "电表接口", icon: "port", clock: "14:16:33", total: 8, child: { key: "meterDev", name: "电表", icon: "meter", clock: "14:46:23", devices: meters } },
      { key: "ac", device: "ac", name: "空调接口", icon: "port", clock: "14:16:38", total: 7, child: { key: "acDev", name: "空调", icon: "ac", clock: "14:45:28", devices: acs } },
      { key: "cold", device: "cold", name: "冷库接口", icon: "port", clock: "14:16:07", total: 4, child: { key: "coldDev", name: "冷库", icon: "cold", clock: "14:46:07", devices: colds } },
    ];
    var list = currentDeviceType === "all" ? catalog : catalog.filter(function (port) { return port.device === currentDeviceType; });
    return list.map(function (port) {
      var time = topoClock(port.clock);
      var item = { key: port.key, name: port.name, icon: port.icon, time: time, online: rate, total: String(port.total) };
      if (port.child) {
        item.child = {
          key: port.child.key || "",
          name: port.child.name,
          icon: port.child.icon,
          time: topoClock(port.child.clock || port.clock),
          online: rate,
          total: String(port.total),
          devices: port.child.devices || [],
        };
      }
      return item;
    });
  }

  function topoPorts() {
    return topoSpecificStore() ? topoStorePorts() : topoSummaryPorts();
  }

  function topoNodeOpen(key) {
    if (!key) return false;
    if (currentDeviceType !== "all") return topoOpen[key] !== false;
    return !!topoOpen[key];
  }

  function topoChevron(key, open) {
    var path = open ? "M2.2 7.6L6 3.8l3.8 3.8" : "M2.2 4.4L6 8.2l3.8-3.8";
    return '<button type="button" class="ops-topo-chevron" data-topo-key="' + key + '" aria-expanded="' + (open ? "true" : "false") + '" aria-label="' + (open ? "收起" : "展开") + '"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="' + path + '" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
  }

  function topoMetrics(online, total) {
    return '<div class="ops-topo-metrics"><span>在线率</span><strong>' + topoEsc(online) + '</strong><span>设备总数</span><strong>' + topoEsc(total) + '</strong></div>';
  }

  function topoGlobe() {
    return '<span class="ops-topo-globe"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5.3" fill="none" stroke="#fff" stroke-width="1.15"/><ellipse cx="8" cy="8" rx="2.3" ry="5.3" fill="none" stroke="#fff" stroke-width="1"/><path d="M2.8 8h10.4M3.4 5.5h9.2M3.4 10.5h9.2" fill="none" stroke="#fff" stroke-width="1"/></svg></span>';
  }

  function topoIcon(kind) {
    if (kind === "ipc") {
      return '<div class="ops-topo-icon"><svg viewBox="0 0 36 36" aria-hidden="true"><path d="M16.2 7.2v3.6" stroke="#c5ccd4" stroke-width="1.5" stroke-linecap="round"/><polygon points="6,15 25,12.6 29,15.6 10,18" fill="#f4e6d2"/><polygon points="6,15 25,12.6 25,24.2 6,26.6" fill="#fff"/><polygon points="25,12.6 29,15.6 29,27.2 25,24.2" fill="#222"/><g fill="#66707c"><rect x="8.2" y="16.6" width="4.4" height="1.55" rx="0.3"/><rect x="13.6" y="16.2" width="4.4" height="1.55" rx="0.3"/><rect x="19" y="15.8" width="4" height="1.55" rx="0.3"/><rect x="8.2" y="20.2" width="4.4" height="1.55" rx="0.3"/><rect x="13.6" y="19.8" width="4.4" height="1.55" rx="0.3"/><rect x="19" y="19.4" width="4" height="1.55" rx="0.3"/></g></svg></div>';
    }
    if (kind === "port") {
      return '<div class="ops-topo-icon"><svg viewBox="0 0 36 36" aria-hidden="true"><path d="M12.2 6.2h11.6l2.4 4.4H9.8z" fill="#e6ebf0"/><rect x="7.2" y="10.2" width="21.6" height="16.4" rx="1.6" fill="#161616"/><path d="M10.4 13.2h15.2v7.2l-2.1 2.8H12.5l-2.1-2.8z" fill="#49a6e8"/><g fill="#fff"><circle cx="14.2" cy="15.6" r="0.95"/><circle cx="18" cy="15.6" r="0.95"/><circle cx="21.8" cy="15.6" r="0.95"/><circle cx="16.1" cy="18.6" r="0.95"/><circle cx="19.9" cy="18.6" r="0.95"/></g></svg></div>';
    }
    if (kind === "dtu") {
      return '<div class="ops-topo-icon"><svg viewBox="0 0 36 36" aria-hidden="true"><path d="M18 7.5v4.2" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><circle cx="18" cy="6.4" r="1.3" fill="#fff"/><rect x="8.5" y="12" width="19" height="14.5" rx="2" fill="#fff"/><rect x="11" y="15" width="8.5" height="5" rx="0.6" fill="#1878c0"/><circle cx="23.2" cy="17.4" r="1.1" fill="#1878c0"/><circle cx="23.2" cy="21.2" r="1.1" fill="#1878c0"/></svg></div>';
    }
    if (kind === "fridge") {
      return '<div class="ops-topo-icon"><svg viewBox="0 0 36 36" aria-hidden="true"><rect x="11" y="5.5" width="14" height="25" rx="1.8" fill="#fff"/><path d="M11 16.2h14" stroke="#1878c0" stroke-width="1.4"/><rect x="13.2" y="8.2" width="1.6" height="5" rx="0.6" fill="#1878c0"/><rect x="13.2" y="19" width="1.6" height="6.2" rx="0.6" fill="#1878c0"/></svg></div>';
    }
    if (kind === "water") {
      return '<div class="ops-topo-icon"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="19" r="9" fill="none" stroke="#fff" stroke-width="2"/><path d="M18 13.5v5.2l4 2.6" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="M12.5 8.5c1.6 1.8 2.2 1.8 3.6 0" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/></svg></div>';
    }
    if (kind === "meter") {
      return '<div class="ops-topo-icon"><svg viewBox="0 0 36 36" aria-hidden="true"><rect x="10" y="6.5" width="16" height="23" rx="1.6" fill="#fff"/><rect x="12.2" y="8.6" width="11.6" height="6.2" rx="0.6" fill="#2b2b2b"/><circle cx="15.2" cy="18.6" r="1.15" fill="#1878c0"/><circle cx="20.8" cy="18.6" r="1.15" fill="#1878c0"/><rect x="13" y="22.4" width="10" height="1.5" rx="0.4" fill="#1878c0"/><rect x="13" y="25.2" width="10" height="1.5" rx="0.4" fill="#1878c0"/></svg></div>';
    }
    if (kind === "ac") {
      return '<div class="ops-topo-icon"><svg viewBox="0 0 36 36" aria-hidden="true"><rect x="6" y="10" width="24" height="14" rx="2" fill="#fff"/><rect x="9" y="13" width="18" height="6.2" rx="1" fill="#2c2c2c"/></svg></div>';
    }
    if (kind === "cold") {
      return '<div class="ops-topo-icon"><svg viewBox="0 0 36 36" aria-hidden="true"><rect x="7.5" y="12" width="21" height="13" rx="2" fill="#fff"/><rect x="7.5" y="21.5" width="21" height="3.5" rx="1" fill="#f5a524"/><rect x="12" y="9.5" width="5" height="3" rx="0.7" fill="#fff"/><circle cx="18" cy="17.2" r="3.3" fill="#222"/><circle cx="18" cy="17.2" r="1.3" fill="#fff"/></svg></div>';
    }
    return '<div class="ops-topo-icon"><svg viewBox="0 0 36 36" aria-hidden="true"><rect x="8" y="7" width="20" height="6.2" rx="1.2" fill="#fff"/><rect x="8" y="15" width="20" height="6.2" rx="1.2" fill="#fff"/><rect x="8" y="23" width="20" height="6" rx="1.2" fill="#fff"/><circle cx="11.2" cy="10.1" r="1" fill="#1878c0"/><circle cx="11.2" cy="18.1" r="1" fill="#1878c0"/><circle cx="11.2" cy="26" r="1" fill="#1878c0"/></svg></div>';
  }

  function topoBranch(spec) {
    var widths = [];
    var i;
    if (typeof spec === "number") {
      for (i = 0; i < spec; i++) widths.push(196);
    } else {
      widths = spec;
    }
    var width = widths.reduce(function (sum, item) { return sum + item; }, 0);
    var y = 8;
    var drop = 32;
    var centers = [];
    var cursor = 0;
    widths.forEach(function (item) {
      centers.push(cursor + item / 2);
      cursor += item;
    });
    var x1 = centers[0];
    var x2 = centers[centers.length - 1];
    var mid = width / 2;
    var path = "M" + mid + " 0V" + y;
    if (widths.length > 1) path += "M" + x1 + " " + y + "H" + x2;
    centers.forEach(function (x) { path += "M" + x + " " + y + "V" + (y + drop); });
    function up(x, ay) {
      return '<polygon points="' + (x - 4.5) + "," + (ay + 8) + " " + (x + 4.5) + "," + (ay + 8) + " " + x + "," + ay + '" fill="#4fbe78"/>';
    }
    function right(x, ay) {
      return '<polygon points="' + (x - 8) + "," + (ay - 4.5) + " " + (x - 8) + "," + (ay + 4.5) + " " + x + "," + ay + '" fill="#4fbe78"/>';
    }
    function left(x, ay) {
      return '<polygon points="' + (x + 8) + "," + (ay - 4.5) + " " + (x + 8) + "," + (ay + 4.5) + " " + x + "," + ay + '" fill="#4fbe78"/>';
    }
    var arrows = "";
    centers.forEach(function (x) { arrows += up(x, y + 6); });
    if (widths.length > 1) {
      arrows += right((x1 + mid) / 2, y);
      arrows += left((x2 + mid) / 2, y);
    }
    return '<svg class="ops-topo-branch-svg" width="' + width + '" height="' + (y + drop) + '" viewBox="0 0 ' + width + " " + (y + drop) + '" aria-hidden="true"><path d="' + path + '" fill="none" stroke="#4fbe78" stroke-width="2" stroke-linejoin="miter"/>' + arrows + "</svg>";
  }

  function renderTopo() {
    var root = $("ops-topo");
    if (!root) return;
    var store = topoSpecificStore();
    var ports = topoPorts();
    var total = ports.reduce(function (sum, port) { return sum + Number(port.total || 0); }, 0);
    var online = total ? topoOnlineText() : "/";
    var stamp = topoDateText() + " 14:16:24";
    var ipcSub = store ? "IP: " + topoEsc(topoIp(store)) + "<br>" + topoEsc(stamp) : topoEsc(stamp);
    var showCloud = topoOpen.store;
    var showIpc = showCloud && topoOpen.cloud;
    var showPorts = showIpc && topoOpen.ipc;
    var html = '<div class="ops-topo-tree">';
    html += '<div class="ops-topo-card is-store"><div class="ops-topo-name">' + topoStoreTitle() + '</div>' + topoMetrics(online, String(total)) + topoChevron("store", topoOpen.store) + '</div>';
    if (showCloud) {
      html += '<div class="ops-topo-link"></div>';
      html += '<div class="ops-topo-card is-cloud"><div class="ops-topo-name">IoT 云平台</div><div class="ops-topo-sub">' + topoEsc(stamp) + '</div>' + topoChevron("cloud", topoOpen.cloud) + '</div>';
    }
    if (showIpc) {
      html += '<div class="ops-topo-link is-globe">' + topoGlobe() + '</div>';
      html += '<div class="ops-topo-card is-ipc">' + topoIcon("ipc") + '<div class="ops-topo-name">工控机</div><div class="ops-topo-sub">' + ipcSub + '</div>' + topoMetrics(online, String(total)) + topoChevron("ipc", topoOpen.ipc) + '</div>';
    }
    if (showPorts && ports.length) {
      var leafWidth = 168;
      var widths = ports.map(function (port) {
        var child = port.child;
        var openDevices = child && topoNodeOpen(port.key) && topoNodeOpen(child.key) && child.devices && child.devices.length;
        return openDevices ? Math.max(196, child.devices.length * leafWidth) : 196;
      });
      var portsWidth = widths.reduce(function (sum, item) { return sum + item; }, 0);
      html += '<div class="ops-topo-link"></div><div class="ops-topo-ports" style="width:' + portsWidth + 'px">' + topoBranch(widths) + '<div class="ops-topo-port-row">';
      ports.forEach(function (port, index) {
        var open = port.child && topoNodeOpen(port.key);
        html += '<div class="ops-topo-port" style="width:' + widths[index] + 'px"><div class="ops-topo-card">' + topoIcon(port.icon || "port") + '<div class="ops-topo-name">' + topoEsc(port.name).replace(/\n/g, "<br>") + '</div><div class="ops-topo-sub">' + topoEsc(port.time) + '</div>' + topoMetrics(port.online, port.total);
        if (port.child) html += topoChevron(port.key, open);
        html += '</div>';
        if (port.child && open) {
          var child = port.child;
          var childOpen = topoNodeOpen(child.key) && child.devices && child.devices.length;
          html += '<div class="ops-topo-link"></div><div class="ops-topo-card">' + topoIcon(child.icon || "device") + '<div class="ops-topo-name">' + topoEsc(child.name) + '</div><div class="ops-topo-sub">' + topoEsc(child.time) + '</div>' + topoMetrics(child.online, child.total);
          if (child.devices && child.devices.length) html += topoChevron(child.key, childOpen);
          html += '</div>';
          if (childOpen) {
            var leafWidths = child.devices.map(function () { return leafWidth; });
            html += '<div class="ops-topo-link"></div><div class="ops-topo-ports" style="width:' + (leafWidth * child.devices.length) + 'px">' + topoBranch(leafWidths) + '<div class="ops-topo-port-row">';
            child.devices.forEach(function (device) {
              html += '<div class="ops-topo-device"><div class="ops-topo-card is-leaf"><div class="ops-topo-tag">' + topoEsc(device.tag) + '</div><div class="ops-topo-name">' + topoEsc(device.name).replace(/\n/g, "<br>") + '</div><div class="ops-topo-code">' + topoEsc(device.code).replace(/\n/g, "<br>") + '</div><div class="ops-topo-sub">' + topoEsc(device.time) + '</div><button type="button" class="ops-topo-detail">查看详情</button></div></div>';
            });
            html += '</div></div>';
          }
        }
        html += '</div>';
      });
      html += '</div></div>';
    }
    html += '</div>';
    root.innerHTML = html;
  }

  function refreshDashboard() {
    syncDeviceTypeTabs();
    var data = applyDeviceType(applyStoreType(resolveData()));
    updateRealtimeStamp();
    updateKpi(data);
    updateChartMetaTexts();
    filterStabilityCards();
    if (topoMode) renderTopo();
    if (typeof Chart === "undefined") {
      showPlanChartLoadIssue(true);
      return;
    }
    showPlanChartLoadIssue(false);
    renderCharts(applyTimeRangeToCharts(data.charts));
    runPlanChartTask("device-radar", renderDeviceRadarChart);
    runPlanChartTask("extra-charts", renderExtraCharts);
  }

  function onScopeChange(scope) {
    currentScope = scope;
    refreshDashboard();
  }

  function onStoreTypeChange(type) {
    currentStoreType = type || "direct";
    refreshDashboard();
  }

  function setCustomRangeVisible(visible) {
    var block = $("ops-custom-range");
    if (block) block.classList.toggle("is-hidden", !visible);
  }

  function syncCustomDates() {
    var startInput = $("ops-custom-start");
    var endInput = $("ops-custom-end");
    if (startInput && startInput.value) customStart = startInput.value;
    if (endInput && endInput.value) customEnd = endInput.value;
    if (customStart > customEnd) {
      var swap = customStart;
      customStart = customEnd;
      customEnd = swap;
      if (startInput) startInput.value = customStart;
      if (endInput) endInput.value = customEnd;
    }
  }

  function onTimeRangeChange(timeKey) {
    currentTimeRange = timeKey;
    var tabs = document.querySelectorAll("#plan-ops-time-tabs .ops-scope-tab");
    tabs.forEach(function (tab) {
      var active = tab.dataset.time === timeKey;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });
    setCustomRangeVisible(timeKey === "custom");
    if (timeKey === "custom") syncCustomDates();
    refreshDashboard();
  }

  function bindScopeControls() {
    var pane = document.querySelector('.content-pane[data-page-id="ops-overview-plan"]');
    if (!pane || pane.dataset.scopeBound === "1") return;

    var scopeSelect = $("ops-scope-select");
    if (scopeSelect) {
      scopeSelect.addEventListener("change", function () {
        onScopeChange(scopeSelect.value);
      });
    }

    var typeSelect = $("ops-store-type-select");
    if (typeSelect) {
      typeSelect.addEventListener("change", function () {
        onStoreTypeChange(typeSelect.value);
      });
    }

    var storeInput = $("ops-store-query");
    var storeTimer = null;
    if (storeInput) {
      function runStoreQuery() {
        applyStoreQuery(storeInput.value);
        refreshDashboard();
      }
      storeInput.addEventListener("input", function () {
        clearTimeout(storeTimer);
        storeTimer = setTimeout(runStoreQuery, 300);
      });
      storeInput.addEventListener("keydown", function (e) {
        if (e.key !== "Enter") return;
        e.preventDefault();
        clearTimeout(storeTimer);
        runStoreQuery();
      });
    }

    var timeTabs = $("ops-time-tabs");
    if (timeTabs) {
      timeTabs.addEventListener("click", function (e) {
        var tab = e.target.closest(".ops-scope-tab");
        if (!tab || !tab.dataset.time) return;
        onTimeRangeChange(tab.dataset.time);
      });
    }

    function onCustomDateChange() {
      syncCustomDates();
      if (currentTimeRange !== "custom") onTimeRangeChange("custom");
      else refreshDashboard();
    }
    var customStartInput = $("ops-custom-start");
    var customEndInput = $("ops-custom-end");
    if (customStartInput) customStartInput.addEventListener("change", onCustomDateChange);
    if (customEndInput) customEndInput.addEventListener("change", onCustomDateChange);

    var deviceTypeTabs = $("ops-device-type-tabs");
    if (deviceTypeTabs) {
      deviceTypeTabs.addEventListener("click", function (e) {
        var tab = e.target.closest(".ops-scope-tab[data-device-type]");
        if (!tab) return;
        onDeviceTypeChange(tab.getAttribute("data-device-type"));
      });
      syncDeviceTypeTabs();
    }

    function jumpOfflineRecords(category, status) {
      if (window.OpsOfflineRecords && window.OpsOfflineRecords.applyQuery) {
        window.OpsOfflineRecords.applyQuery({
          store: "",
          market: "",
          objectType: "",
          category: category,
          status: status,
          start: "",
        });
      }
      if (window.BossApp && window.BossApp.switchPage) {
        window.BossApp.switchPage("ops-offline-records");
      }
    }

    function currentIotCategory() {
      if (currentDeviceType === "all") return "iot";
      return (DEVICE_TYPE_META[currentDeviceType] && DEVICE_TYPE_META[currentDeviceType].label) || "iot";
    }

    var deviceOfflineView = $("ops-device-offline-view");
    if (deviceOfflineView) {
      deviceOfflineView.addEventListener("click", function () {
        jumpOfflineRecords(currentIotCategory(), "offline");
      });
    }

    var wirelessOfflineView = $("ops-wireless-offline-view");
    if (wirelessOfflineView) {
      wirelessOfflineView.addEventListener("click", function () {
        jumpOfflineRecords("冰箱", "offline");
      });
    }

    var wiredOfflineView = $("ops-wired-offline-view");
    if (wiredOfflineView) {
      wiredOfflineView.addEventListener("click", function () {
        jumpOfflineRecords("wired", "offline");
      });
    }

    var viewToggle = $("ops-view-toggle");
    if (viewToggle) {
      viewToggle.addEventListener("click", function () {
        topoMode = !topoMode;
        pane.classList.toggle("is-topo", topoMode);
        viewToggle.textContent = topoMode ? "数据看板" : "拓扑图";
        var topo = $("ops-topo");
        if (topo) topo.hidden = !topoMode;
        if (topoMode) renderTopo();
        else requestAnimationFrame(function () { resizeCharts(); });
      });
    }

    var topo = $("ops-topo");
    if (topo && topo.dataset.bound !== "1") {
      topo.dataset.bound = "1";
      topo.addEventListener("click", function (e) {
        if (e.target.closest(".ops-topo-detail")) return;
        var button = e.target.closest("[data-topo-key]");
        if (!button) return;
        var key = button.getAttribute("data-topo-key");
        topoOpen[key] = !topoOpen[key];
        renderTopo();
      });
    }

    pane.dataset.scopeBound = "1";
  }

  function activePlanChartCount() {
    var pane = document.querySelector('.content-pane[data-page-id="ops-overview-plan"]');
    if (!pane) return 0;
    var total = 0;
    pane.querySelectorAll("canvas").forEach(function (canvas) {
      if (typeof Chart !== "undefined" && Chart.getChart(canvas)) total += 1;
    });
    return total;
  }

  function schedulePlanChartRelayout() {
    [0, 120, 400].forEach(function (delay) {
      setTimeout(function () {
        var pane = document.querySelector('.content-pane[data-page-id="ops-overview-plan"]');
        if (!pane || !pane.classList.contains("is-active")) return;
        if (typeof Chart === "undefined") return;
        if (activePlanChartCount() < 8) {
          refreshDashboard();
        } else {
          resizeCharts();
        }
      }, delay);
    });
  }

  function initOpsOverviewCharts() {
    var pane = document.querySelector('.content-pane[data-page-id="ops-overview-plan"]');
    if (!pane) return;
    bindScopeControls();
    refreshDashboard();
    schedulePlanChartRelayout();
    if (typeof Chart !== "undefined") pane.dataset.chartsReady = "1";
  }

  function resizeCharts() {
    Object.keys(chartInstances).forEach(function (id) {
      if (chartInstances[id]) chartInstances[id].resize();
    });
  }

  global.OpsOverviewPlan = {
    init: initOpsOverviewCharts,
    resize: function () {
      resizeCharts();
      schedulePlanChartRelayout();
    },
    renderEngineeringTable: renderEngineeringTable,
  };

  function bootEngineeringTableEarly() {
    renderEngineeringTable();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootEngineeringTableEarly);
  } else {
    bootEngineeringTableEarly();
  }
})(window);
