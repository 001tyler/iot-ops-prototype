(function (global) {
  "use strict";

  var orders = [
    {
      alertId: "AL202510270088",
      id: "WO202510270001",
      deviceName: "门店工控机-01",
      deviceCode: "IPC-SY-001",
      deviceCategory: "工控机",
      anomaly: "连续 30 分钟无数据上报",
      market: "东北市场",
      storeName: "沈阳中街餐厅",
      anomalyStart: "2025-10-27 08:42:00",
      anomalyRecover: "",
      duration: "进行中（30分钟）",
      applicant: "李晓明",
      applyTime: "2025-10-27 09:12:18",
      status: "processing",
      department: "IoT项目组",
    },
    {
      alertId: "AL202510270102",
      id: "WO202510270002",
      deviceName: "后厨冷藏柜 A2",
      deviceCode: "FR-SY-002",
      deviceCategory: "冰箱",
      anomaly: "温度异常，高于阈值 8℃",
      market: "东北市场",
      storeName: "沈阳中街餐厅",
      anomalyStart: "2025-10-27 09:35:00",
      anomalyRecover: "",
      duration: "进行中（45分钟）",
      applicant: "王芳",
      applyTime: "2025-10-27 10:05:06",
      status: "pending",
      department: "市场设施部",
    },
    {
      alertId: "AL202510260456",
      id: "WO202510260018",
      deviceName: "冷冻库温感探头",
      deviceCode: "CS-DL-018",
      deviceCategory: "冷库",
      anomaly: "离线，45 分钟未上报",
      market: "东北市场",
      storeName: "大连青泥洼桥餐厅",
      anomalyStart: "2025-10-26 21:55:00",
      anomalyRecover: "2025-10-26 23:10:22",
      duration: "1小时15分钟",
      applicant: "系统",
      applyTime: "2025-10-26 22:40:11",
      status: "done",
      department: "IoT服务商",
    },
    {
      alertId: "AL202510260311",
      id: "WO202510260011",
      deviceName: "大厅中央空调",
      deviceCode: "AC-XM-011",
      deviceCategory: "空调",
      anomaly: "设备离线",
      market: "东南市场",
      storeName: "厦门SM城市广场餐厅",
      anomalyStart: "2025-10-26 14:20:00",
      anomalyRecover: "2025-10-26 16:05:40",
      duration: "1小时45分钟",
      applicant: "陈杰",
      applyTime: "2025-10-26 15:18:33",
      status: "closed",
      department: "餐厅管理组",
    },
    {
      alertId: "AL202510250228",
      id: "WO202510250006",
      deviceName: "后厨水表",
      deviceCode: "WM-CD-006",
      deviceCategory: "水表",
      anomaly: "无数据，60 分钟未上报",
      market: "西南市场",
      storeName: "成都春熙路餐厅",
      anomalyStart: "2025-10-25 07:30:00",
      anomalyRecover: "",
      duration: "进行中（2小时）",
      applicant: "赵敏",
      applyTime: "2025-10-25 08:33:45",
      status: "processing",
      department: "IoT项目组",
    },
    {
      alertId: "AL202510250115",
      id: "WO202510250003",
      deviceName: "配电室电表",
      deviceCode: "EM-XA-003",
      deviceCategory: "电表",
      anomaly: "电量采集异常",
      market: "西北市场",
      storeName: "西安钟楼餐厅",
      anomalyStart: "2025-10-25 10:58:00",
      anomalyRecover: "",
      duration: "进行中（55分钟）",
      applicant: "刘洋",
      applyTime: "2025-10-25 11:50:02",
      status: "pending",
      department: "市场设施部",
    },
  ];

  var filtered = orders.slice();
  var currentOrderId = "";
  var currentProcessStep = "anomaly";

  var PROCESS_STEPS = [
    { key: "anomaly", label: "异常信息", short: "1" },
    { key: "repair", label: "发起叫修", short: "2" },
    { key: "desk", label: "800客服平台/IOT服务商", short: "3" },
    { key: "maintain", label: "设备维修", short: "4" },
  ];

  var STATUS_LABEL = {
    pending: "待处理",
    processing: "处理中",
    done: "已完成",
    closed: "已关闭",
  };

  function $(id) {
    return document.getElementById(id);
  }

  function showToast(msg) {
    if (global.appShowToast) global.appShowToast(msg);
  }

  function displayRecoverTime(value) {
    return value && value.trim() ? value : "—";
  }

  function statusTag(status) {
    var label = STATUS_LABEL[status] || status;
    return '<span class="status-tag status-tag-' + status + '">' + label + "</span>";
  }

  function renderTable() {
    var tbody = $("work-orders-table-body");
    var info = $("work-orders-pagination-info");
    if (!tbody) return;

    tbody.innerHTML = filtered
      .map(function (row) {
        return (
          "<tr>" +
          "<td>" +
          row.alertId +
          "</td>" +
          "<td>" +
          row.id +
          "</td>" +
          "<td>" +
          row.deviceName +
          "</td>" +
          "<td>" +
          row.deviceCode +
          "</td>" +
          "<td>" +
          row.anomaly +
          "</td>" +
          "<td>" +
          row.market +
          "</td>" +
          "<td>" +
          row.storeName +
          "</td>" +
          "<td>" +
          row.anomalyStart +
          "</td>" +
          "<td>" +
          displayRecoverTime(row.anomalyRecover) +
          "</td>" +
          "<td>" +
          row.duration +
          "</td>" +
          "<td>" +
          row.applicant +
          "</td>" +
          "<td>" +
          row.applyTime +
          "</td>" +
          "<td>" +
          statusTag(row.status) +
          "</td>" +
          "<td>" +
          row.department +
          "</td>" +
          '<td class="table-actions"><a class="link" data-wo-action="detail" data-id="' +
          row.id +
          '">详情</a></td>' +
          "</tr>"
        );
      })
      .join("");

    if (info) {
      info.textContent = "共 " + filtered.length + " 条，当前显示 1–" + filtered.length + " 条";
    }
  }

  function findOrder(id) {
    return orders.filter(function (o) {
      return o.id === id;
    })[0];
  }

  function applyFilter(showMsg) {
    var keyword = ($("filter-wo-keyword") && $("filter-wo-keyword").value.trim()) || "";
    var store = ($("filter-wo-store") && $("filter-wo-store").value.trim()) || "";
    var cat = ($("filter-wo-device-cat") && $("filter-wo-device-cat").value) || "";
    var status = ($("filter-wo-status") && $("filter-wo-status").value) || "";
    var dept = ($("filter-wo-dept") && $("filter-wo-dept").value) || "";

    filtered = orders.filter(function (o) {
      if (keyword) {
        var blob =
          o.alertId +
          o.id +
          o.deviceName +
          o.deviceCode +
          o.anomaly +
          o.applicant +
          o.deviceCategory;
        if (blob.indexOf(keyword) === -1) return false;
      }
      if (store && o.storeName.indexOf(store) === -1) return false;
      if (cat && o.deviceCategory !== cat) return false;
      if (status && o.status !== status) return false;
      if (dept && o.department !== dept) return false;
      return true;
    });

    renderTable();
    if (showMsg !== false) showToast("已查询，共 " + filtered.length + " 条");
  }

  function resetFilter() {
    ["filter-wo-keyword", "filter-wo-store", "filter-wo-device-cat", "filter-wo-status", "filter-wo-dept"].forEach(
      function (id) {
        var el = $(id);
        if (el) el.value = "";
      }
    );
    filtered = orders.slice();
    renderTable();
    showToast("已重置筛选");
  }

  function navigate(pageId) {
    if (global.BossApp && global.BossApp.switchPage) global.BossApp.switchPage(pageId);
  }

  function getStepProgress(order) {
    var map = {
      pending: 1,
      processing: 2,
      done: 3,
      closed: 4,
    };
    return map[order.status] != null ? map[order.status] : 1;
  }

  function buildFlowData(order) {
    var channel = order.department === "IoT服务商" ? "IOT服务商" : "800客服平台";
    return {
      anomaly: {
        title: "异常信息确认",
        items: [
          {
            state: "done",
            name: "异常监测触发",
            badge: "已完成",
            time: order.anomalyStart,
            desc: "系统监测到异常：" + order.anomaly,
          },
          {
            state: "done",
            name: "异常信息归集",
            badge: "已完成",
            time: order.applyTime,
            desc:
              "设备 " +
              order.deviceName +
              "（" +
              order.deviceCode +
              "）· " +
              order.storeName +
              " · " +
              order.market,
          },
          {
            state: order.anomalyRecover ? "done" : "active",
            name: "异常状态跟踪",
            badge: order.anomalyRecover ? "已恢复" : "进行中",
            time: displayRecoverTime(order.anomalyRecover),
            desc: "持续时长：" + order.duration + "；预警编号 " + order.alertId,
          },
        ],
      },
      repair: {
        title: "发起叫修流程",
        items: [
          {
            state: "done",
            name: "工单创建",
            badge: "已完成",
            time: order.applyTime,
            desc: "工单编号 " + order.id + "，申请人：" + order.applicant,
          },
          {
            state: getStepProgress(order) >= 2 ? "done" : "pending",
            name: "叫修对象确认",
            badge: getStepProgress(order) >= 2 ? "已完成" : "待处理",
            time: getStepProgress(order) >= 2 ? order.applyTime : "—",
            desc: "处理部门：" + order.department + "；叫修类型：设备异常叫修",
          },
          {
            state: getStepProgress(order) >= 2 ? (getStepProgress(order) >= 3 ? "done" : "active") : "pending",
            name: "叫修单下发",
            badge: getStepProgress(order) >= 3 ? "已下发" : getStepProgress(order) >= 2 ? "进行中" : "待处理",
            time: getStepProgress(order) >= 2 ? order.applyTime : "—",
            desc: "已同步至 " + channel + " 受理队列",
          },
        ],
      },
      desk: {
        title: "800客服平台 / IOT服务商处理",
        items: [
          {
            state: getStepProgress(order) >= 2 ? "done" : "pending",
            name: "工单受理",
            badge: getStepProgress(order) >= 2 ? "已受理" : "待受理",
            time: getStepProgress(order) >= 2 ? order.applyTime : "—",
            desc: "受理渠道：" + channel,
          },
          {
            state: getStepProgress(order) >= 3 ? "done" : getStepProgress(order) >= 2 ? "active" : "pending",
            name: "远程诊断",
            badge: getStepProgress(order) >= 3 ? "已完成" : getStepProgress(order) >= 2 ? "进行中" : "待处理",
            time: getStepProgress(order) >= 3 ? order.anomalyStart : "—",
            desc: "诊断结论：需现场排查 " + order.deviceCategory + " 通讯/采集链路",
          },
          {
            state: getStepProgress(order) >= 3 ? (order.status === "closed" ? "done" : "active") : "pending",
            name: "派单至维修",
            badge: order.status === "closed" || order.status === "done" ? "已派单" : getStepProgress(order) >= 3 ? "进行中" : "待处理",
            time: getStepProgress(order) >= 3 ? order.applyTime : "—",
            desc: "服务商/设施部已接收维修任务",
          },
        ],
      },
      maintain: {
        title: "设备维修流程",
        items: [
          {
            state: getStepProgress(order) >= 3 ? "done" : "pending",
            name: "维修人员到场",
            badge: getStepProgress(order) >= 3 ? "已完成" : "待处理",
            time: getStepProgress(order) >= 3 ? order.applyTime : "—",
            desc: "维修人员已联系餐厅并预约上门时间",
          },
          {
            state: order.status === "done" || order.status === "closed" ? "done" : getStepProgress(order) >= 3 ? "active" : "pending",
            name: "现场维修处理",
            badge: order.status === "done" || order.status === "closed" ? "已完成" : getStepProgress(order) >= 3 ? "进行中" : "待处理",
            time: order.anomalyRecover || "—",
            desc: "维修动作：检查设备接线、采集模块重启、数据回补验证",
          },
          {
            state: order.anomalyRecover ? "done" : order.status === "closed" ? "done" : "pending",
            name: "维修结果确认",
            badge: order.anomalyRecover ? "已恢复" : order.status === "closed" ? "已关闭" : "待确认",
            time: displayRecoverTime(order.anomalyRecover),
            desc: order.anomalyRecover
              ? "异常已恢复，设备数据上报正常"
              : "等待餐厅/COE 确认维修结果并关单",
          },
        ],
      },
    };
  }

  function stepPhase(order, stepKey) {
    var idx = PROCESS_STEPS.findIndex(function (s) {
      return s.key === stepKey;
    });
    var progress = getStepProgress(order);
    if (idx + 1 < progress) return "done";
    if (idx + 1 === progress) return "active";
    return "pending";
  }

  function renderDetailSummary(order) {
    var box = $("wo-detail-summary");
    if (!box || !order) return;
    box.innerHTML =
      '<div class="wo-summary-item"><label>预警编号</label><span>' +
      order.alertId +
      '</span></div><div class="wo-summary-item"><label>工单编号</label><span>' +
      order.id +
      '</span></div><div class="wo-summary-item"><label>设备</label><span>' +
      order.deviceName +
      "（" +
      order.deviceCode +
      '）</span></div><div class="wo-summary-item"><label>餐厅</label><span>' +
      order.storeName +
      " · " +
      order.market +
      '</span></div><div class="wo-summary-item"><label>异常信息</label><span>' +
      order.anomaly +
      '</span></div><div class="wo-summary-item"><label>工单状态</label><span>' +
      (STATUS_LABEL[order.status] || order.status) +
      '</span></div><div class="wo-summary-item"><label>处理部门</label><span>' +
      order.department +
      '</span></div><div class="wo-summary-item"><label>申请时间</label><span>' +
      order.applyTime +
      "</span></div>";
  }

  function renderProcessSteps(order) {
    var wrap = $("wo-process-steps");
    if (!wrap || !order) return;
    wrap.innerHTML = PROCESS_STEPS.map(function (step) {
      var phase = stepPhase(order, step.key);
      var isSelected = currentProcessStep === step.key;
      var cls = "wo-process-step is-phase-" + phase + (isSelected ? " is-selected" : "");
      var statusText = phase === "done" ? "已完成" : phase === "active" ? "进行中" : "未开始";
      return (
        '<button type="button" class="' +
        cls +
        '" data-wo-step="' +
        step.key +
        '" role="tab" aria-selected="' +
        (isSelected ? "true" : "false") +
        '">' +
        '<span class="wo-process-dot">' +
        step.short +
        "</span>" +
        '<span class="wo-process-label">' +
        step.label +
        '</span><span class="wo-process-step-status">' +
        statusText +
        "</span></button>"
      );
    }).join("");
  }

  function renderFlowItem(item) {
    return (
      '<div class="wo-flow-item is-' +
      item.state +
      '">' +
      '<span class="wo-flow-dot"></span>' +
      '<div class="wo-flow-head">' +
      '<span class="wo-flow-name">' +
      item.name +
      '</span><span class="wo-flow-badge wo-flow-badge-' +
      item.state +
      '">' +
      item.badge +
      "</span></div>" +
      '<div class="wo-flow-meta">时间：' +
      item.time +
      "</div>" +
      (item.desc ? '<div class="wo-flow-desc">' + item.desc + "</div>" : "") +
      "</div>"
    );
  }

  function renderProcessPanel(order) {
    var panel = $("wo-process-panel");
    if (!panel || !order) return;
    var flow = buildFlowData(order)[currentProcessStep];
    if (!flow) return;
    panel.innerHTML =
      '<div class="wo-flow-title">' +
      flow.title +
      "</div>" +
      '<div class="wo-flow-timeline">' +
      flow.items.map(renderFlowItem).join("") +
      "</div>";
  }

  function renderDetail() {
    var order = findOrder(currentOrderId);
    if (!order) return;
    renderDetailSummary(order);
    renderProcessSteps(order);
    renderProcessPanel(order);
  }

  function openDetail(order) {
    if (!order) return;
    currentOrderId = order.id;
    currentProcessStep = "anomaly";
    if (global.BossApp && global.BossApp.setPageBreadcrumb) {
      global.BossApp.setPageBreadcrumb("ops-work-order-detail", [
        "门店中心",
        "IoT管理平台",
        "运维管理",
        "运维工单",
        "工单详情 · " + order.id,
      ]);
    }
    navigate("ops-work-order-detail");
    renderDetail();
  }

  function bindEvents() {
    if (document.body.dataset.opsWorkOrderBound === "1") return;

    document.addEventListener("click", function (e) {
      if (e.target.id === "btn-search-work-orders") {
        applyFilter(true);
        return;
      }
      if (e.target.id === "btn-reset-work-orders") {
        resetFilter();
        return;
      }
      if (e.target.id === "btn-wo-detail-back") {
        navigate("ops-work-order");
        return;
      }

      var stepBtn = e.target.closest("[data-wo-step]");
      if (stepBtn) {
        currentProcessStep = stepBtn.dataset.woStep;
        renderDetail();
        return;
      }

      var link = e.target.closest("[data-wo-action]");
      if (!link) return;
      if (link.dataset.woAction === "detail") {
        var order = findOrder(link.dataset.id);
        if (order) openDetail(order);
      }
    });

    document.body.dataset.opsWorkOrderBound = "1";
  }

  function init() {
    bindEvents();
    renderTable();
  }

  global.OpsWorkOrder = {
    init: init,
    renderTable: renderTable,
    renderDetail: renderDetail,
  };
})(window);
