(function (global) {
  "use strict";

  var items = [
    {
      id: "OP000000001",
      name: "工控机离线监测",
      deviceCategory: "工控机",
      opsType: "离线",
      triggerMinutes: 15,
      selfCheck: true,
      repeatAlert: true,
      repeatMinutes: 120,
      enabled: true,
    },
    {
      id: "OP000000002",
      name: "冰箱数据中断",
      deviceCategory: "冰箱",
      opsType: "离线",
      triggerMinutes: 30,
      selfCheck: false,
      repeatAlert: true,
      repeatMinutes: 60,
      enabled: true,
    },
    {
      id: "OP000000003",
      name: "冷库长时间无数据",
      deviceCategory: "冷库",
      opsType: "离线",
      triggerMinutes: 45,
      selfCheck: true,
      repeatAlert: false,
      repeatMinutes: null,
      enabled: true,
    },
    {
      id: "OP000000004",
      name: "空调离线预警",
      deviceCategory: "空调",
      opsType: "离线",
      triggerMinutes: 20,
      selfCheck: false,
      repeatAlert: false,
      repeatMinutes: null,
      enabled: false,
    },
    {
      id: "OP000000005",
      name: "水表上报异常",
      deviceCategory: "水表",
      opsType: "离线",
      triggerMinutes: 60,
      selfCheck: true,
      repeatAlert: true,
      repeatMinutes: 180,
      enabled: true,
    },
    {
      id: "OP000000006",
      name: "电表长时间离线",
      deviceCategory: "电表",
      opsType: "离线",
      triggerMinutes: 45,
      selfCheck: false,
      repeatAlert: true,
      repeatMinutes: 120,
      enabled: true,
    },
  ];

  var filtered = items.slice();
  var formMode = "create";

  function $(id) {
    return document.getElementById(id);
  }

  function navigate(pageId) {
    if (global.BossApp && global.BossApp.switchPage) {
      global.BossApp.switchPage(pageId);
    }
  }

  function showToast(msg) {
    if (global.appShowToast) {
      global.appShowToast(msg);
      return;
    }
    var el = $("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    setTimeout(function () {
      el.classList.remove("show");
    }, 2200);
  }

  function triggerText(minutes) {
    return minutes + " 分钟数据未上报";
  }

  function yesNoText(val) {
    return val ? "是" : "否";
  }

  function repeatText(item) {
    if (!item.repeatAlert) return "—";
    return item.repeatMinutes + " 分钟";
  }

  function statusHtml(enabled) {
    return enabled
      ? '<span class="status-dot status-enabled">启用中</span>'
      : '<span class="status-dot status-disabled">已禁用</span>';
  }

  function renderTable() {
    var tbody = $("ops-items-table-body");
    var info = $("ops-items-pagination-info");
    if (!tbody) return;

    tbody.innerHTML = filtered
      .map(function (row) {
        var toggleLabel = row.enabled ? "禁用" : "启用";
        var toggleClass = row.enabled ? "link-danger" : "";
        return (
          "<tr>" +
          "<td>" +
          row.id +
          "</td>" +
          "<td>" +
          row.name +
          "</td>" +
          "<td>" +
          row.deviceCategory +
          "</td>" +
          "<td>" +
          row.opsType +
          "</td>" +
          "<td>" +
          triggerText(row.triggerMinutes) +
          "</td>" +
          "<td>" +
          yesNoText(row.selfCheck) +
          "</td>" +
          "<td>" +
          yesNoText(row.repeatAlert) +
          "</td>" +
          "<td>" +
          repeatText(row) +
          "</td>" +
          "<td>" +
          statusHtml(row.enabled) +
          "</td>" +
          '<td class="table-actions">' +
          '<a class="link ' +
          toggleClass +
          '" data-ops-action="toggle" data-id="' +
          row.id +
          '">' +
          toggleLabel +
          "</a>" +
          '<a class="link" data-ops-action="edit" data-id="' +
          row.id +
          '">编辑</a>' +
          '<a class="link" data-ops-action="detail" data-id="' +
          row.id +
          '">详情</a>' +
          '<a class="link link-danger" data-ops-action="delete" data-id="' +
          row.id +
          '">删除</a>' +
          "</td></tr>"
        );
      })
      .join("");

    if (info) {
      info.textContent = "共 " + filtered.length + " 条，当前显示 1–" + filtered.length + " 条";
    }
  }

  function findItem(id) {
    return items.filter(function (r) {
      return r.id === id;
    })[0];
  }

  function applyFilter() {
    var name = ($("filter-ops-item-name") && $("filter-ops-item-name").value.trim()) || "";
    var cat = ($("filter-ops-device-cat") && $("filter-ops-device-cat").value) || "";
    var type = ($("filter-ops-type") && $("filter-ops-type").value) || "";
    var status = ($("filter-ops-item-status") && $("filter-ops-item-status").value) || "";

    filtered = items.filter(function (r) {
      if (name && r.name.indexOf(name) === -1 && r.id.indexOf(name) === -1) return false;
      if (cat && r.deviceCategory !== cat) return false;
      if (type && r.opsType !== type) return false;
      if (status === "enabled" && !r.enabled) return false;
      if (status === "disabled" && r.enabled) return false;
      return true;
    });
    renderTable();
    showToast("已查询，共 " + filtered.length + " 条");
  }

  function resetFilter() {
    ["filter-ops-item-name", "filter-ops-device-cat", "filter-ops-type", "filter-ops-item-status"].forEach(
      function (id) {
        var el = $(id);
        if (el) el.value = "";
      }
    );
    filtered = items.slice();
    renderTable();
    showToast("已重置筛选");
  }

  function syncRepeatFieldVisibility() {
    var repeat = $("ops-item-repeat");
    var wrap = $("ops-item-repeat-wrap");
    if (!repeat || !wrap) return;
    wrap.classList.toggle("is-hidden", repeat.value !== "yes");
  }

  function openFormPage(mode, item) {
    formMode = mode;
    var titleEl = $("ops-item-form-title");
    if (titleEl) titleEl.textContent = mode === "create" ? "新建运维项" : "编辑运维项";

    if (global.BossApp && global.BossApp.setPageBreadcrumb) {
      global.BossApp.setPageBreadcrumb(
        "ops-item-form",
        mode === "create"
          ? ["门店中心", "IoT管理平台", "运维管理", "运维项管理", "新建运维项"]
          : ["门店中心", "IoT管理平台", "运维管理", "运维项管理", "编辑运维项"]
      );
    }

    $("ops-item-edit-id").value = item ? item.id : "";
    $("ops-item-name").value = item ? item.name : "";
    $("ops-item-device-cat").value = item ? item.deviceCategory : "";
    $("ops-item-ops-type").value = item ? item.opsType : "离线";
    $("ops-item-trigger-min").value = item ? item.triggerMinutes : 30;
    $("ops-item-self-check").value = item && item.selfCheck ? "yes" : "no";
    $("ops-item-repeat").value = item && item.repeatAlert ? "yes" : "no";
    $("ops-item-repeat-min").value = item && item.repeatMinutes ? item.repeatMinutes : 60;
    syncRepeatFieldVisibility();
    navigate("ops-item-form");
  }

  function validateForm() {
    var name = $("ops-item-name").value.trim();
    var cat = $("ops-item-device-cat").value;
    var triggerMin = parseInt($("ops-item-trigger-min").value, 10);
    var repeat = $("ops-item-repeat").value === "yes";
    var repeatMin = parseInt($("ops-item-repeat-min").value, 10);

    if (!name) {
      showToast("请填写运维项名称");
      return null;
    }
    if (!cat) {
      showToast("请选择设备品类");
      return null;
    }
    if (!triggerMin || triggerMin < 1) {
      showToast("触发规则需为大于 0 的分钟数");
      return null;
    }
    if (repeat && (!repeatMin || repeatMin < 1)) {
      showToast("请填写重复预警时间（分钟）");
      return null;
    }

    return {
      name: name,
      deviceCategory: cat,
      opsType: $("ops-item-ops-type").value || "离线",
      triggerMinutes: triggerMin,
      selfCheck: $("ops-item-self-check").value === "yes",
      repeatAlert: repeat,
      repeatMinutes: repeat ? repeatMin : null,
    };
  }

  function submitForm() {
    var payload = validateForm();
    if (!payload) return;

    if (formMode === "create") {
      var newId = "OP" + String(1000000000 + items.length + 1).slice(-9);
      items.unshift(
        Object.assign(
          {
            id: newId,
            enabled: true,
          },
          payload
        )
      );
      showToast("已新增运维项：" + payload.name);
    } else {
      var editId = $("ops-item-edit-id").value;
      var row = findItem(editId);
      if (!row) return;
      Object.assign(row, payload);
      showToast("已更新运维项：" + payload.name);
    }

    applyFilterSilent();
    navigate("ops-item-manage");
  }

  function applyFilterSilent() {
    var name = ($("filter-ops-item-name") && $("filter-ops-item-name").value.trim()) || "";
    var cat = ($("filter-ops-device-cat") && $("filter-ops-device-cat").value) || "";
    var type = ($("filter-ops-type") && $("filter-ops-type").value) || "";
    var status = ($("filter-ops-item-status") && $("filter-ops-item-status").value) || "";
    filtered = items.filter(function (r) {
      if (name && r.name.indexOf(name) === -1 && r.id.indexOf(name) === -1) return false;
      if (cat && r.deviceCategory !== cat) return false;
      if (type && r.opsType !== type) return false;
      if (status === "enabled" && !r.enabled) return false;
      if (status === "disabled" && r.enabled) return false;
      return true;
    });
    renderTable();
  }

  function openDetail(item) {
    var overlay = $("detail-modal");
    var body = $("detail-modal-body");
    var title = $("detail-modal-title");
    if (!overlay || !body || !item) return;
    if (title) title.textContent = "运维项详情";
    body.innerHTML =
      '<dl class="detail-dl">' +
      "<dt>运维项编号</dt><dd>" +
      item.id +
      "</dd>" +
      "<dt>运维项名称</dt><dd>" +
      item.name +
      "</dd>" +
      "<dt>设备品类</dt><dd>" +
      item.deviceCategory +
      "</dd>" +
      "<dt>运维分类</dt><dd>" +
      item.opsType +
      "</dd>" +
      "<dt>触发规则</dt><dd>" +
      triggerText(item.triggerMinutes) +
      "</dd>" +
      "<dt>是否自检</dt><dd>" +
      yesNoText(item.selfCheck) +
      "</dd>" +
      "<dt>重复预警</dt><dd>" +
      yesNoText(item.repeatAlert) +
      "</dd>" +
      "<dt>重复预警时间</dt><dd>" +
      (item.repeatAlert ? item.repeatMinutes + " 分钟内不重复推送" : "—") +
      "</dd>" +
      "<dt>状态</dt><dd>" +
      (item.enabled ? "启用中" : "已禁用") +
      "</dd></dl>";
    overlay.classList.add("open");
  }

  function bindEvents() {
    if (document.body.dataset.opsItemBound === "1") return;

    document.addEventListener("click", function (e) {
      if (e.target.id === "btn-search-ops-items") {
        applyFilter();
        return;
      }
      if (e.target.id === "btn-reset-ops-items") {
        resetFilter();
        return;
      }
      if (e.target.id === "btn-add-ops-item") {
        openFormPage("create");
        return;
      }
      if (e.target.id === "ops-item-form-cancel") {
        navigate("ops-item-manage");
        return;
      }
      if (e.target.id === "ops-item-form-submit") {
        submitForm();
        return;
      }

      var link = e.target.closest("[data-ops-action]");
      if (!link) return;
      var id = link.dataset.id;
      var item = findItem(id);
      if (!item) return;
      var action = link.dataset.opsAction;
      if (action === "toggle") {
        item.enabled = !item.enabled;
        applyFilterSilent();
        showToast(item.enabled ? "已启用" : "已禁用");
      } else if (action === "edit") {
        openFormPage("edit", item);
      } else if (action === "detail") {
        openDetail(item);
      } else if (action === "delete") {
        if (!confirm("确定删除运维项「" + item.name + "」吗？")) return;
        items = items.filter(function (r) {
          return r.id !== id;
        });
        applyFilterSilent();
        showToast("已删除");
      }
    });

    var repeatSelect = $("ops-item-repeat");
    if (repeatSelect) {
      repeatSelect.addEventListener("change", syncRepeatFieldVisibility);
    }

    document.body.dataset.opsItemBound = "1";
  }

  function init() {
    bindEvents();
    renderTable();
  }

  global.OpsItemManage = {
    init: init,
    renderTable: renderTable,
  };
})(window);
