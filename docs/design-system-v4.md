# V4 游戏发行运营数据中台设计系统规范与开发说明

## 0. 项目目标

本次 V4 UI 开发目标是将现有《黑神话：悟空 / 黑神话：钟馗》游戏运营数据中台，统一升级为一套可工程落地的游戏公司级数据中台产品界面。

核心方向：

- 不再做复杂游戏 UI、厚重中式边框、雕花装饰、拟物金属质感。
- 改为现代暗黑 SaaS Dashboard + 轻玻璃拟态卡片 + 高级黑控制台风格。
- 保持图中已有的信息架构、模块关系、数据内容和业务逻辑。
- 使用一套通用组件系统，通过主题变量区分悟空版和钟馗版。
- 项目必须方便后续继续扩展到数据分析页、问题中心页、版本发布页、玩家反馈页等。

最终产品定义：

一个游戏公司发行运营数据中台设计系统，而不是两张独立 UI 图。

推荐实现模型：

One Dashboard System
Two Project Skins
Multiple Business Modules

---

## 1. 设计关键词

设计关键词：

- 高级黑
- 半透明卡片
- 轻玻璃拟态
- 克制科技感
- 游戏发行运营中台
- 统一组件系统
- 双项目主题变量
- React / Next.js / Tailwind / Recharts 可实现
- 企业级数据产品
- 内部运营指挥台

禁止方向：

- 不要复杂中式花纹
- 不要龙纹、祥云、卷轴、雕花
- 不要厚重金属边框
- 不要游戏主界面
- 不要宣传海报构图
- 不要赛博朋克霓虹蓝
- 不要过度发光
- 不要 3D 浮雕按钮
- 不要普通白色 SaaS 风格
- 不要大面积人物插画抢视觉

---

## 2. 总体设计原则

### 2.1 统一不变部分

悟空版和钟馗版必须共用以下内容：

- 页面布局
- 左侧导航栏
- 顶部筛选栏
- KPI 卡片结构
- 中部 Dashboard 网格
- 图表组件
- 表格组件
- 卡片圆角、阴影、描边
- 字体层级
- 状态标签体系
- Workflow Hub 入口卡片
- Footer 状态栏

### 2.2 项目差异部分

两个项目只允许通过配置切换以下内容：

| 项目 | 悟空版 | 钟馗版 |
|---|---|---|
| Project | Black Myth: Wukong | Black Myth: Zhongkui |
| Phase | Live Ops | Development |
| Version | 1.2.1.0 | 1.1.0.7 |
| 状态字段 | Live Days: 62 Days | Release Countdown: 15 Days |
| 主重点色 | 青绿色 + 暗金 | 玄青靛蓝 + 暗金 |
| 业务重点 | 玩家口碑、在线状态、版本健康、外部舆情 | 研发进度、问题追踪、版本评审、市场启动 |
| 中心氛围图 | 悟空暗色剪影 | 钟馗暗色剪影 |
| 主图表色 | Teal / Antique Gold | Indigo / Antique Gold |

禁止为两个项目复制两套页面。必须通过 projectConfigs + theme variables 切换。

---

## 3. 产品信息架构

页面结构：

AppShell
├── Sidebar 左侧导航
├── MainArea 主区域
│   ├── Topbar 顶部状态栏
│   ├── DashboardPage 主内容区
│   │   ├── KpiGrid 顶部指标卡片
│   │   ├── MainGrid 中部数据区
│   │   │   ├── InsightsPanel 趋势洞察
│   │   │   ├── ProjectOverviewCard 项目概览
│   │   │   ├── TimelinePanel 项目时间线
│   │   │   └── IssuesTable 待处理问题
│   │   ├── SecondaryGrid 下方业务区
│   │   │   ├── ExternalSignals 外部信号
│   │   │   ├── TeamOwners 团队与责任
│   │   │   └── WorkflowHub 工作流入口
│   │   └── FooterStatus 底部状态栏

---

## 4. 页面模块职责

| 模块 | 产品职责 | 工程实现方式 |
|---|---|---|
| Sidebar | 固定导航、突出当前页面 | 静态配置数组 |
| Topbar | 项目、视图、时间范围、阶段切换 | 下拉选择器组件 |
| KPI Cards | 展示核心经营 / 研发状态 | 数据配置 + 通用 MetricCard |
| Insights | 展示动能趋势和问题趋势 | Recharts 折线图 + 柱状图 |
| Project Overview | 当前项目摘要与氛围图 | 结构化字段 + 背景图资产 |
| Timeline | 关键版本 / 发行节点 | timeline 配置数组 |
| Issues Table | 高优问题与责任人 | 表格组件 |
| External Signals | Steam / Epic / UE / B站等外部信号 | 列表组件 |
| Team & Owners | 团队职责与任务进度 | OwnerCard 组件 |
| Workflow Hub | 入口类快捷操作 | ActionCard 组件 |
| FooterStatus | 图例、数据更新时间、刷新入口 | 固定底栏 |

---

## 5. 推荐工程目录结构

src/
├── app/
│   ├── page.tsx
│   └── globals.css
├── components/
│   ├── shell/
│   │   ├── AppShell.tsx
│   │   ├── Sidebar.tsx
│   │   ├── Topbar.tsx
│   │   └── FooterStatus.tsx
│   ├── dashboard/
│   │   ├── DashboardPage.tsx
│   │   ├── KpiGrid.tsx
│   │   ├── MetricCard.tsx
│   │   ├── InsightsPanel.tsx
│   │   ├── ProjectOverviewCard.tsx
│   │   ├── TimelinePanel.tsx
│   │   ├── IssuesTable.tsx
│   │   ├── ExternalSignals.tsx
│   │   ├── TeamOwners.tsx
│   │   └── WorkflowHub.tsx
│   ├── ui/
│   │   ├── GlassCard.tsx
│   │   ├── SelectControl.tsx
│   │   ├── StatusChip.tsx
│   │   ├── IconButton.tsx
│   │   └── MiniSparkline.tsx
├── config/
│   ├── nav.ts
│   ├── projects.ts
│   ├── metrics.ts
│   └── mockData.ts
├── styles/
│   ├── tokens.ts
│   ├── themes.ts
│   └── chartTheme.ts
└── lib/
    └── cn.ts

---

## 6. Base Tokens

在 src/styles/tokens.ts 中建立基础设计变量。

    export const baseTokens = {
      color: {
        bgRoot: "#050607",
        bgPage: "#090A0C",
        bgPanel: "rgba(15, 16, 18, 0.72)",
        bgPanelStrong: "rgba(18, 20, 24, 0.88)",
        bgPanelSoft: "rgba(18, 20, 24, 0.56)",
        bgSidebar: "rgba(8, 10, 12, 0.86)",
        bgInput: "rgba(12, 14, 16, 0.74)",

        borderSubtle: "rgba(255, 255, 255, 0.08)",
        borderMedium: "rgba(255, 255, 255, 0.12)",
        borderStrong: "rgba(255, 255, 255, 0.18)",

        textPrimary: "#F4F1EA",
        textSecondary: "#A8A29A",
        textMuted: "#6F6B63",
        textDisabled: "#4B4A46",

        success: "#55C79A",
        warning: "#D88432",
        danger: "#D94A3A",
        neutral: "#7A7F87"
      },

      radius: {
        xs: "6px",
        sm: "8px",
        md: "12px",
        lg: "16px",
        xl: "20px",
        pill: "999px"
      },

      shadow: {
        panel: "0 16px 40px rgba(0, 0, 0, 0.36)",
        panelSoft: "0 10px 28px rgba(0, 0, 0, 0.28)",
        glowSubtle: "0 0 24px rgba(255, 255, 255, 0.04)",
        insetHighlight: "inset 0 1px 0 rgba(255, 255, 255, 0.08)"
      },

      blur: {
        panel: "12px",
        light: "8px",
        strong: "18px"
      },

      spacing: {
        pageX: "24px",
        pageY: "20px",
        sectionGap: "16px",
        cardGap: "12px",
        cardPadding: "16px",
        cardPaddingLg: "20px"
      },

      layout: {
        sidebarWidth: "220px",
        topbarHeight: "72px",
        footerHeight: "44px",
        maxContentWidth: "1680px"
      }
    }

---

## 7. Typography Tokens

    export const typographyTokens = {
      fontFamily: {
        sans: "Inter, 'SF Pro Display', 'PingFang SC', 'Microsoft YaHei', sans-serif",
        mono: "'JetBrains Mono', 'SF Mono', Consolas, monospace"
      },

      fontSize: {
        xs: "11px",
        sm: "12px",
        base: "14px",
        md: "15px",
        lg: "18px",
        xl: "24px",
        xxl: "32px"
      },

      lineHeight: {
        tight: "1.15",
        normal: "1.45",
        relaxed: "1.6"
      },

      fontWeight: {
        regular: 400,
        medium: 500,
        semibold: 600,
        bold: 700
      },

      letterSpacing: {
        label: "0.02em",
        uppercase: "0.08em",
        metric: "-0.02em"
      }
    }

---

## 8. Theme Variables

在 src/styles/themes.ts 中建立双项目主题。

### 8.1 悟空主题

    export const wukongTheme = {
      id: "wukong",
      name: "Black Myth: Wukong",
      nameCn: "黑神话：悟空",

      phase: "Live Ops",
      version: "1.2.1.0",
      healthStatus: "Healthy",
      liveDays: "62 Days",

      colors: {
        accent: "#55C7A3",
        accentHover: "#6FE0BA",
        accentSoft: "rgba(85, 199, 163, 0.16)",
        accentMuted: "rgba(85, 199, 163, 0.08)",

        secondary: "#B99352",
        secondarySoft: "rgba(185, 147, 82, 0.16)",

        danger: "#D94A3A",
        warning: "#D88432",
        positive: "#55C7A3",

        chartPrimary: "#55C7A3",
        chartSecondary: "#B99352",
        chartDanger: "#D94A3A",
        chartGrid: "rgba(255,255,255,0.06)"
      },

      glow: {
        active: "0 0 24px rgba(85, 199, 163, 0.24)",
        card: "0 0 40px rgba(85, 199, 163, 0.06)",
        border: "rgba(85, 199, 163, 0.28)"
      },

      overviewImage: "/assets/projects/wukong-overview-bg.png",

      businessFocus: [
        "Player Sentiment",
        "Live Operations",
        "Build Health",
        "External Signals",
        "Player Feedback"
      ]
    }

### 8.2 钟馗主题

    export const zhongkuiTheme = {
      id: "zhongkui",
      name: "Black Myth: Zhongkui",
      nameCn: "黑神话：钟馗",

      phase: "Development",
      version: "1.1.0.7",
      healthStatus: "Healthy",
      releaseCountdown: "15 Days",

      colors: {
        accent: "#6F83D8",
        accentHover: "#9AA8F2",
        accentSoft: "rgba(111, 131, 216, 0.16)",
        accentMuted: "rgba(111, 131, 216, 0.08)",

        secondary: "#B99352",
        secondarySoft: "rgba(185, 147, 82, 0.16)",

        danger: "#D94A3A",
        warning: "#D88432",
        positive: "#55C79A",

        chartPrimary: "#6F83D8",
        chartSecondary: "#B99352",
        chartDanger: "#D94A3A",
        chartPositive: "#55C79A",
        chartGrid: "rgba(255,255,255,0.06)"
      },

      glow: {
        active: "0 0 24px rgba(111, 131, 216, 0.24)",
        card: "0 0 40px rgba(111, 131, 216, 0.06)",
        border: "rgba(111, 131, 216, 0.28)"
      },

      overviewImage: "/assets/projects/zhongkui-overview-bg.png",

      businessFocus: [
        "Dev Progress",
        "Issue Tracking",
        "Version Review",
        "Marketing Launch",
        "Stress Test"
      ]
    }

---

## 9. Project Configs

在 src/config/projects.ts 中维护项目配置。页面读取配置渲染，不要在组件内硬编码项目内容。

    export const projectConfigs = {
      wukong: {
        id: "wukong",
        displayName: "Black Myth: Wukong",
        displayNameCn: "黑神话：悟空",
        phase: "Live Ops",
        version: "1.2.1.0",
        platform: "PC / PS5 / XSX",
        healthStatus: "Healthy",
        statusMetricLabel: "Live Days",
        statusMetricValue: "62 Days",
        theme: wukongTheme,
        overviewImage: "/assets/projects/wukong-overview-bg.png"
      },

      zhongkui: {
        id: "zhongkui",
        displayName: "Black Myth: Zhongkui",
        displayNameCn: "黑神话：钟馗",
        phase: "Development",
        version: "1.1.0.7",
        platform: "PC / PS5 / XSX",
        healthStatus: "Healthy",
        statusMetricLabel: "Release Countdown",
        statusMetricValue: "15 Days",
        theme: zhongkuiTheme,
        overviewImage: "/assets/projects/zhongkui-overview-bg.png"
      }
    }

---

## 10. 通用组件规范

### 10.1 AppShell

结构：

AppShell
├── Sidebar fixed left
├── MainArea
│   ├── Topbar
│   ├── DashboardContent
│   └── FooterStatus

页面背景建议：

    .app-shell {
      min-height: 100vh;
      background:
        radial-gradient(circle at 60% 0%, rgba(80, 120, 110, 0.10), transparent 36%),
        linear-gradient(180deg, #050607 0%, #090A0C 100%);
      color: #F4F1EA;
    }

规则：

- 页面为高级黑背景。
- 可以使用非常弱的网格背景，但 opacity 不超过 0.04。
- 不要使用大面积人物图作为页面背景。
- 主内容适配 1440px / 1600px 桌面端。

---

### 10.2 GlassCard

所有卡片必须通过统一 GlassCard 组件渲染。

基础样式：

    export const glassCardStyle = {
      background: "rgba(15, 16, 18, 0.72)",
      backdropFilter: "blur(12px)",
      border: "1px solid rgba(255, 255, 255, 0.08)",
      borderRadius: "16px",
      boxShadow: "0 16px 40px rgba(0, 0, 0, 0.36), inset 0 1px 0 rgba(255, 255, 255, 0.06)"
    }

卡片层级：

| 类型 | 用途 | 背景 | 描边 | 阴影 |
|---|---|---|---|---|
| Panel | 大模块 | rgba(15,16,18,0.72) | white/8 | panel |
| Card | KPI / 小卡片 | rgba(18,20,24,0.76) | white/8 | panelSoft |
| SubCard | 表格行 / 内部块 | rgba(255,255,255,0.03) | white/6 | none |
| ActiveCard | 当前选中 | theme accent soft | theme border | theme glow |

---

### 10.3 Sidebar

规格：

| 属性 | 值 |
|---|---|
| 宽度 | 220px |
| 背景 | rgba(8,10,12,0.86) |
| 边框 | right 1px rgba(255,255,255,0.08) |
| 导航项高度 | 44px |
| 导航项圆角 | 10px |
| 激活态 | theme accent soft + theme accent border |
| 图标尺寸 | 18px |

导航配置：

    export const navItems = [
      { key: "dashboard", label: "Dashboard", labelCn: "总览", icon: "LayoutDashboard" },
      { key: "overview", label: "Project Overview", labelCn: "项目概览", icon: "Box" },
      { key: "analytics", label: "Data Analytics", labelCn: "数据分析", icon: "BarChart3" },
      { key: "issues", label: "Issue Center", labelCn: "问题中心", icon: "CircleAlert", badge: 17 },
      { key: "release", label: "Build & Release", labelCn: "版本与发布", icon: "Package" },
      { key: "signals", label: "External Signals", labelCn: "外部信号", icon: "Radar" },
      { key: "feedback", label: "Player Feedback", labelCn: "玩家反馈", icon: "MessageSquare" },
      { key: "team", label: "Team & Owners", labelCn: "团队与责任", icon: "Users" },
      { key: "settings", label: "Settings", labelCn: "系统设置", icon: "Settings" }
    ]

---

### 10.4 Topbar

内容：

- Command Hub
- Game Publishing Ops Command Center
- Project / Game dropdown
- View dropdown
- Time Range dropdown
- Phase dropdown
- Search
- Notification
- Settings
- Avatar
- Admin
- Dark / Light Toggle

规格：

| 元素 | 规范 |
|---|---|
| Topbar 高度 | 72px |
| 标题字号 | 28px |
| 副标题字号 | 12px |
| 筛选器高度 | 36px |
| 筛选器宽度 | 160px |
| Toggle 高度 | 32px |
| 间距 | 16px |

下拉框样式：

    .select-control {
      height: 36px;
      border-radius: 10px;
      background: rgba(12, 14, 16, 0.74);
      border: 1px solid rgba(255, 255, 255, 0.08);
      color: #F4F1EA;
    }

---

### 10.5 MetricCard

内容结构：

MetricCard
├── Icon
├── Title CN
├── Title EN
├── Metric Value
├── Change Rate
└── MiniSparkline / Gauge

规格：

| 属性 | 规范 |
|---|---|
| 高度 | 112px |
| 圆角 | 16px |
| 数字字号 | 30px |
| 标题字号 | 13px |
| 英文副标题 | 12px |
| Sparkline | 80px × 36px |
| 卡片数量 | 6 个 |

悟空 KPI：

    export const wukongKpis = [
      { key: "momentum", title: "项目动能", subtitle: "Project Momentum", value: "2,500", change: "+8.6%", tone: "positive" },
      { key: "sentiment", title: "玩家口碑", subtitle: "Player Sentiment", value: "78%", change: "+12%", tone: "positive" },
      { key: "issues", title: "待处理问题", subtitle: "Open Issues", value: "17", change: "-15%", tone: "warning" },
      { key: "owners", title: "活跃负责人", subtitle: "Active Owners", value: "48", change: "+14%", tone: "positive" },
      { key: "signals", title: "外部信号", subtitle: "External Signals", value: "32", change: "+9%", tone: "positive" },
      { key: "health", title: "版本健康度", subtitle: "Build Health", value: "92%", change: "Healthy", tone: "positive", chart: "gauge" }
    ]

钟馗 KPI：

    export const zhongkuiKpis = [
      { key: "momentum", title: "项目动能", subtitle: "Project Momentum", value: "2,500", change: "+8.6%", tone: "accent" },
      { key: "progress", title: "研发进度", subtitle: "Dev Progress", value: "77%", change: "+12%", tone: "accent" },
      { key: "issues", title: "待处理问题", subtitle: "Open Issues", value: "17", change: "-15%", tone: "danger" },
      { key: "owners", title: "活跃负责人", subtitle: "Active Owners", value: "48", change: "+14%", tone: "accent" },
      { key: "signals", title: "外部信号", subtitle: "External Signals", value: "32", change: "+9%", tone: "accent" },
      { key: "health", title: "版本健康度", subtitle: "Build Health", value: "92%", change: "Healthy", tone: "accent", chart: "gauge" }
    ]

---

### 10.6 ProjectOverviewCard

内容结构：

ProjectOverviewCard
├── Header
├── Project Meta List
│   ├── Project
│   ├── Phase
│   ├── Version
│   ├── Platform
│   ├── Health Status
│   └── Live Days / Release Countdown
└── Atmosphere Image Layer

视觉规则：

| 项 | 规范 |
|---|---|
| 背景图 | 作为氛围层，不做主视觉 |
| 图片透明度 | 0.35 - 0.55 |
| 图片位置 | 右侧居中或右下 |
| 遮罩 | linear-gradient 从左到右压暗 |
| 文本区域 | 左侧固定，不被图片遮挡 |
| 禁止 | 人物大图占满、海报构图 |

建议样式：

    .project-overview {
      position: relative;
      overflow: hidden;
    }

    .project-overview::before {
      content: "";
      position: absolute;
      inset: 0;
      background:
        linear-gradient(90deg, rgba(10,12,14,0.98) 0%, rgba(10,12,14,0.62) 48%, rgba(10,12,14,0.30) 100%);
      z-index: 1;
    }

    .project-overview-bg {
      position: absolute;
      inset: 0;
      background-size: cover;
      background-position: center right;
      opacity: 0.45;
      filter: contrast(1.08) saturate(0.8) brightness(0.72);
    }

---

### 10.7 InsightsPanel

结构：

InsightsPanel
├── Momentum Trend line chart
└── Issue Trend bar chart

Recharts 样式规则：

| 元素 | 规范 |
|---|---|
| Grid | stroke rgba(255,255,255,0.06) |
| Axis | text #6F6B63 |
| Tooltip | 深色半透明卡片 |
| Line | 2px |
| Dot | 3px |
| Bar radius | 4px |
| Legend | 小号文字 + 色点 |

图表颜色：

| 类型 | 悟空 | 钟馗 |
|---|---|---|
| Momentum line | #55C7A3 | #6F83D8 |
| Solved bar | #55C7A3 | #6B7280 |
| New issue bar | #D94A3A | #D94A3A |
| Grid | rgba(255,255,255,0.06) | rgba(255,255,255,0.06) |

---

### 10.8 TimelinePanel

数据结构：

    export const timelineItems = [
      { date: "05-10", title: "1.2 版本评审", subtitle: "Version 1.2 Review", status: "done" },
      { date: "05-16", title: "市场推广启动", subtitle: "Marketing Launch", status: "active" },
      { date: "05-20", title: "开发里程碑", subtitle: "Dev Milestone", status: "pending" },
      { date: "05-25", title: "压力测试", subtitle: "Stress Test", status: "pending" },
      { date: "05-31", title: "版本上线", subtitle: "Release Live", status: "pending" }
    ]

样式规则：

| 状态 | 样式 |
|---|---|
| done | muted border + subtle dot |
| active | theme accent border + soft glow |
| pending | default border |
| risk | danger border |

---

### 10.9 IssuesTable

字段结构：

    export type IssueItem = {
      id: string
      title: string
      severity: "High" | "Medium" | "Low"
      owner: string
      ownerAvatar: string
      updatedAt: string
    }

示例数据：

    export const issues = [
      { id: "#1023", title: "角色技能数值异常", severity: "High", owner: "Zhang San", updatedAt: "2 小时前" },
      { id: "#1017", title: "部分机型闪退", severity: "High", owner: "Li Si", updatedAt: "5 小时前" },
      { id: "#0998", title: "文案本地化缺失", severity: "Medium", owner: "Wang Wu", updatedAt: "1 天前" },
      { id: "#0987", title: "活动奖励未正常发放", severity: "Medium", owner: "Zhao Liu", updatedAt: "1 天前" },
      { id: "#0976", title: "UI 交互异常卡顿", severity: "Low", owner: "Sun Qi", updatedAt: "2 天前" }
    ]

Severity Chip：

| 等级 | 背景 | 描边 | 文字 |
|---|---|---|---|
| High | rgba(217,74,58,0.16) | rgba(217,74,58,0.48) | #FF6A5C |
| Medium | rgba(216,132,50,0.16) | rgba(216,132,50,0.48) | #D88432 |
| Low | rgba(85,199,154,0.16) | rgba(85,199,154,0.48) | #55C79A |

---

### 10.10 ExternalSignals

数据结构：

    export type ExternalSignal = {
      source: "Steam" | "Epic" | "Unreal Engine" | "Bilibili" | "Twitch"
      title: string
      change?: string
      category: "Market" | "Tech" | "Community"
      sentiment: "Positive" | "Neutral" | "Negative"
    }

悟空版：

    export const wukongSignals = [
      { source: "Steam", title: "Steam 好评率维持在 86%", category: "Market", sentiment: "Positive" },
      { source: "Epic", title: "Epic 商店愿望单增长 +24%", category: "Market", sentiment: "Positive" },
      { source: "Unreal Engine", title: "UE 5.4 性能优化补丁发布", category: "Tech", sentiment: "Neutral" },
      { source: "Twitch", title: "Twitch 观看时长环比上升", category: "Community", sentiment: "Positive" }
    ]

钟馗版：

    export const zhongkuiSignals = [
      { source: "Steam", title: "Steam 愿望单增长 +18%", category: "Market", sentiment: "Positive" },
      { source: "Epic", title: "Epic 商店页面浏览量 +24%", category: "Market", sentiment: "Positive" },
      { source: "Unreal Engine", title: "UE 5.4 新特性兼容完成", category: "Tech", sentiment: "Neutral" },
      { source: "Bilibili", title: "Bilibili 实机演示播放量 120W+", category: "Community", sentiment: "Positive" }
    ]

---

### 10.11 TeamOwners

数据结构：

    export type OwnerCard = {
      role: string
      name: string
      nameCn?: string
      avatar: string
      tasks: number
      progress: number
      status: "On Track" | "At Risk" | "Blocked"
    }

悟空版：

    export const wukongOwners = [
      { role: "Producer", name: "Feng Ji", nameCn: "冯骥", tasks: 8, progress: 75, status: "On Track" },
      { role: "Design Lead", name: "Liu Zihao", nameCn: "刘子豪", tasks: 7, progress: 71, status: "On Track" },
      { role: "Tech Lead", name: "Yang Qi", nameCn: "杨奇", tasks: 6, progress: 66, status: "On Track" },
      { role: "Art Lead", name: "Xiong Zhuying", nameCn: "熊竹英", tasks: 5, progress: 80, status: "On Track" },
      { role: "Live Ops Lead", name: "Huang Yiming", nameCn: "黄一鸣", tasks: 6, progress: 68, status: "On Track" }
    ]

钟馗版：

    export const zhongkuiOwners = [
      { role: "Producer", name: "Zhongkui", nameCn: "钟馗", tasks: 8, progress: 75, status: "On Track" },
      { role: "Design Lead", name: "Du Ping", nameCn: "杜平", tasks: 7, progress: 71, status: "On Track" },
      { role: "Tech Lead", name: "Lü Bu", nameCn: "吕布", tasks: 6, progress: 66, status: "On Track" },
      { role: "Art Lead", name: "Yang Qi", nameCn: "杨奇", tasks: 5, progress: 80, status: "On Track" },
      { role: "Publishing Lead", name: "Cui Lei", nameCn: "崔磊", tasks: 4, progress: 60, status: "On Track" }
    ]

---

### 10.12 WorkflowHub

入口模块：

    export const workflowItems = [
      { key: "version", title: "版本管理", subtitle: "Version Management", icon: "Package" },
      { key: "content", title: "内容管理", subtitle: "Content Management", icon: "FileText" },
      { key: "event", title: "活动管理", subtitle: "Event / Task Management", icon: "CalendarCheck" },
      { key: "dashboard", title: "数据看板", subtitle: "Data Dashboard", icon: "BarChart3" },
      { key: "feedback", title: "玩家反馈", subtitle: "Player Feedback", icon: "MessageSquare" },
      { key: "report", title: "报告中心", subtitle: "Report Center", icon: "ClipboardList" }
    ]

规则：

- 使用统一 ActionCard。
- hover 时使用当前项目 theme accent 的弱描边和弱发光。
- 不要做复杂 3D 按钮。
- 图标使用 lucide-react 或当前项目已有图标库。

---

## 11. 数据与主题绑定规则

所有组件从以下结构读取数据：

DashboardPage
├── activeProjectId
├── projectConfig
├── theme
├── kpis
├── signals
├── owners
└── issues

禁止：

- 在组件里硬编码颜色。
- 在组件里硬编码项目名称。
- 写两个 Dashboard 页面。
- 为悟空 / 钟馗复制组件。

允许：

- 在 config 中维护项目差异。
- 使用 CSS variables 注入主题色。
- 根据 projectConfig 切换 overviewImage。
- 根据 theme 切换 chart colors。

---

## 12. 建议 CSS Variables

在根节点写入：

    :root {
      --bg-root: #050607;
      --bg-panel: rgba(15, 16, 18, 0.72);
      --border-subtle: rgba(255, 255, 255, 0.08);
      --text-primary: #F4F1EA;
      --text-secondary: #A8A29A;
      --accent: #55C7A3;
      --accent-soft: rgba(85, 199, 163, 0.16);
      --accent-border: rgba(85, 199, 163, 0.28);
      --secondary: #B99352;
      --danger: #D94A3A;
      --warning: #D88432;
      --success: #55C79A;
    }

切换钟馗时：

    [data-theme="zhongkui"] {
      --accent: #6F83D8;
      --accent-soft: rgba(111, 131, 216, 0.16);
      --accent-border: rgba(111, 131, 216, 0.28);
    }

切换悟空时：

    [data-theme="wukong"] {
      --accent: #55C7A3;
      --accent-soft: rgba(85, 199, 163, 0.16);
      --accent-border: rgba(85, 199, 163, 0.28);
    }

---

## 13. 开发阶段规划

### 阶段 1：设计系统落地

目标：先建立视觉基准，不碰复杂业务逻辑。

交付：

- tokens.ts
- themes.ts
- GlassCard
- Sidebar
- Topbar
- FooterStatus
- 页面背景

验收标准：

- 页面整体是高级黑。
- 卡片半透明。
- 圆角、描边、阴影统一。
- 没有复杂中式边框。
- 没有廉价霓虹感。

---

### 阶段 2：Dashboard 静态布局

目标：完整还原页面信息架构。

交付：

- KpiGrid
- InsightsPanel
- ProjectOverviewCard
- TimelinePanel
- IssuesTable
- ExternalSignals
- TeamOwners
- WorkflowHub

验收标准：

- 1440px / 1600px 桌面端布局稳定。
- 模块关系与参考图一致。
- 页面不需要滚动，或只允许轻微滚动。
- 所有文字、指标、表格可读。
- 图表区域不出现白底或默认样式。

---

### 阶段 3：双项目主题切换

目标：一套页面支持悟空和钟馗。

实现方式：

- 不要写两个页面。
- 不要复制两套组件。
- 使用 projectConfigs + theme variables 切换内容和视觉重点色。

交付：

- projectConfigs.ts
- wukongTheme
- zhongkuiTheme
- ProjectSwitcher
- 根据项目切换 KPI / Signals / Owners / Overview Image

验收标准：

- 切换到悟空：青绿 + 暗金，Live Ops，62 Days。
- 切换到钟馗：玄青靛蓝 + 暗金，Development，15 Days。
- 布局不变化。
- 组件不重复。
- 图表颜色同步切换。
- active nav / timeline / card hover 均使用当前主题色。

---

### 阶段 4：图表与交互

目标：从静态 UI 变成可演示产品。

交互包括：

- Project / Game 切换
- Time Range 切换
- Chart hover tooltip
- Issues severity filter
- External Signals View All
- Workflow Hub hover / click
- Refresh Data 状态变化

验收标准：

- 图表 hover 有 tooltip。
- 筛选器不会破坏布局。
- 主题切换后图表颜色同步变化。
- Refresh 后更新时间变化。
- Issues 可以按 High / Medium / Low 简单筛选。

---

### 阶段 5：视觉 QA

检查项：

- 是否仍有复杂中式花纹或厚重边框。
- 是否出现普通后台系统感。
- 是否所有卡片风格统一。
- 是否图表颜色和主题色一致。
- 是否主视觉图片过大。
- 是否桌面端布局稳定。
- 是否文字可读。
- 是否中英文标签一致。
- 是否悟空 / 钟馗只换主题和数据，不换架构。
- 是否适合面试演示。

---

## 14. Codex 执行原则

本次 V4 UI 开发必须以“统一设计系统 + 双项目主题变量”为核心，不允许分别硬写悟空页面和钟馗页面。

请先建立 tokens、themes、projectConfigs 和可复用组件，再实现 Dashboard 页面。

开发原则：

1. 所有卡片使用统一 GlassCard 组件。
2. 所有颜色通过 theme variables 获取，不允许在组件内散落硬编码颜色。
3. 悟空和钟馗只通过 projectConfigs 切换数据、主题色和 overview image。
4. 不要复刻复杂中式边框，不要做厚重游戏 UI。
5. 中心角色图只作为低透明背景资产，不要影响文字可读性。
6. 图表统一使用 Recharts，并使用 chartTheme 根据项目主题切换颜色。
7. 组件结构必须清晰，便于后续继续扩展数据分析页、问题中心页、发布管理页。
8. 优先保证桌面端 1440px / 1600px 布局效果。
9. 移动端可以简单降级，不作为本阶段重点。
10. 不要为了响应式破坏桌面端参考图布局。

---

## 15. 本次 Codex 具体任务

请按照以下顺序执行：

### Task 1：建立设计系统基础文件

创建或更新：

- src/styles/tokens.ts
- src/styles/themes.ts
- src/config/projects.ts
- src/config/nav.ts
- src/config/mockData.ts

并将上述 tokens、themes、projectConfigs、navItems、kpis、signals、owners、issues 数据结构写入。

### Task 2：建立通用 UI 组件

创建或更新：

- components/ui/GlassCard.tsx
- components/ui/SelectControl.tsx
- components/ui/StatusChip.tsx
- components/ui/IconButton.tsx
- components/ui/MiniSparkline.tsx

要求所有组件使用统一样式变量。

### Task 3：建立 Shell 组件

创建或更新：

- components/shell/AppShell.tsx
- components/shell/Sidebar.tsx
- components/shell/Topbar.tsx
- components/shell/FooterStatus.tsx

要求：

- Sidebar 使用 navItems 渲染。
- Topbar 使用当前 projectConfig 渲染。
- FooterStatus 显示 Legend、Data updated 5m ago、Refresh Data。

### Task 4：建立 Dashboard 模块

创建或更新：

- components/dashboard/DashboardPage.tsx
- components/dashboard/KpiGrid.tsx
- components/dashboard/MetricCard.tsx
- components/dashboard/InsightsPanel.tsx
- components/dashboard/ProjectOverviewCard.tsx
- components/dashboard/TimelinePanel.tsx
- components/dashboard/IssuesTable.tsx
- components/dashboard/ExternalSignals.tsx
- components/dashboard/TeamOwners.tsx
- components/dashboard/WorkflowHub.tsx

要求：

- 布局对齐参考图。
- 中心项目概览图只作为低透明背景。
- 图表使用 Recharts。
- 所有卡片使用 GlassCard。
- 所有颜色通过当前 theme 获取。

### Task 5：实现项目切换

在页面中实现 Project / Game 切换：

- Black Myth: Wukong
- Black Myth: Zhongkui

切换时同步更新：

- 项目名称
- 阶段
- 版本
- 状态字段
- KPI
- External Signals
- Team Owners
- overviewImage
- 主题重点色
- 图表颜色
- Timeline active 状态

### Task 6：最终检查

完成后请运行：

- npm run lint
- npm run build

如果项目已有测试，也运行对应测试命令。

修复所有报错后，提供本地预览说明。

---

## 16. 最终验收标准

完成后页面必须满足：

1. 页面整体为高级黑玻璃拟态中台风格。
2. 悟空和钟馗属于同一个产品设计系统。
3. 两个项目切换时布局完全一致，只替换内容和重点色。
4. 卡片、图表、表格、按钮、标签风格统一。
5. 不出现厚重中式边框和复杂纹理。
6. 中心角色图只是氛围层，不影响文字阅读。
7. 图表为暗色主题，非默认白底。
8. 所有关键模块完整：
   - KPI Cards
   - Insights
   - Project Overview
   - Timeline
   - Issues
   - External Signals
   - Team Owners
   - Workflow Hub
   - Footer Status
9. 页面适合面试展示。
10. 工程结构便于后续继续扩展。
