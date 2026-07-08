import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const url = process.env.V4_QA_URL || "http://127.0.0.1:3000/?qa=ia-refresh";
const chromePath = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const port = Number(process.env.V4_QA_CDP_PORT || 9224);
const viewportWidth = Number(process.env.V4_QA_WIDTH || 1440);
const viewportHeight = Number(process.env.V4_QA_HEIGHT || 900);
const userDataDir = mkdtempSync(join(tmpdir(), "v4-ia-qa-"));

const expectedNav = [
  "项目总览",
  "外部信号",
  "数据分析",
  "管理层摘要",
  "问题与工单中心",
  "商务与内容管理",
  "团队责任与复盘",
  "版本时间线与复盘",
  "数据资产与方法说明",
];

const chrome = spawn(chromePath, [
  "--headless=new",
  "--disable-gpu",
  "--no-first-run",
  "--no-default-browser-check",
  `--remote-debugging-port=${port}`,
  `--user-data-dir=${userDataDir}`,
  url,
], { stdio: "ignore" });

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJson(endpoint) {
  const response = await fetch(endpoint);
  if (!response.ok) throw new Error(`${endpoint} returned ${response.status}`);
  return response.json();
}

async function getPageWebSocketUrl() {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try {
      const targets = await fetchJson(`http://127.0.0.1:${port}/json/list`);
      const pageTarget = targets.find((target) => target.type === "page" && target.webSocketDebuggerUrl);
      if (pageTarget) return pageTarget.webSocketDebuggerUrl;
    } catch {
      // Chrome is still starting.
    }
    await sleep(200);
  }
  throw new Error("Unable to connect to Chrome DevTools target");
}

const webSocketUrl = await getPageWebSocketUrl();
const socket = new WebSocket(webSocketUrl);
let messageId = 0;
const pending = new Map();
const runtimeErrors = [];

socket.addEventListener("message", (event) => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message));
    else resolve(message.result);
  }
  if (message.method === "Runtime.exceptionThrown") {
    runtimeErrors.push(message.params.exceptionDetails?.text || "Runtime exception");
  }
});

await new Promise((resolve, reject) => {
  socket.addEventListener("open", resolve, { once: true });
  socket.addEventListener("error", reject, { once: true });
});

function cdp(method, params = {}) {
  const id = ++messageId;
  socket.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    setTimeout(() => {
      if (pending.has(id)) {
        pending.delete(id);
        reject(new Error(`${method} timed out`));
      }
    }, 10000);
  });
}

async function evaluate(expression) {
  const result = await cdp("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text || "Evaluation failed");
  return result.result.value;
}

async function snapshot(label) {
  return evaluate(`(() => {
    const text = document.body.innerText;
    return {
      label: ${JSON.stringify(label)},
      active: document.querySelector(".v4-nav-item.is-active .v4-nav-text strong")?.textContent?.trim() || "",
      nav: Array.from(document.querySelectorAll(".v4-nav-item .v4-nav-text strong")).map((element) => element.textContent?.trim()),
      title: document.querySelector(".v4-topbar-title h1")?.textContent?.trim() || "",
      roleControl: (() => {
        const control = document.querySelectorAll(".v4-select-control")[1];
        const select = control?.querySelector("select");
        return {
          label: control?.querySelector(".v4-control-label strong")?.textContent?.trim() || "",
          subtitle: control?.querySelector(".v4-control-label small")?.textContent?.trim() || "",
          value: select?.value || "",
          options: select ? Array.from(select.options).map((option) => option.textContent?.trim()) : [],
          identity: document.querySelector(".v4-admin-button strong")?.textContent?.trim() || "",
        };
      })(),
      themeVars: (() => {
        const shell = document.querySelector(".v4-shell");
        const styles = shell ? getComputedStyle(shell) : null;
        return {
          accent: styles?.getPropertyValue("--v4-accent").trim() || "",
          secondary: styles?.getPropertyValue("--v4-secondary").trim() || "",
          chartPrimary: styles?.getPropertyValue("--v4-chart-primary").trim() || "",
          chartSecondary: styles?.getPropertyValue("--v4-chart-secondary").trim() || "",
          chartDanger: styles?.getPropertyValue("--v4-chart-danger").trim() || "",
        };
      })(),
      workspaceTitle: document.querySelector(".v4-workspace-hero h2")?.textContent?.trim() || "",
      kpiRows: document.querySelectorAll(".v4-kpi-row").length,
      cards: document.querySelectorAll(".v4-workspace-card, .v4-glass-card").length,
      rows: document.querySelectorAll(".v4-info-row, .v4-workspace-row, .v4-action-ticket-card, .v4-issue-card").length,
      hasMarketing: text.includes("营销与商业指标") && text.includes("销量锚点与营销曲线"),
      hasIssueTicket: text.includes("问题与工单中心") && text.includes("行动工单"),
      hasExternalCategories: ["行业新闻", "竞品动态", "平台活动", "KOL / 社区热点", "关联项目"].every((item) => text.includes(item)),
      hasPublishing: ["Brief Generator", "FAQ 草案", "KOL 选题", "媒体 Brief", "UGC 建议"].every((item) => text.includes(item)),
      publishingSourceLabels: Array.from(document.querySelectorAll(".v4-status-chip")).map((element) => element.textContent?.trim()).filter(Boolean),
      hasTeamReview: ["团队筛选器", "RACI 责任矩阵", "常见协作场景流转图", "各团队当前问题数", "跨团队会议纪要", "复盘沉淀"].every((item) => text.includes(item)),
      hasTimeline: ["项目时间线", "进入下版本问题", "版本复盘输出"].every((item) => text.includes(item)),
      hasDataAssets: ["Data Catalog", "Data Quality", "Future Integrations", "标签颜色逻辑说明", "真实 / 推导 / Mock 边界"].every((item) => text.includes(item)),
      hasZhongkuiBoundary: text.includes("预发行") && text.includes("未来接入"),
      horizontalOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      largeEmptyCards: Array.from(document.querySelectorAll(".v4-workspace-card, .v4-glass-card")).filter((card) => {
        const rect = card.getBoundingClientRect();
        const isChart = Boolean(card.querySelector(".recharts-wrapper, .v4-scatter-chart, .v4-player-quadrant-chart"));
        return !isChart && rect.height > 360 && (card.textContent || "").trim().length < 80;
      }).length,
      hugeCards: Array.from(document.querySelectorAll(".v4-workspace-card, .v4-glass-card")).filter((card) => card.getBoundingClientRect().height > 720).length,
      cardWarnings: Array.from(document.querySelectorAll(".v4-workspace-card, .v4-glass-card")).map((card, index) => {
        const rect = card.getBoundingClientRect();
        const cardText = (card.textContent || "").trim();
        return {
          index,
          height: Math.round(rect.height),
          textLength: cardText.length,
          isChart: Boolean(card.querySelector(".recharts-wrapper, .v4-scatter-chart, .v4-player-quadrant-chart")),
          sample: cardText.slice(0, 80),
        };
      }).filter((card) => (!card.isChart && card.height > 360 && card.textLength < 80) || card.height > 720),
      overflowingTags: Array.from(document.querySelectorAll(".v4-status-chip")).map((tag, index) => {
        const rect = tag.getBoundingClientRect();
        const parent = tag.closest("button, .v4-info-row, .v4-workspace-row, .v4-action-card, .v4-report-card, .v4-ticket-preview, .v4-ticket-detail-card, .v4-marketing-kpi, .v4-quadrant-card, .v4-segment-detail, .v4-glass-card, .v4-workspace-card, .v4-kpi-card, .v4-nav-item");
        const parentRect = parent?.getBoundingClientRect();
        const rawOutsideParent = parentRect
          ? rect.left < parentRect.left - 2 || rect.right > parentRect.right + 2 || rect.top < parentRect.top - 2 || rect.bottom > parentRect.bottom + 2
          : false;
        const visibleInsideParent = parentRect
          ? Math.min(rect.right, parentRect.right) - Math.max(rect.left, parentRect.left) > 1 && Math.min(rect.bottom, parentRect.bottom) - Math.max(rect.top, parentRect.top) > 1
          : true;
        const insideHorizontalScroller = (() => {
          let node = tag.parentElement;
          while (node && node !== document.body) {
            const styles = getComputedStyle(node);
            if ((styles.overflowX === "auto" || styles.overflowX === "scroll") && node.scrollWidth > node.clientWidth + 2) return true;
            node = node.parentElement;
          }
          return false;
        })();
        const outsideParent = rawOutsideParent && visibleInsideParent;
        const outsideViewport = !insideHorizontalScroller && (rect.left < -2 || rect.right > window.innerWidth + 2);
        return {
          index,
          text: tag.textContent?.trim() || "",
          outsideParent,
          outsideViewport,
          tagClass: tag.className || "",
          parentClass: parent?.className || "",
          rect: { left: Math.round(rect.left), right: Math.round(rect.right), top: Math.round(rect.top), bottom: Math.round(rect.bottom) },
          parentRect: parentRect ? { left: Math.round(parentRect.left), right: Math.round(parentRect.right), top: Math.round(parentRect.top), bottom: Math.round(parentRect.bottom) } : null,
        };
      }).filter((tag) => tag.outsideParent || tag.outsideViewport).slice(0, 8),
      scrollBottomClips: Array.from(document.querySelectorAll([
        ".v4-action-detail",
        ".v4-ticket-preview-list",
        ".v4-workspace-card > .v4-workspace-list",
        ".v4-workspace-card > .v4-detail-stack",
        ".v4-report-workspace .v4-report-grid",
        ".v4-report-workspace .v4-action-list",
        ".v4-panel-list",
        ".v4-signal-list",
        ".v4-timeline-list",
        ".v4-issue-table",
        ".v4-distribution-bars",
      ].join(","))).map((scroller, index) => {
        if (scroller.scrollHeight <= scroller.clientHeight + 4) return null;
        const previousScrollTop = scroller.scrollTop;
        scroller.scrollTop = scroller.scrollHeight;
        const rect = scroller.getBoundingClientRect();
        const children = Array.from(scroller.children).filter((child) => child.getBoundingClientRect().height > 1);
        const lastChild = children[children.length - 1];
        const childRect = lastChild?.getBoundingClientRect();
        scroller.scrollTop = previousScrollTop;
        if (!childRect) return null;
        const clipped = childRect.top < rect.top - 2 || childRect.bottom > rect.bottom + 2;
        if (!clipped) return null;
        return {
          index,
          className: scroller.className || "",
          lastChildClass: lastChild.className || lastChild.tagName,
          rect: { top: Math.round(rect.top), bottom: Math.round(rect.bottom), height: Math.round(rect.height) },
          childRect: { top: Math.round(childRect.top), bottom: Math.round(childRect.bottom), height: Math.round(childRect.height) },
          scrollHeight: Math.round(scroller.scrollHeight),
          clientHeight: Math.round(scroller.clientHeight),
        };
      }).filter(Boolean).slice(0, 8),
      marketingKpiLayout: (() => {
        const cards = Array.from(document.querySelectorAll(".v4-marketing-kpi")).map((card) => {
          const rect = card.getBoundingClientRect();
          return { left: Math.round(rect.left), top: Math.round(rect.top), width: Math.round(rect.width), height: Math.round(rect.height) };
        });
        return {
          count: cards.length,
          rowCount: new Set(cards.map((card) => card.top)).size,
          minWidth: cards.length ? Math.min(...cards.map((card) => card.width)) : 0,
        };
      })(),
      issueGridWidths: (() => {
        const issueCards = Array.from(document.querySelectorAll(".v4-issue-workspace > .v4-workspace-card")).map((card) => Math.round(card.getBoundingClientRect().width));
        const actionCards = Array.from(document.querySelectorAll(".v4-merged-action-workbench .v4-action-workspace > .v4-workspace-card")).map((card) => Math.round(card.getBoundingClientRect().width));
        return { issueCards, actionCards };
      })(),
      textLength: text.length,
    };
  })()`);
}

await cdp("Runtime.enable");
await cdp("Page.enable");
await cdp("Emulation.setDeviceMetricsOverride", {
  width: viewportWidth,
  height: viewportHeight,
  deviceScaleFactor: 1,
  mobile: false,
});
await cdp("Page.navigate", { url });
await sleep(500);
await evaluate(`new Promise((resolve) => {
  if (document.readyState === "complete") resolve(true);
  else window.addEventListener("load", () => resolve(true), { once: true });
})`);
await sleep(500);

const results = [];
results.push(await snapshot("dashboard"));
const navCount = await evaluate(`document.querySelectorAll(".v4-nav-item").length`);
for (let index = 1; index < navCount; index += 1) {
  await evaluate(`document.querySelectorAll(".v4-nav-item")[${index}].click()`);
  await sleep(350);
  results.push(await snapshot(`nav-${index}`));
}

const failures = [];
const dashboard = results[0];
if (dashboard.title !== "内部数据中台Demo") failures.push(`topbar title mismatch: ${dashboard.title}`);
if (JSON.stringify(dashboard.nav) !== JSON.stringify(expectedNav)) failures.push(`nav order mismatch: ${JSON.stringify(dashboard.nav)}`);
if (dashboard.kpiRows !== 1) failures.push("dashboard should show KPI row exactly once");
if (dashboard.themeVars.accent.toLowerCase() !== "#55c7a3") failures.push(`wukong accent should remain jade: ${dashboard.themeVars.accent}`);
if (dashboard.themeVars.secondary.toLowerCase() !== "#b99352") failures.push(`shared gold token mismatch on wukong: ${dashboard.themeVars.secondary}`);
if (dashboard.themeVars.chartDanger.toLowerCase() !== "#d94a3a") failures.push(`risk red token mismatch on wukong: ${dashboard.themeVars.chartDanger}`);
if (dashboard.roleControl.label !== "团队视角") failures.push(`topbar role control label mismatch: ${dashboard.roleControl.label}`);
if (dashboard.roleControl.options.some((option) => expectedNav.includes(option))) failures.push(`topbar role control duplicates navigation: ${dashboard.roleControl.options.join(",")}`);

const activeBeforeRoleSelect = await evaluate(`document.querySelector(".v4-nav-item.is-active .v4-nav-text strong")?.textContent?.trim() || ""`);
await evaluate(`(() => {
  const roleSelect = document.querySelectorAll(".v4-select-control select")[1];
  if (!roleSelect || roleSelect.options.length < 2) return;
  roleSelect.value = roleSelect.options[1].value;
  roleSelect.dispatchEvent(new Event("change", { bubbles: true }));
})()`);
await sleep(350);
const roleDashboard = await snapshot("role-dashboard");
if (roleDashboard.active !== activeBeforeRoleSelect) failures.push(`role selection should not navigate, active=${roleDashboard.active}, before=${activeBeforeRoleSelect}`);
if (roleDashboard.roleControl.identity === "全局") failures.push("role selection did not update role identity");

for (const result of results.slice(1)) {
  if (result.kpiRows !== 0) failures.push(`${result.label} should not show KPI row`);
  if (result.cards < 3) failures.push(`${result.label} has too few cards: ${result.cards}`);
  if (result.rows < 3) failures.push(`${result.label} has too few rows: ${result.rows}`);
  if (result.horizontalOverflow > 4) failures.push(`${result.label} has horizontal overflow: ${result.horizontalOverflow}px`);
  if (result.overflowingTags.length > 0) failures.push(`${result.label} has overflowing tags: ${JSON.stringify(result.overflowingTags)}`);
  if (result.scrollBottomClips.length > 0) failures.push(`${result.label} has clipped scroll bottoms: ${JSON.stringify(result.scrollBottomClips)}`);
  if (result.largeEmptyCards > 0) failures.push(`${result.label} has large empty cards: ${result.largeEmptyCards}`);
  if (result.hugeCards > 0) failures.push(`${result.label} has cards taller than 720px: ${result.hugeCards}`);
}
if (dashboard.horizontalOverflow > 4) failures.push(`dashboard has horizontal overflow: ${dashboard.horizontalOverflow}px`);
if (dashboard.overflowingTags.length > 0) failures.push(`dashboard has overflowing tags: ${JSON.stringify(dashboard.overflowingTags)}`);
if (dashboard.scrollBottomClips.length > 0) failures.push(`dashboard has clipped scroll bottoms: ${JSON.stringify(dashboard.scrollBottomClips)}`);
if (dashboard.largeEmptyCards > 0) failures.push(`dashboard has large empty cards: ${dashboard.largeEmptyCards}`);
if (dashboard.hugeCards > 0) failures.push(`dashboard has cards taller than 720px: ${dashboard.hugeCards}`);

const checks = [
  ["analytics", results.find((result) => result.active === "数据分析")?.hasMarketing],
  ["issues", results.find((result) => result.active === "问题与工单中心")?.hasIssueTicket],
  ["signals", results.find((result) => result.active === "外部信号")?.hasExternalCategories],
  ["content", results.find((result) => result.active === "商务与内容管理")?.hasPublishing],
  ["owners", results.find((result) => result.active === "团队责任与复盘")?.hasTeamReview],
  ["release", results.find((result) => result.active === "版本时间线与复盘")?.hasTimeline],
  ["settings", results.find((result) => result.active === "数据资产与方法说明")?.hasDataAssets],
];
for (const [name, passed] of checks) {
  if (!passed) failures.push(`${name} content check failed`);
}

const analyticsResult = results.find((result) => result.active === "数据分析");
if (analyticsResult) {
  if (analyticsResult.marketingKpiLayout.count < 4) failures.push("analytics marketing KPI cards missing");
  if (analyticsResult.marketingKpiLayout.rowCount > 1) failures.push(`analytics marketing KPI should be horizontal, rows=${analyticsResult.marketingKpiLayout.rowCount}`);
  if (analyticsResult.marketingKpiLayout.minWidth < 130) failures.push(`analytics marketing KPI cards too narrow: ${analyticsResult.marketingKpiLayout.minWidth}`);
}

const issueResult = results.find((result) => result.active === "问题与工单中心");
if (issueResult) {
  const [issueLeft, issueRight] = issueResult.issueGridWidths.issueCards;
  const [actionLeft, actionRight] = issueResult.issueGridWidths.actionCards;
  if (issueLeft && actionLeft && Math.abs(issueLeft - actionLeft) > 8) failures.push(`issue/action left width mismatch: ${issueLeft} vs ${actionLeft}`);
  if (issueRight && actionRight && Math.abs(issueRight - actionRight) > 8) failures.push(`issue/action right width mismatch: ${issueRight} vs ${actionRight}`);
}

const contentResult = results.find((result) => result.active === "商务与内容管理");
if (contentResult) {
  const sourceLabelSet = new Set(contentResult.publishingSourceLabels.filter((label) => ["真实样本", "分析推导", "Mock演示", "未来接入", "公开参考"].includes(label)));
  if (sourceLabelSet.size < 3) failures.push(`publishing source tags lack variety: ${Array.from(sourceLabelSet).join(",")}`);
}

await evaluate(`(() => {
  const select = document.querySelector("select");
  select.value = "zhongkui";
  select.dispatchEvent(new Event("change", { bubbles: true }));
})()`);
await sleep(500);
await evaluate(`document.querySelectorAll(".v4-nav-item")[0].click()`);
await sleep(350);
const zhongkuiDashboard = await snapshot("zhongkui-dashboard");
if (zhongkuiDashboard.kpiRows !== 1) failures.push("zhongkui dashboard should show KPI row exactly once");
if (!zhongkuiDashboard.hasZhongkuiBoundary) failures.push("zhongkui boundary/future note missing");
if (zhongkuiDashboard.themeVars.accent.toLowerCase() !== "#6f83d8") failures.push(`zhongkui accent should be indigo, not risk red: ${zhongkuiDashboard.themeVars.accent}`);
if (zhongkuiDashboard.themeVars.secondary.toLowerCase() !== "#b99352") failures.push(`shared gold token mismatch on zhongkui: ${zhongkuiDashboard.themeVars.secondary}`);
if (zhongkuiDashboard.themeVars.chartDanger.toLowerCase() !== "#d94a3a") failures.push(`risk red token mismatch on zhongkui: ${zhongkuiDashboard.themeVars.chartDanger}`);

await evaluate(`document.querySelectorAll(".v4-theme-toggle button")[1].click()`);
await sleep(300);
const lightState = await evaluate(`({
  theme: document.documentElement.dataset.theme || "",
  v4Mode: document.documentElement.dataset.v4Mode || "",
  bodyText: document.body.innerText.slice(0, 200),
})`);
if (lightState.theme !== "light" || lightState.v4Mode !== "light") failures.push("light mode data attribute missing");

socket.close();
chrome.kill();
try {
  rmSync(userDataDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 });
} catch {
  // Windows may keep the temporary Chrome profile locked for a short time.
}

const report = { failures, runtimeErrors, results, zhongkuiDashboard, lightState };
if (process.env.V4_QA_FULL === "1") {
  console.log(JSON.stringify(report, null, 2));
} else {
  const pageSummaries = results.map((result) => ({
    label: result.label,
    active: result.active,
    title: result.title,
    kpiRows: result.kpiRows,
    cards: result.cards,
    rows: result.rows,
    horizontalOverflow: result.horizontalOverflow,
    largeEmptyCards: result.largeEmptyCards,
    hugeCards: result.hugeCards,
    overflowingTags: result.overflowingTags,
    scrollBottomClips: result.scrollBottomClips,
    cardWarnings: result.cardWarnings,
    marketingKpiLayout: result.marketingKpiLayout,
    issueGridWidths: result.issueGridWidths,
  }));
  console.log(JSON.stringify({
    failures,
    runtimeErrors,
    viewport: { width: viewportWidth, height: viewportHeight },
    nav: dashboard.nav,
    themeVars: dashboard.themeVars,
    pageSummaries,
    zhongkui: {
      active: zhongkuiDashboard.active,
      kpiRows: zhongkuiDashboard.kpiRows,
      hasZhongkuiBoundary: zhongkuiDashboard.hasZhongkuiBoundary,
      horizontalOverflow: zhongkuiDashboard.horizontalOverflow,
      themeVars: zhongkuiDashboard.themeVars,
    },
    lightState,
  }, null, 2));
}
if (failures.length || runtimeErrors.length) process.exitCode = 1;
