(function () {
  "use strict";

  var PAGE_META = {
    home: { title: "首页", breadcrumb: ["首页"] },
    "device-list": { title: "设备列表", breadcrumb: ["门店中心", "设备列表"] },
    "anomaly-records": { title: "异常记录", breadcrumb: ["门店中心", "设备数据监测", "异常记录"] },
    "alarm-rules": { title: "预警规则配置", breadcrumb: ["门店中心", "IoT管理平台", "预警规则配置"] },
    "alarm-rule-form": { title: "预警规则配置", breadcrumb: ["门店中心", "报警管理", "新建规则"] },
    "ops-overview": {
      title: "餐厅运维看板",
      breadcrumb: ["门店中心", "IoT管理平台", "运维管理", "餐厅运维看板"],
    },
    "ops-overview-plan": {
      title: "餐厅运维看板（新方案）",
      breadcrumb: ["门店中心", "IoT管理平台", "运维管理", "餐厅运维看板（新方案）"],
    },
    "ops-direct-order": {
      title: "直营餐厅自主下单",
      breadcrumb: ["门店中心", "IoT管理平台", "运维管理", "直营餐厅自主下单"],
    },
    "ops-direct-order-form": {
      title: "新增任务单",
      breadcrumb: ["门店中心", "IoT管理平台", "运维管理", "直营餐厅自主下单", "新增任务单"],
    },
    "ops-offline-records": {
      title: "离线设备记录",
      breadcrumb: ["门店中心", "IoT管理平台", "运维管理", "离线设备记录"],
    },
    "ops-item-manage": {
      title: "运维项管理",
      breadcrumb: ["门店中心", "IoT管理平台", "运维管理", "运维项管理"],
    },
    "ops-item-form": {
      title: "运维项管理",
      breadcrumb: ["门店中心", "IoT管理平台", "运维管理", "运维项管理", "新建运维项"],
    },
    "ops-work-order": {
      title: "运维工单",
      breadcrumb: ["门店中心", "IoT管理平台", "运维管理", "运维工单"],
    },
    "ops-work-order-detail": {
      title: "运维工单",
      breadcrumb: ["门店中心", "IoT管理平台", "运维管理", "运维工单", "工单详情"],
    },
  };

  function formParentPageId(pageId) {
    if (pageId === "alarm-rule-form") return "alarm-rules";
    if (pageId === "ops-item-form") return "ops-item-manage";
    if (pageId === "ops-work-order-detail") return "ops-work-order";
    if (pageId === "ops-direct-order-form") return "ops-direct-order";
    return pageId;
  }

  var scrollCache = {};
  var openTabs = ["home", "device-list", "anomaly-records", "alarm-rules", "ops-offline-records"];
  var activePageId = "ops-offline-records";

  var rulesData = [
    {
      id: "RG000000002",
      name: "冷库温度过高",
      category: "冷库",
      scene: "温度异常",
      app: "数字化食安",
      enabled: true,
      user: "张三",
      time: "2024-07-09 22:01:57",
    },
    {
      id: "RG000000003",
      name: "冰箱温度过高",
      category: "冰箱",
      scene: "温度异常",
      app: "数字化食安",
      enabled: true,
      user: "张三",
      time: "2024-07-09 22:01:57",
    },
    {
      id: "RG000000004",
      name: "冰箱温度过低",
      category: "冰箱",
      scene: "温度异常",
      app: "数字化食安",
      enabled: true,
      user: "张三",
      time: "2024-07-09 22:01:57",
    },
    {
      id: "RG000000005",
      name: "冰箱电量过低",
      category: "冰箱",
      scene: "电量不足",
      app: "数字化食安",
      enabled: true,
      user: "张三",
      time: "2024-07-09 22:01:57",
    },
    {
      id: "RG000000006",
      name: "冰箱无数据",
      category: "冰箱",
      scene: "无数据",
      app: "数字化食安",
      enabled: false,
      user: "张三",
      time: "2024-07-09 22:01:57",
    },
    {
      id: "RG000000007",
      name: "空调温度过高",
      category: "空调",
      scene: "温度异常",
      app: "数字化食安",
      enabled: true,
      user: "李四",
      time: "2024-07-08 15:30:12",
    },
    {
      id: "RG000000008",
      name: "水表流量异常",
      category: "水表",
      scene: "流量异常",
      app: "数字化食安",
      enabled: true,
      user: "王五",
      time: "2024-07-07 09:12:44",
    },
    {
      id: "RG000000009",
      name: "电表离线",
      category: "电表",
      scene: "无数据",
      app: "数字化食安",
      enabled: false,
      user: "赵六",
      time: "2024-07-06 18:45:33",
    },
    {
      id: "RG000000010",
      name: "冷库门未关",
      category: "冷库",
      scene: "门磁异常",
      app: "数字化食安",
      enabled: true,
      user: "张三",
      time: "2024-07-05 11:20:00",
    },
  ];

  var filteredRules = rulesData.slice();
  var formMode = "create";
  var editingRuleId = null;

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }

  function $$(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  function showToast(msg) {
    var el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () {
      el.classList.remove("show");
    }, 2200);
  }

  window.appShowToast = showToast;

  function getViewport() {
    return $(".content-viewport");
  }

  function saveScroll(pageId) {
    var vp = getViewport();
    if (vp) scrollCache[pageId] = vp.scrollTop;
  }

  function restoreScroll(pageId) {
    var vp = getViewport();
    if (vp) vp.scrollTop = scrollCache[pageId] || 0;
  }

  function renderBreadcrumb(pageId) {
    var meta = PAGE_META[pageId];
    if (!meta) return;
    var pane = $('.content-pane[data-page-id="' + pageId + '"]');
    if (!pane) return;
    var bc = $(".breadcrumb", pane);
    if (!bc) return;
    bc.innerHTML = meta.breadcrumb
      .map(function (part, i, arr) {
        if (i === arr.length - 1) return "<span>" + part + "</span>";
        return "<span>" + part + '</span><span class="sep">/</span>';
      })
      .join("");
  }

  function tabActiveId() {
    if (activePageId === "ops-direct-order-form") return activePageId;
    return formParentPageId(activePageId);
  }

  function renderTabs() {
    var wrap = $("#tabs-wrap");
    if (!wrap) return;
    wrap.innerHTML = "";
    var activeTab = tabActiveId();
    openTabs.forEach(function (id) {
      var meta = PAGE_META[id];
      if (!meta) return;
      var tab = document.createElement("div");
      tab.className = "tab" + (id === activeTab ? " active" : "");
      tab.dataset.pageId = id;
      tab.innerHTML =
        '<span class="tab-label">' +
        meta.title +
        '</span><span class="tab-close" data-close="' +
        id +
        '" title="关闭">×</span>';
      wrap.appendChild(tab);
    });
  }

  function switchPage(pageId, options) {
    options = options || {};
    if (!PAGE_META[pageId]) return;

    if (activePageId && activePageId !== pageId) saveScroll(activePageId);

    if (
      pageId !== "alarm-rule-form" &&
      pageId !== "ops-item-form" &&
      pageId !== "ops-work-order-detail" &&
      openTabs.indexOf(pageId) === -1
    ) {
      openTabs.push(pageId);
    }

    activePageId = pageId;
    $$(".content-pane").forEach(function (pane) {
      pane.classList.toggle("is-active", pane.dataset.pageId === pageId);
    });

    var menuActive = formParentPageId(pageId);
    $$(".menu-entry[data-page]").forEach(function (item) {
      item.classList.toggle("active", item.dataset.page === menuActive);
    });

    renderTabs();
    renderBreadcrumb(pageId);

    if (pageId === "alarm-rules" && !options.skipTable) {
      renderRulesTable();
    }

    syncFormFooters();

    if (pageId === "ops-overview" && window.OpsOverview) {
      requestAnimationFrame(function () {
        window.OpsOverview.init();
        window.OpsOverview.resize();
        requestAnimationFrame(function () {
          window.OpsOverview.resize();
        });
      });
    }

    if (pageId === "ops-overview-plan" && window.OpsOverviewPlan) {
      requestAnimationFrame(function () {
        window.OpsOverviewPlan.init();
        window.OpsOverviewPlan.resize();
        requestAnimationFrame(function () {
          window.OpsOverviewPlan.resize();
        });
        setTimeout(function () {
          if (activePageId === "ops-overview-plan" && window.OpsOverviewPlan) {
            window.OpsOverviewPlan.resize();
          }
        }, 500);
      });
    }

    if (pageId === "ops-offline-records" && window.OpsOfflineRecords) {
      window.OpsOfflineRecords.init();
    }

    if ((pageId === "ops-direct-order" || pageId === "ops-direct-order-form") && window.OpsDirectOrder) {
      window.OpsDirectOrder.init(pageId);
    }

    if (pageId === "ops-item-manage" && window.OpsItemManage) {
      window.OpsItemManage.init();
    }

    if (pageId === "ops-work-order" && window.OpsWorkOrder) {
      window.OpsWorkOrder.init();
    }

    if (pageId === "ops-work-order-detail" && window.OpsWorkOrder) {
      window.OpsWorkOrder.renderDetail();
    }

    requestAnimationFrame(function () {
      restoreScroll(pageId);
    });
  }

  function closeTab(pageId) {
    if (pageId === "home") return;
    var idx = openTabs.indexOf(pageId);
    if (idx === -1) return;
    openTabs.splice(idx, 1);
    if (activePageId === pageId) {
      var next = openTabs[Math.max(0, idx - 1)] || "home";
      switchPage(next);
    } else {
      renderTabs();
    }
  }

  function statusHtml(enabled) {
    return enabled
      ? '<span class="status-dot status-enabled">启用中</span>'
      : '<span class="status-dot status-disabled">已禁用</span>';
  }

  function renderRulesTable() {
    var tbody = $("#rules-table-body");
    if (!tbody) return;
    tbody.innerHTML = filteredRules
      .map(function (row) {
        var toggleLabel = row.enabled ? "禁用" : "启用";
        var toggleClass = row.enabled ? "link-danger" : "";
        return (
          "<tr data-id=\"" +
          row.id +
          '">' +
          "<td>" +
          row.id +
          "</td>" +
          "<td>" +
          row.name +
          "</td>" +
          "<td>" +
          row.category +
          "</td>" +
          "<td>" +
          row.scene +
          "</td>" +
          "<td>" +
          row.app +
          "</td>" +
          "<td>" +
          statusHtml(row.enabled) +
          "</td>" +
          "<td>" +
          row.user +
          "</td>" +
          "<td>" +
          row.time +
          "</td>" +
          '<td class="table-actions">' +
          '<a class="link ' +
          toggleClass +
          '" data-action="toggle" data-id="' +
          row.id +
          '">' +
          toggleLabel +
          "</a>" +
          '<a class="link" data-action="edit" data-id="' +
          row.id +
          '">编辑</a>' +
          '<a class="link" data-action="detail" data-id="' +
          row.id +
          '">详情</a>' +
          "</td></tr>"
        );
      })
      .join("");
  }

  function applyFilters() {
    var name = ($("#filter-rule-name") && $("#filter-rule-name").value.trim()) || "";
    var cat = ($("#filter-category") && $("#filter-category").value) || "";
    var scene = ($("#filter-scene") && $("#filter-scene").value) || "";
    var status = ($("#filter-status") && $("#filter-status").value) || "";

    filteredRules = rulesData.filter(function (r) {
      if (name && r.name.indexOf(name) === -1 && r.id.indexOf(name) === -1) return false;
      if (cat && r.category !== cat) return false;
      if (scene && r.scene !== scene) return false;
      if (status === "enabled" && !r.enabled) return false;
      if (status === "disabled" && r.enabled) return false;
      return true;
    });
    renderRulesTable();
    showToast("已查询，共 " + filteredRules.length + " 条");
  }

  function resetFilters() {
    ["filter-rule-name", "filter-category", "filter-scene", "filter-status"].forEach(function (id) {
      var el = $("#" + id);
      if (el) el.value = "";
    });
    filteredRules = rulesData.slice();
    renderRulesTable();
    showToast("已重置筛选");
  }

  function findRule(id) {
    return rulesData.filter(function (r) {
      return r.id === id;
    })[0];
  }

  function openForm(mode, rule) {
    formMode = mode;
    editingRuleId = rule ? rule.id : null;
    var titleEl = $("#form-page-title");
    var nameInput = $("#form-rule-name");
    if (titleEl) {
      titleEl.textContent = mode === "create" ? "新建规则" : "编辑规则";
    }
    PAGE_META["alarm-rule-form"].breadcrumb =
      mode === "create"
        ? ["门店中心", "报警管理", "新建规则"]
        : ["门店中心", "报警管理", "编辑规则"];

    if (nameInput) {
      nameInput.value = rule ? rule.name : "冷库顶库温度过高";
    }
    updateLogicHint();

    switchPage("alarm-rule-form");
  }

  function syncFormFooters() {
    var alarmFooter = $("#form-footer");
    var opsFooter = $("#ops-item-form-footer");
    if (alarmFooter) alarmFooter.style.display = activePageId === "alarm-rule-form" ? "flex" : "none";
    if (opsFooter) opsFooter.style.display = activePageId === "ops-item-form" ? "flex" : "none";
  }

  function openDetailModal(rule) {
    var overlay = $("#detail-modal");
    var body = $("#detail-modal-body");
    if (!overlay || !body || !rule) return;
    body.innerHTML =
      '<dl class="detail-dl">' +
      "<dt>规则编号</dt><dd>" +
      rule.id +
      "</dd>" +
      "<dt>规则名称</dt><dd>" +
      rule.name +
      "</dd>" +
      "<dt>适用设备品类</dt><dd>" +
      rule.category +
      "</dd>" +
      "<dt>报警场景</dt><dd>" +
      rule.scene +
      "</dd>" +
      "<dt>所属应用</dt><dd>" +
      rule.app +
      "</dd>" +
      "<dt>状态</dt><dd>" +
      (rule.enabled ? "启用中" : "已禁用") +
      "</dd>" +
      "<dt>监控说明</dt><dd>预测食品中心温度大于 0℃，并持续 30 分钟以上时，触发中等告警</dd>" +
      "<dt>推送方式</dt><dd>下个营业日通知：指定时长后现推送继续监控</dd>" +
      "<dt>通知对象</dt><dd>IoT项目组团队（角色）</dd>" +
      "</dl>";
    overlay.classList.add("open");
  }

  function closeDetailModal() {
    var overlay = $("#detail-modal");
    if (overlay) overlay.classList.remove("open");
  }

  function submitForm() {
    var name = ($("#form-rule-name") && $("#form-rule-name").value.trim()) || "未命名规则";
    if (formMode === "create") {
      var newId = "RG" + String(1000000000 + rulesData.length + 1).slice(-9);
      rulesData.unshift({
        id: newId,
        name: name,
        category: "冷库",
        scene: "温度异常",
        app: "数字化食安",
        enabled: true,
        user: "当前用户",
        time: formatNow(),
      });
      filteredRules = rulesData.slice();
      showToast("规则已提交：" + name);
    } else if (editingRuleId) {
      var rule = findRule(editingRuleId);
      if (rule) {
        rule.name = name;
        rule.time = formatNow();
        rule.user = "当前用户";
      }
      showToast("规则已更新：" + name);
    }
    switchPage("alarm-rules");
    renderRulesTable();
  }

  function formatNow() {
    var d = new Date();
    function pad(n) {
      return n < 10 ? "0" + n : "" + n;
    }
    return (
      d.getFullYear() +
      "-" +
      pad(d.getMonth() + 1) +
      "-" +
      pad(d.getDate()) +
      " " +
      pad(d.getHours()) +
      ":" +
      pad(d.getMinutes()) +
      ":" +
      pad(d.getSeconds())
    );
  }

  function updateLogicHint() {
    var hint = $("#form-logic-hint");
    var valEl = $("#form-threshold-value");
    var opEl = $("#form-threshold-op");
    var durEl = $("#form-duration");
    var lvlEl = $("#form-alarm-level");
    if (!hint) return;
    var val = (valEl && valEl.value) || "8";
    var op = (opEl && opEl.value) || "大于";
    var dur = (durEl && durEl.value) || "60分钟";
    var lvl = (lvlEl && lvlEl.value) || "中等";
    hint.innerHTML =
      "<strong>逻辑1：</strong>食品中心温度" + op + " " + val + "℃，并持续 " + dur + " 以上时，触发" + lvl + "告警";
  }

  function bindEvents() {
    ["form-threshold-value", "form-threshold-op", "form-duration", "form-alarm-level"].forEach(function (id) {
      var el = $("#" + id);
      if (el) {
        el.addEventListener("input", updateLogicHint);
        el.addEventListener("change", updateLogicHint);
      }
    });

    document.addEventListener("click", function (e) {
      var tagRemove = e.target.closest(".tag-remove");
      if (tagRemove) {
        var tag = tagRemove.closest(".tag");
        if (tag) tag.remove();
        showToast("已移除标签（原型演示）");
      }
    });
    document.addEventListener("click", function (e) {
      var branchTrigger = e.target.closest(".menu-branch-trigger");
      if (branchTrigger) {
        var branch = branchTrigger.closest(".menu-branch");
        if (!branch || !branch.classList.contains("menu-live")) return;
        var open = branch.classList.toggle("is-open");
        branch.classList.toggle("is-collapsed", !open);
        branchTrigger.setAttribute("aria-expanded", open ? "true" : "false");
        return;
      }

      var menuItem = e.target.closest(".menu-entry[data-page]");
      if (menuItem) {
        switchPage(menuItem.dataset.page);
        return;
      }

      var menuLeaf = e.target.closest(".menu-entry.menu-leaf");
      if (menuLeaf && !menuLeaf.dataset.page) {
        if (menuLeaf.classList.contains("menu-external")) {
          showToast("外部链接（原型未配置跳转）");
        } else {
          showToast("「" + (menuLeaf.textContent || "").trim() + "」页面占位");
        }
        return;
      }

      var tab = e.target.closest(".tab");
      if (tab && !e.target.closest(".tab-close")) {
        var targetId = tab.dataset.pageId;
        if (targetId === "alarm-rules" && activePageId === "alarm-rule-form") {
          switchPage("alarm-rules");
        } else if (targetId === "ops-item-manage" && activePageId === "ops-item-form") {
          switchPage("ops-item-manage");
        } else if (targetId === "ops-work-order" && activePageId === "ops-work-order-detail") {
          switchPage("ops-work-order");
        } else {
          switchPage(targetId);
        }
        return;
      }

      var closeBtn = e.target.closest(".tab-close");
      if (closeBtn) {
        e.stopPropagation();
        closeTab(closeBtn.dataset.close);
        return;
      }

      if (e.target.id === "btn-search-rules") {
        applyFilters();
        return;
      }
      if (e.target.id === "btn-reset-rules") {
        resetFilters();
        return;
      }
      if (e.target.id === "btn-add-rule") {
        openForm("create");
        return;
      }

      var actionLink = e.target.closest("[data-action]");
      if (actionLink && actionLink.dataset.id) {
        var id = actionLink.dataset.id;
        var rule = findRule(id);
        if (!rule) return;
        var action = actionLink.dataset.action;
        if (action === "toggle") {
          rule.enabled = !rule.enabled;
          renderRulesTable();
          showToast(rule.enabled ? "已启用" : "已禁用");
        } else if (action === "edit") {
          openForm("edit", rule);
        } else if (action === "detail") {
          openDetailModal(rule);
        }
        return;
      }

      if (e.target.id === "btn-form-submit") {
        submitForm();
        return;
      }
      if (e.target.id === "btn-form-cancel") {
        switchPage("alarm-rules");
        return;
      }
      if (e.target.id === "detail-modal-close" || e.target.id === "detail-modal-ok") {
        closeDetailModal();
        return;
      }
      if (e.target.classList.contains("modal-overlay")) {
        closeDetailModal();
      }

    });

    var overlay = $("#detail-modal");
    if (overlay) {
      overlay.addEventListener("click", function (ev) {
        if (ev.target === overlay) closeDetailModal();
      });
    }
  }

  function lockStaticMenus() {
    $$(".sidebar-menu .menu-branch:not(.menu-live) > .menu-branch-trigger").forEach(function (trigger) {
      trigger.removeAttribute("role");
      trigger.setAttribute("tabindex", "-1");
      trigger.setAttribute("aria-disabled", "true");
    });
  }

  function init() {
    lockStaticMenus();
    bindEvents();
    renderTabs();
    renderBreadcrumb(activePageId);
    renderRulesTable();
    syncFormFooters();
    updateLogicHint();
    switchPage(activePageId, { skipTable: true });
  }

  window.BossApp = {
    switchPage: switchPage,
    setPageBreadcrumb: function (pageId, breadcrumb) {
      if (PAGE_META[pageId]) PAGE_META[pageId].breadcrumb = breadcrumb;
    },
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
