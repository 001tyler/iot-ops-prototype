(function () {
  "use strict";

  var PROVIDERS = [
    "无锡尼尔维斯电气系统有限公司",
    "南京昌昊电子科技有限公司",
    "广州市泰华机电设备有限公司",
    "江苏启源智服科技有限公司",
  ];

  var STORES = [
    { code: "3500007", name: "麦当劳铜陵铜官山餐厅", market: "东南市场" },
    { code: "3500008", name: "麦当劳蚌埠淮河路餐厅", market: "东南市场" },
    { code: "3500009", name: "麦当劳滁州南谯路餐厅", market: "东南市场" },
    { code: "3450004", name: "麦当劳宣宾东方时代广场餐厅", market: "东南市场" },
    { code: "3500013", name: "阜阳麦当劳颍州路餐厅", market: "东南市场" },
    { code: "1980101", name: "麦当劳鄂尔多斯康巴什新区餐厅", market: "西北市场" },
    { code: "1980107", name: "麦当劳鄂尔多斯东胜区大广场餐厅", market: "西北市场" },
    { code: "1980108", name: "麦当劳鄂尔多斯机场餐厅", market: "西北市场" },
    { code: "3400001", name: "麦当劳合肥之心城餐厅", market: "东南市场" },
    { code: "3400002", name: "麦当劳芜湖镜湖餐厅", market: "东南市场" },
    { code: "3400003", name: "麦当劳安庆人民路餐厅", market: "东南市场" },
    { code: "3400004", name: "麦当劳淮南龙湖餐厅", market: "东南市场" },
    { code: "3400005", name: "麦当劳马鞍山雨山路餐厅", market: "东南市场" },
    { code: "1500001", name: "麦当劳呼和浩特中山路餐厅", market: "西北市场" },
    { code: "1500002", name: "麦当劳包头钢铁大街餐厅", market: "西北市场" },
    { code: "6100002", name: "麦当劳西安小寨餐厅", market: "西北市场" },
    { code: "3200008", name: "麦当劳南京新街口餐厅", market: "东南市场" },
    { code: "3300008", name: "麦当劳杭州武林餐厅", market: "东南市场" },
  ];

  var FORM_STORES = STORES.concat([
    { code: "1400001", name: "麦当劳沈阳中街餐厅", market: "东北市场" },
    { code: "1400002", name: "麦当劳大连青泥洼桥餐厅", market: "东北市场" },
    { code: "1400003", name: "麦当劳哈尔滨中央大街餐厅", market: "东北市场" },
    { code: "5100001", name: "麦当劳成都春熙路餐厅", market: "西南市场" },
    { code: "5000001", name: "麦当劳重庆解放碑餐厅", market: "西南市场" },
    { code: "5300001", name: "麦当劳昆明南屏街餐厅", market: "西南市场" },
  ]);

  var FIRST_STATUS = ["待验收", "待验收", "待验收", "待验收", "已验收", "已验收", "已验收", "已退回"];
  var FIRST_PROVIDER = [0, 1, 2, 3, 0, 0, 0, 0];

  var tasks = buildTasks();
  var logs = buildLogs();
  var listState = { page: 1, pageSize: 20, query: emptyQuery() };
  var logState = { page: 1, pageSize: 20, query: { start: "", end: "" } };
  var formState = { provider: "", codes: [], open: false };
  var deleteId = "";
  var cancelId = "";
  var importFile = null;
  var importSettled = false;
  var ready = false;

  function buildTasks() {
    var list = [];
    var statuses = ["待验收", "已验收", "已退回"];
    for (var i = 0; i < 36; i++) {
      var store = STORES[i % STORES.length];
      list.push({
        id: "IOT2026" + pad(275 - i, 6),
        code: store.code,
        name: store.name,
        market: store.market,
        status: i < 8 ? FIRST_STATUS[i] : statuses[i % 3],
        provider: PROVIDERS[i < 8 ? FIRST_PROVIDER[i] : i % PROVIDERS.length],
        creator: "P0013037_毛广斌",
        time: "2026-10-10 17:30:11",
      });
    }
    return list;
  }

  function buildLogs() {
    var list = [
      { message: "导入10条任务单数据", ok: true, time: "2026-10-10 12:04:37" },
      { message: "第2行服务商不存在!", ok: false, time: "2026-10-10 11:04:37" },
    ];
    for (var i = 2; i < 36; i++) {
      var ok = i % 2 === 0;
      list.push({
        message: ok ? "导入8条任务单数据" : "第" + ((i % 5) + 2) + "行服务商不存在!",
        ok: ok,
        time: logTime(i),
      });
    }
    return list;
  }

  function logTime(index) {
    var date = new Date(2026, 9, 10, 11, 4, 37);
    date.setMinutes(date.getMinutes() - index * 28);
    return formatDate(date);
  }

  function emptyQuery() {
    return { store: "", market: "", provider: "", status: "", start: "", end: "" };
  }

  function $(id) {
    return document.getElementById(id);
  }

  function pad(n, len) {
    var text = String(n);
    while (text.length < len) text = "0" + text;
    return text;
  }

  function formatDate(date) {
    return (
      date.getFullYear() +
      "-" +
      pad(date.getMonth() + 1, 2) +
      "-" +
      pad(date.getDate(), 2) +
      " " +
      pad(date.getHours(), 2) +
      ":" +
      pad(date.getMinutes(), 2) +
      ":" +
      pad(date.getSeconds(), 2)
    );
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function toast(message) {
    if (window.appShowToast) window.appShowToast(message);
  }

  function nextTaskNo() {
    var max = 275;
    tasks.forEach(function (task) {
      var num = Number(task.id.slice(7));
      if (num > max) max = num;
    });
    return "IOT2026" + pad(max + 1, 6);
  }

  function storeByCode(code) {
    for (var i = 0; i < FORM_STORES.length; i++) {
      if (FORM_STORES[i].code === code) return FORM_STORES[i];
    }
    return null;
  }

  function storesForMarket() {
    var market = $("direct-form-market") ? $("direct-form-market").value : "";
    if (!market) return [];
    return FORM_STORES.filter(function (store) {
      return store.market === market;
    });
  }

  function fillSelect(select, placeholder, values, labelOf) {
    var html = '<option value="">' + escapeHtml(placeholder) + "</option>";
    values.forEach(function (value) {
      var text = labelOf ? labelOf(value) : value;
      html += '<option value="' + escapeHtml(value.code || value) + '">' + escapeHtml(text) + "</option>";
    });
    select.innerHTML = html;
  }

  function matchedTask(task, query) {
    if (query.store && task.code !== query.store) return false;
    if (query.market && task.market !== query.market) return false;
    if (query.provider && task.provider !== query.provider) return false;
    if (query.status && task.status !== query.status) return false;
    var day = task.time.slice(0, 10);
    if (query.start && day < query.start) return false;
    if (query.end && day > query.end) return false;
    return true;
  }

  function filteredTasks() {
    return tasks.filter(function (task) {
      return matchedTask(task, listState.query);
    });
  }

  function filteredLogs() {
    return logs.filter(function (item) {
      var day = item.time.slice(0, 10);
      if (logState.query.start && day < logState.query.start) return false;
      if (logState.query.end && day > logState.query.end) return false;
      return true;
    });
  }

  function renderTasks() {
    var list = filteredTasks();
    var pages = Math.max(1, Math.ceil(list.length / listState.pageSize));
    if (listState.page > pages) listState.page = pages;
    var start = (listState.page - 1) * listState.pageSize;
    var rows = list.slice(start, start + listState.pageSize);
    var body = $("direct-order-body");
    if (!rows.length) {
      body.innerHTML = '<tr><td colspan="8" style="text-align:center;color:#999;padding:28px 0;">暂无任务单</td></tr>';
    } else {
      body.innerHTML = rows
        .map(function (task) {
          return (
            "<tr>" +
            "<td>" + escapeHtml(task.id) + "</td>" +
            "<td>" + escapeHtml(task.code) + "</td>" +
            '<td><span class="direct-name" title="' + escapeHtml(task.name) + '">' + escapeHtml(task.name) + "</span></td>" +
            "<td>" + escapeHtml(task.status) + "</td>" +
            "<td>" + escapeHtml(task.provider) + "</td>" +
            "<td>" + escapeHtml(task.creator) + "</td>" +
            "<td>" + escapeHtml(task.time) + "</td>" +
            '<td class="table-actions">' +
            (task.status === "已取消"
              ? ""
              : '<span class="link" data-direct-cancel="' + escapeHtml(task.id) + '">取消</span>') +
            '<span class="link link-danger" data-direct-delete="' + escapeHtml(task.id) + '">删除</span></td>' +
            "</tr>"
          );
        })
        .join("");
    }
    renderPager("direct-order-pagination", list.length, pages, listState, "task");
  }

  function renderLogs() {
    var list = filteredLogs();
    var pages = Math.max(1, Math.ceil(list.length / logState.pageSize));
    if (logState.page > pages) logState.page = pages;
    var start = (logState.page - 1) * logState.pageSize;
    var rows = list.slice(start, start + logState.pageSize);
    $("direct-log-list").innerHTML = rows.length
      ? rows
          .map(function (item) {
            return (
              '<div class="import-log-card">' +
              '<div class="import-log-top' + (item.ok ? "" : " is-fail") + '">' +
              '<span class="import-log-message">' + escapeHtml(item.message) + "</span>" +
              '<span class="import-log-status' + (item.ok ? "" : " is-fail") + '">' + (item.ok ? "导入成功" : "导入失败") + "</span>" +
              "</div>" +
              '<div class="import-log-time">' + escapeHtml(item.time) + "</div>" +
              "</div>"
            );
          })
          .join("")
      : '<div style="padding:28px 0;text-align:center;color:#999;">暂无导入记录</div>';
    renderPager("direct-log-pagination", list.length, pages, logState, "log");
  }

  function renderPager(hostId, total, pages, state, kind) {
    var nav = '<button type="button" class="page-btn" data-direct-page="' + kind + ':prev"' + (state.page <= 1 ? " disabled" : "") + ">&lt;</button>";
    var from = Math.max(1, state.page - 2);
    var to = Math.min(pages, from + 4);
    from = Math.max(1, to - 4);
    for (var i = from; i <= to; i++) {
      nav += '<button type="button" class="page-btn' + (i === state.page ? " active" : "") + '" data-direct-page="' + kind + ":" + i + '">' + i + "</button>";
    }
    nav += '<button type="button" class="page-btn" data-direct-page="' + kind + ':next"' + (state.page >= pages ? " disabled" : "") + ">&gt;</button>";
    var sizes = [20, 50, 100]
      .map(function (size) {
        return '<option value="' + size + '"' + (size === state.pageSize ? " selected" : "") + ">" + size + "</option>";
      })
      .join("");
    $(hostId).innerHTML =
      '<div class="pagination-info">总共 ' + total + " 条</div>" +
      '<div class="pagination-nav">' + nav + "</div>" +
      '<div class="pagination-extra"><select data-direct-size="' + kind + '" aria-label="每页条数">' +
      sizes +
      '</select><span>条/页</span><span>跳至</span><input class="page-jump-input" data-direct-jump="' +
      kind +
      '" value="' +
      state.page +
      '" aria-label="跳至页码" /><span>页</span></div>';
  }

  function renderPicker() {
    var market = $("direct-form-market").value;
    var pool = storesForMarket();
    var selected = pool.filter(function (store) {
      return formState.codes.indexOf(store.code) !== -1;
    });
    var tags = $("direct-store-tags");
    if (!selected.length) {
      tags.innerHTML = '<span class="store-picker-placeholder">' + (market ? "请选择餐厅" : "请先选择市场") + "</span>";
    } else {
      var html = selected.slice(0, 2).map(function (store) {
        return '<span class="tag">' + escapeHtml(store.name) + '<span class="direct-tag-x" data-code="' + store.code + '">×</span></span>';
      }).join("");
      if (selected.length > 2) html += '<span class="store-picker-more">+' + (selected.length - 2) + " ...</span>";
      tags.innerHTML = html;
    }
    $("direct-store-menu").innerHTML = pool.length
      ? pool.map(function (store) {
          var on = formState.codes.indexOf(store.code) !== -1;
          return '<div class="store-picker-option' + (on ? " is-on" : "") + '" data-code="' + store.code + '">' + store.code + " " + escapeHtml(store.name) + "</div>";
        }).join("")
      : '<div class="store-picker-option">请先选择市场</div>';
    $("direct-store-picker").classList.toggle("is-open", formState.open);
  }

  function resetForm() {
    formState.provider = "";
    formState.codes = [];
    formState.open = false;
    $("direct-form-provider").value = "";
    $("direct-form-market").value = "";
    $("direct-provider-error").textContent = "";
    $("direct-market-error").textContent = "";
    $("direct-store-error").textContent = "";
    renderPicker();
  }

  function openForm() {
    resetForm();
    window.BossApp.switchPage("ops-direct-order-form");
  }

  function submitForm() {
    var provider = $("direct-form-provider").value;
    var market = $("direct-form-market").value;
    $("direct-provider-error").textContent = provider ? "" : "请选择服务商";
    $("direct-market-error").textContent = market ? "" : "请选择市场";
    $("direct-store-error").textContent = formState.codes.length ? "" : "请选择餐厅";
    if (!provider || !market || !formState.codes.length) return;
    var created = formatDate(new Date());
    formState.codes.forEach(function (code) {
      var store = storeByCode(code);
      tasks.unshift({
        id: nextTaskNo(),
        code: store.code,
        name: store.name,
        market: store.market,
        status: "待验收",
        provider: provider,
        creator: "P0013037_毛广斌",
        time: created,
      });
    });
    var count = formState.codes.length;
    listState.page = 1;
    toast("已新增 " + count + " 条任务单");
    window.BossApp.switchPage("ops-direct-order");
  }

  function setImportHint(text, kind) {
    var hint = $("direct-import-hint");
    hint.textContent = text;
    hint.className = "direct-import-hint" + (kind ? " " + kind : "");
  }

  function openImport() {
    importFile = null;
    importSettled = false;
    $("direct-import-file").value = "";
    setImportHint("当前仅支持.xls .xlsx格式文件", "");
    $("direct-import-overlay").classList.add("open");
  }

  function closeImport() {
    $("direct-import-overlay").classList.remove("open");
  }

  function downloadTemplate() {
    var lines = ["餐厅号,餐厅名称,服务商名称"];
    STORES.slice(0, 2).forEach(function (store) {
      lines.push([store.code, store.name, PROVIDERS[1]].join(","));
    });
    var blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "application/vnd.ms-excel;charset=utf-8" });
    var link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "直营餐厅自主下单导入模板.xls";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () {
      URL.revokeObjectURL(link.href);
    }, 1000);
  }

  function parseCsv(text) {
    return text
      .replace(/^\uFEFF/, "")
      .split(/\r?\n/)
      .map(function (line) {
        return line.trim();
      })
      .filter(function (line) {
        return line;
      })
      .map(function (line) {
        return line.split(",").map(function (cell) {
          return cell.trim();
        });
      });
  }

  function addImportedTask(store, provider) {
    tasks.unshift({
      id: nextTaskNo(),
      code: store.code,
      name: store.name,
      market: store.market,
      status: "待验收",
      provider: provider,
      creator: "P0013037_毛广斌",
      time: formatDate(new Date()),
    });
  }

  function finishImport(ok, message, count) {
    logs.unshift({ message: message, ok: ok, time: formatDate(new Date()) });
    logState.page = 1;
    importSettled = true;
    setImportHint(message, ok ? "is-ok" : "is-error");
    if (ok) {
      listState.page = 1;
      renderTasks();
      toast("共导入" + count + "条任务单数据");
    }
    renderLogs();
  }

  function confirmImport() {
    if (importSettled) {
      closeImport();
      return;
    }
    if (!importFile) {
      setImportHint("请上传文件", "is-error");
      return;
    }
    var name = importFile.name.toLowerCase();
    if (!/\.(xls|xlsx|csv)$/.test(name)) {
      setImportHint("当前仅支持.xls .xlsx格式文件", "is-error");
      return;
    }
    if (name.endsWith(".xlsx")) {
      for (var i = 0; i < 10; i++) addImportedTask(STORES[i % STORES.length], PROVIDERS[1]);
      finishImport(true, "共导入10条任务单数据", 10);
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      var rows = parseCsv(String(reader.result || ""));
      if (rows.length <= 1) {
        finishImport(false, "没有可导入的任务单数据", 0);
        return;
      }
      var accepted = [];
      for (var r = 1; r < rows.length; r++) {
        var code = rows[r][0];
        var provider = rows[r][2] || rows[r][1];
        if (PROVIDERS.indexOf(provider) === -1) {
          finishImport(false, "第" + (r + 1) + "行服务商不存在!", 0);
          return;
        }
        var store = storeByCode(code);
        if (!store) {
          finishImport(false, "第" + (r + 1) + "行餐厅不存在!", 0);
          return;
        }
        accepted.push({ store: store, provider: provider });
      }
      accepted.forEach(function (item) {
        addImportedTask(item.store, item.provider);
      });
      finishImport(true, "共导入" + accepted.length + "条任务单数据", accepted.length);
    };
    reader.readAsText(importFile);
  }

  function openLog() {
    $("direct-log-overlay").classList.add("open");
    renderLogs();
  }

  function closeLog() {
    $("direct-log-overlay").classList.remove("open");
  }

  function openDelete(id) {
    deleteId = id;
    $("direct-delete-overlay").classList.add("open");
  }

  function closeDelete() {
    deleteId = "";
    $("direct-delete-overlay").classList.remove("open");
  }

  function confirmDelete() {
    tasks = tasks.filter(function (task) {
      return task.id !== deleteId;
    });
    closeDelete();
    renderTasks();
    toast("任务单已删除");
  }

  function openCancel(id) {
    cancelId = id;
    $("direct-cancel-overlay").classList.add("open");
  }

  function closeCancel() {
    cancelId = "";
    $("direct-cancel-overlay").classList.remove("open");
  }

  function confirmCancel() {
    tasks.forEach(function (task) {
      if (task.id === cancelId) task.status = "已取消";
    });
    closeCancel();
    renderTasks();
    toast("任务单已取消");
  }

  function readListQuery() {
    return {
      store: $("direct-filter-store").value,
      market: $("direct-filter-market").value,
      provider: $("direct-filter-provider").value,
      status: $("direct-filter-status").value,
      start: $("direct-filter-start").value,
      end: $("direct-filter-end").value,
    };
  }

  function writeListQuery(query) {
    $("direct-filter-store").value = query.store;
    $("direct-filter-market").value = query.market;
    $("direct-filter-provider").value = query.provider;
    $("direct-filter-status").value = query.status;
    $("direct-filter-start").value = query.start;
    $("direct-filter-end").value = query.end;
  }

  function onPagerClick(event) {
    var button = event.target.closest("[data-direct-page]");
    if (!button || button.disabled) return;
    var parts = button.getAttribute("data-direct-page").split(":");
    var kind = parts[0];
    var target = parts[1];
    var state = kind === "log" ? logState : listState;
    var total = kind === "log" ? filteredLogs().length : filteredTasks().length;
    var pages = Math.max(1, Math.ceil(total / state.pageSize));
    if (target === "prev") state.page = Math.max(1, state.page - 1);
    else if (target === "next") state.page = Math.min(pages, state.page + 1);
    else state.page = Number(target);
    if (kind === "log") renderLogs();
    else renderTasks();
  }

  function onPagerChange(event) {
    var size = event.target.getAttribute("data-direct-size");
    if (!size) return;
    var state = size === "log" ? logState : listState;
    state.pageSize = Number(event.target.value) || 20;
    state.page = 1;
    if (size === "log") renderLogs();
    else renderTasks();
  }

  function onPagerJump(event) {
    if (event.key !== "Enter") return;
    var kind = event.target.getAttribute("data-direct-jump");
    if (!kind) return;
    var state = kind === "log" ? logState : listState;
    var total = kind === "log" ? filteredLogs().length : filteredTasks().length;
    var pages = Math.max(1, Math.ceil(total / state.pageSize));
    var page = Number(event.target.value);
    if (!page) return;
    state.page = Math.min(pages, Math.max(1, page));
    if (kind === "log") renderLogs();
    else renderTasks();
  }

  function bind() {
    fillSelect($("direct-filter-store"), "请输入餐厅编号/名称", STORES, function (store) {
      return store.code + " " + store.name;
    });
    fillSelect($("direct-filter-provider"), "请选择服务商", PROVIDERS);
    fillSelect($("direct-form-provider"), "请选择服务商", PROVIDERS);

    $("btn-direct-search").addEventListener("click", function () {
      listState.query = readListQuery();
      listState.page = 1;
      renderTasks();
    });
    $("btn-direct-reset").addEventListener("click", function () {
      listState.query = emptyQuery();
      listState.page = 1;
      writeListQuery(listState.query);
      renderTasks();
    });
    $("btn-direct-add").addEventListener("click", openForm);
    $("btn-direct-import").addEventListener("click", openImport);
    $("btn-direct-import-log").addEventListener("click", openLog);
    $("btn-direct-template").addEventListener("click", downloadTemplate);
    $("btn-direct-upload").addEventListener("click", function () {
      $("direct-import-file").click();
    });
    $("direct-import-file").addEventListener("change", function () {
      importFile = this.files && this.files[0] ? this.files[0] : null;
      importSettled = false;
      setImportHint(importFile ? "已选择 " + importFile.name : "当前仅支持.xls .xlsx格式文件", "");
    });
    $("btn-direct-import-ok").addEventListener("click", confirmImport);
    $("btn-direct-import-cancel").addEventListener("click", closeImport);
    $("direct-import-close").addEventListener("click", closeImport);
    $("direct-import-overlay").addEventListener("click", function (event) {
      if (event.target === this) closeImport();
    });
    $("btn-direct-log-search").addEventListener("click", function () {
      logState.query = { start: $("direct-log-start").value, end: $("direct-log-end").value };
      logState.page = 1;
      renderLogs();
    });
    $("btn-direct-log-reset").addEventListener("click", function () {
      logState.query = { start: "", end: "" };
      logState.page = 1;
      $("direct-log-start").value = "";
      $("direct-log-end").value = "";
      renderLogs();
    });
    $("direct-log-close").addEventListener("click", closeLog);
    $("direct-log-overlay").addEventListener("click", function (event) {
      if (event.target === this) closeLog();
    });
    $("btn-direct-delete-ok").addEventListener("click", confirmDelete);
    $("btn-direct-delete-cancel").addEventListener("click", closeDelete);
    $("direct-delete-close").addEventListener("click", closeDelete);
    $("direct-delete-overlay").addEventListener("click", function (event) {
      if (event.target === this) closeDelete();
    });
    $("btn-direct-cancel-ok").addEventListener("click", confirmCancel);
    $("btn-direct-cancel-dismiss").addEventListener("click", closeCancel);
    $("direct-cancel-close").addEventListener("click", closeCancel);
    $("direct-cancel-overlay").addEventListener("click", function (event) {
      if (event.target === this) closeCancel();
    });
    $("direct-order-body").addEventListener("click", function (event) {
      var cancelLink = event.target.closest("[data-direct-cancel]");
      if (cancelLink) {
        openCancel(cancelLink.getAttribute("data-direct-cancel"));
        return;
      }
      var link = event.target.closest("[data-direct-delete]");
      if (!link) return;
      openDelete(link.getAttribute("data-direct-delete"));
    });
    document.addEventListener("click", onPagerClick);
    document.addEventListener("change", onPagerChange);
    document.addEventListener("keydown", onPagerJump);

    $("direct-form-market").addEventListener("change", function () {
      formState.codes = [];
      formState.open = false;
      $("direct-market-error").textContent = "";
      $("direct-store-error").textContent = "";
      renderPicker();
    });
    $("direct-store-picker").addEventListener("click", function (event) {
      var remove = event.target.closest(".direct-tag-x");
      if (remove) {
        event.stopPropagation();
        formState.codes = formState.codes.filter(function (code) {
          return code !== remove.getAttribute("data-code");
        });
        renderPicker();
        return;
      }
      if (!$("direct-form-market").value) {
        $("direct-market-error").textContent = "请选择市场";
        return;
      }
      var option = event.target.closest(".store-picker-option");
      if (option) {
        event.stopPropagation();
        var code = option.getAttribute("data-code");
        if (!code) return;
        var index = formState.codes.indexOf(code);
        if (index === -1) formState.codes.push(code);
        else formState.codes.splice(index, 1);
        $("direct-store-error").textContent = "";
        renderPicker();
        return;
      }
      formState.open = !formState.open;
      renderPicker();
    });
    document.addEventListener("click", function (event) {
      if (!$("direct-store-picker") || $("direct-store-picker").contains(event.target)) return;
      if (!formState.open) return;
      formState.open = false;
      renderPicker();
    });
    $("btn-direct-form-ok").addEventListener("click", submitForm);
    $("btn-direct-form-cancel").addEventListener("click", function () {
      window.BossApp.switchPage("ops-direct-order");
    });
    ready = true;
  }

  window.OpsDirectOrder = {
    init: function (pageId) {
      if (!ready) bind();
      if (pageId === "ops-direct-order-form") {
        renderPicker();
        return;
      }
      renderTasks();
    },
  };
})();
