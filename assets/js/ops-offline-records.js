(function () {
  "use strict";

  var PAGE_SIZE_OPTIONS = [20, 50, 100];
  var AS_OF = new Date(2026, 10, 16, 16, 0, 0);
  var RECORDS = [
    row("OFF20261116001", "东北市场", "沈阳中街餐厅", "1400001", "网络", "工控机", "工控机", "IPC-1400001", "2026-11-16 09:12:08", ""),
    row("OFF20261116002", "东北市场", "沈阳中街餐厅", "1400001", "设备", "电表", "DTSU12照明", "MTR-1400001-03", "2026-11-16 11:04:21", ""),
    row("OFF20261115003", "东北市场", "沈阳中街餐厅", "1400001", "设备", "水表", "Water1总水总表", "WTR-1400001-01", "2026-11-15 22:18:44", "2026-11-16 01:06:12"),
    row("OFF20261114004", "东北市场", "大连青泥洼桥餐厅", "1400002", "网络", "餐厅网络", "2.4G网络异常", "DTU-1400002-01", "2026-11-14 18:26:03", "2026-11-14 19:41:55"),
    row("OFF20261116005", "东北市场", "大连青泥洼桥餐厅", "1400002", "设备", "冰箱", "厨房-冰箱-2", "FRG-1400002-02", "2026-11-16 07:33:19", ""),
    row("OFF20261112006", "东北市场", "哈尔滨中央大街餐厅", "1400003", "设备", "冷库", "冷库内机-1", "CLD-1400003-01", "2026-11-12 13:08:40", "2026-11-12 16:22:17"),
    row("OFF20261116007", "东北市场", "大连罗斯福餐厅", "1400008", "网络", "工控机", "工控机", "IPC-1400008", "2026-11-16 08:05:52", ""),
    row("OFF20261111008", "东南市场", "杭州西湖餐厅", "3300001", "设备", "电表", "DTSU12空调", "MTR-3300001-06", "2026-11-11 20:14:06", "2026-11-12 02:48:33"),
    row("OFF20261116009", "东南市场", "杭州西湖餐厅", "3300001", "设备", "水表", "Water2厨房分表", "WTR-3300001-02", "2026-11-16 10:27:41", ""),
    row("OFF20261115010", "东南市场", "杭州西湖餐厅", "3300001", "网络", "餐厅网络", "5G网络异常", "DTU-3300001-01", "2026-11-15 16:02:18", "2026-11-15 18:11:09"),
    row("OFF20261113011", "东南市场", "上海南京东路餐厅", "3100001", "设备", "空调", "空调外机-1", "AC-3100001-01", "2026-11-13 09:46:27", "2026-11-13 12:03:54"),
    row("OFF20261116012", "东南市场", "上海南京东路餐厅", "3100001", "设备", "冰箱", "厨房-冰箱-1", "FRG-3100001-01", "2026-11-16 06:18:05", ""),
    row("OFF20261110013", "东南市场", "南京新街口餐厅", "3200001", "网络", "工控机", "工控机", "IPC-3200001", "2026-11-10 23:51:14", "2026-11-11 04:16:42"),
    row("OFF20261116014", "东南市场", "福州东百中心餐厅", "3500001", "设备", "电表", "DTSU12厨房", "MTR-3500001-02", "2026-11-16 12:41:33", ""),
    row("OFF20261109015", "东南市场", "厦门SM城市广场餐厅", "3500002", "设备", "冷库", "冷库外机-1", "CLD-3500002-02", "2026-11-09 15:22:48", "2026-11-09 21:07:11"),
    row("OFF20261116016", "西南市场", "成都春熙路餐厅", "5100001", "网络", "餐厅网络", "2.4G、5G网络异常", "DTU-5100001-01", "2026-11-16 08:55:26", ""),
    row("OFF20261114017", "西南市场", "成都春熙路餐厅", "5100001", "设备", "空调", "空调内机-3", "AC-5100001-03", "2026-11-14 11:17:39", "2026-11-14 13:02:08"),
    row("OFF20261116018", "西南市场", "重庆解放碑餐厅", "5000001", "设备", "水表", "Water1总水总表", "WTR-5000001-01", "2026-11-16 04:36:57", ""),
    row("OFF20261108019", "西南市场", "昆明南屏街餐厅", "5300001", "设备", "冰箱", "厨房-双温冰箱-1", "FRG-5300001-04", "2026-11-08 19:44:12", "2026-11-09 01:28:46"),
    row("OFF20261115020", "西南市场", "重庆解放碑餐厅", "5000001", "网络", "工控机", "工控机", "IPC-5000001", "2026-11-15 02:13:25", "2026-11-15 06:49:03"),
    row("OFF20261116021", "西北市场", "西安钟楼餐厅", "6100001", "设备", "电表", "DTSU12照明", "MTR-6100001-03", "2026-11-16 13:08:14", ""),
    row("OFF20261112022", "西北市场", "西安钟楼餐厅", "6100001", "设备", "冷库", "冷库内机-2", "CLD-6100001-02", "2026-11-12 17:29:51", "2026-11-13 08:14:22"),
    row("OFF20261116023", "西北市场", "兰州张掖路餐厅", "6200001", "网络", "餐厅网络", "2.4G网络异常", "DTU-6200001-01", "2026-11-16 09:47:36", ""),
    row("OFF20261107024", "西北市场", "乌鲁木齐友好餐厅", "6500001", "设备", "空调", "空调外机-2", "AC-6500001-02", "2026-11-07 10:05:18", "2026-11-07 15:33:40"),
    row("OFF20261116025", "西北市场", "乌鲁木齐红山餐厅", "6500008", "设备", "冰箱", "厨房-冰箱-3", "FRG-6500008-03", "2026-11-16 05:22:09", ""),
    row("OFF20261113026", "西北市场", "乌鲁木齐友好餐厅", "6500001", "网络", "工控机", "工控机", "IPC-6500001", "2026-11-13 21:16:47", "2026-11-14 00:58:31"),
    row("OFF20261116027", "东北市场", "沈阳太原街餐厅", "1400012", "网络", "工控机", "工控机", "IPC-1400012", "2026-11-16 10:18:26", "", "unactivated"),
    row("OFF20261116028", "东南市场", "苏州观前街餐厅", "3200016", "网络", "工控机", "工控机", "IPC-3200016", "2026-11-16 11:42:09", "", "unactivated"),
    row("OFF20261116029", "东北市场", "沈阳中街餐厅", "1400001", "设备", "空调", "空调内机-1", "AC-1400001-01", "2026-11-16 12:06:18", ""),
    row("OFF20261116030", "东南市场", "杭州西湖餐厅", "3300001", "设备", "冷库", "冷库内机-2", "CLD-3300001-02", "2026-11-16 09:28:44", ""),
    row("OFF20261116031", "西南市场", "成都春熙路餐厅", "5100001", "设备", "水表", "Water1总水总表", "WTR-5100001-01", "2026-11-16 08:14:33", "", "unactivated"),
    row("OFF20261116032", "西南市场", "重庆解放碑餐厅", "5000001", "设备", "电表", "DTSU12照明", "MTR-5000001-03", "2026-11-16 10:51:07", "", "unactivated"),
    row("OFF20261116033", "西北市场", "西安钟楼餐厅", "6100001", "设备", "冰箱", "厨房-冰箱-1", "FRG-6100001-01", "2026-11-16 07:36:52", "", "unactivated"),
    row("OFF20261116034", "东北市场", "大连青泥洼桥餐厅", "1400002", "设备", "空调", "空调外机-2", "AC-1400002-02", "2026-11-16 11:09:15", "", "unactivated"),
    row("OFF20261116035", "东南市场", "上海南京东路餐厅", "3100001", "设备", "冷库", "冷库外机-1", "CLD-3100001-01", "2026-11-16 06:47:28", "", "unactivated"),
  ];

  var state = {
    page: 1,
    pageSize: 20,
    query: emptyQuery(),
    ready: false,
  };

  function row(id, market, storeName, storeCode, objectType, category, name, code, start, recover, status) {
    return {
      id: id,
      market: market,
      storeName: storeName,
      storeCode: storeCode,
      objectType: objectType,
      category: category,
      name: name,
      code: code,
      start: start,
      recover: recover,
      status: status || "",
    };
  }

  function emptyQuery() {
    return { store: "", market: "", objectType: "", category: "", status: "", start: "" };
  }

  function $(id) {
    return document.getElementById(id);
  }

  function parseTime(text) {
    return new Date(text.replace(/-/g, "/"));
  }

  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function durationText(record) {
    var end = record.recover ? parseTime(record.recover) : AS_OF;
    var mins = Math.max(0, Math.round((end.getTime() - parseTime(record.start).getTime()) / 60000));
    var days = Math.floor(mins / 1440);
    var hours = Math.floor((mins % 1440) / 60);
    var minutes = mins % 60;
    var parts = [];
    if (days) parts.push(days + "天");
    if (hours) parts.push(hours + "小时");
    if (minutes || !parts.length) parts.push(minutes + "分钟");
    return parts.join("");
  }

  function problemType(record) {
    return record.category === "工控机" || record.category === "餐厅网络" ? "北向" : "南向";
  }

  function statusOf(record) {
    if (record.status) return record.status;
    return record.recover ? "online" : "offline";
  }

  function statusLabel(record) {
    var status = statusOf(record);
    if (status === "offline") return "离线";
    if (status === "unactivated") return "未激活";
    return "在线";
  }

  function statusHtml(record) {
    var status = statusOf(record);
    if (status === "offline") {
      return '<span class="status-dot status-offline">离线</span>';
    }
    if (status === "unactivated") {
      return '<span class="status-dot status-unactivated">未激活</span>';
    }
    return '<span class="status-dot status-enabled">在线</span>';
  }

  function statusMatched(record, status) {
    if (!status) return true;
    var current = statusOf(record);
    if (status === "offline_unactivated") {
      return current === "offline" || current === "unactivated";
    }
    return current === status;
  }

  function readQuery() {
    return {
      store: ($("filter-offline-store").value || "").trim(),
      market: $("filter-offline-market").value,
      objectType: $("filter-offline-object").value,
      category: $("filter-offline-cat").value,
      status: $("filter-offline-status").value,
      start: $("filter-offline-start").value,
    };
  }

  function writeQuery(query) {
    $("filter-offline-store").value = query.store;
    $("filter-offline-market").value = query.market;
    $("filter-offline-object").value = query.objectType;
    $("filter-offline-cat").value = query.category;
    $("filter-offline-status").value = query.status;
    $("filter-offline-start").value = query.start;
  }

  var CATEGORY_GROUPS = {
    iot: ["水表", "电表", "冰箱", "空调", "冷库"],
    wired: ["水表", "电表", "空调", "冷库"],
  };

  function categoryMatched(record, category) {
    if (!category) return true;
    var group = CATEGORY_GROUPS[category];
    if (group) return group.indexOf(record.category) >= 0;
    return record.category === category;
  }

  function matched(record, query) {
    if (query.store) {
      var text = record.storeName + record.storeCode;
      if (text.indexOf(query.store) === -1) return false;
    }
    if (query.market && record.market !== query.market) return false;
    if (query.objectType && problemType(record) !== query.objectType) return false;
    if (!categoryMatched(record, query.category)) return false;
    if (!statusMatched(record, query.status)) return false;
    var day = record.start.slice(0, 10);
    if (query.start && day < query.start) return false;
    return true;
  }

  function filtered() {
    return RECORDS.filter(function (record) {
      return matched(record, state.query);
    });
  }

  function render() {
    var list = filtered();
    var pages = Math.max(1, Math.ceil(list.length / state.pageSize));
    if (state.page > pages) state.page = pages;
    var start = (state.page - 1) * state.pageSize;
    var pageRows = list.slice(start, start + state.pageSize);
    var body = $("offline-records-body");
    if (!pageRows.length) {
      body.innerHTML = '<tr><td colspan="11" style="text-align:center;color:#999;padding:28px 0;">暂无离线记录</td></tr>';
    } else {
      body.innerHTML = pageRows
        .map(function (record) {
          return (
            "<tr>" +
            "<td>" + record.id + "</td>" +
            "<td>" + record.market + "</td>" +
            "<td>" + record.storeName + "</td>" +
            "<td>" + record.storeCode + "</td>" +
            "<td>" + record.category + "</td>" +
            "<td>" + record.name + "</td>" +
            "<td>" + problemType(record) + "</td>" +
            "<td>" + record.start + "</td>" +
            "<td>" + (record.recover || "-") + "</td>" +
            "<td>" + durationText(record) + "</td>" +
            "<td>" + statusHtml(record) + "</td>" +
            "</tr>"
          );
        })
        .join("");
    }
    renderPagination(list.length, pages);
  }

  function renderPagination(total, pages) {
    var nav = "";
    nav += '<button type="button" class="page-btn" data-offline-page="prev"' + (state.page <= 1 ? " disabled" : "") + ">&lt;</button>";
    for (var i = 1; i <= pages; i++) {
      nav += '<button type="button" class="page-btn' + (i === state.page ? " active" : "") + '" data-offline-page="' + i + '">' + i + "</button>";
    }
    nav += '<button type="button" class="page-btn" data-offline-page="next"' + (state.page >= pages ? " disabled" : "") + ">&gt;</button>";
    var sizeOptions = PAGE_SIZE_OPTIONS.map(function (size) {
      return '<option value="' + size + '"' + (size === state.pageSize ? " selected" : "") + ">" + size + "</option>";
    }).join("");
    $("offline-records-pagination").innerHTML =
      '<div class="pagination-info">共 ' + total + " 条</div>" +
      '<div class="pagination-nav">' + nav + "</div>" +
      '<div class="pagination-extra"><span>每页</span><select id="offline-page-size" aria-label="每页条数">' +
      sizeOptions +
      "</select><span>条</span></div>";
  }

  function csvCell(value) {
    var text = value == null ? "" : String(value);
    if (/[",\n]/.test(text)) return '"' + text.replace(/"/g, '""') + '"';
    return text;
  }

  function exportRows() {
    var list = filtered();
    if (!list.length) {
      if (window.appShowToast) window.appShowToast("当前筛选没有可导出的记录");
      return;
    }
    var headers = ["记录编号", "所属市场", "餐厅名称", "餐厅编号", "品类", "设备名称", "问题定位", "离线开始时间", "恢复时间", "持续时长", "当前状态"];
    var lines = [headers.join(",")];
    list.forEach(function (record) {
      lines.push(
        [
          record.id,
          record.market,
          record.storeName,
          record.storeCode,
          record.category,
          record.name,
          problemType(record),
          record.start,
          record.recover || "",
          durationText(record),
          statusLabel(record),
        ]
          .map(csvCell)
          .join(",")
      );
    });
    var blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
    var link = document.createElement("a");
    var now = new Date();
    var name = "离线设备记录-" + now.getFullYear() + "." + pad(now.getMonth() + 1) + "." + pad(now.getDate()) + ".csv";
    link.href = URL.createObjectURL(blob);
    link.download = name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () {
      URL.revokeObjectURL(link.href);
    }, 1000);
    if (window.appShowToast) window.appShowToast("已导出 " + list.length + " 条离线记录");
  }

  function bind() {
    $("btn-search-offline").addEventListener("click", function () {
      state.query = readQuery();
      state.page = 1;
      render();
    });
    $("btn-reset-offline").addEventListener("click", function () {
      state.query = emptyQuery();
      state.page = 1;
      writeQuery(state.query);
      render();
    });
    $("btn-export-offline").addEventListener("click", exportRows);
    $("offline-records-pagination").addEventListener("click", function (event) {
      var btn = event.target.closest("[data-offline-page]");
      if (!btn || btn.disabled) return;
      var pages = Math.max(1, Math.ceil(filtered().length / state.pageSize));
      var target = btn.getAttribute("data-offline-page");
      if (target === "prev") state.page = Math.max(1, state.page - 1);
      else if (target === "next") state.page = Math.min(pages, state.page + 1);
      else state.page = Number(target);
      render();
    });
    $("offline-records-pagination").addEventListener("change", function (event) {
      if (event.target.id !== "offline-page-size") return;
      state.pageSize = Number(event.target.value) || 20;
      state.page = 1;
      render();
    });
    state.ready = true;
    render();
  }

  window.OpsOfflineRecords = {
    init: function () {
      if (!state.ready) bind();
      else render();
    },
    applyQuery: function (query) {
      state.query = {
        store: (query && query.store) || "",
        market: (query && query.market) || "",
        objectType: (query && query.objectType) || "",
        category: (query && query.category) || "",
        status: (query && query.status) || "",
        start: (query && query.start) || "",
      };
      state.page = 1;
      if (!state.ready) bind();
      writeQuery(state.query);
      render();
    },
  };
})();
