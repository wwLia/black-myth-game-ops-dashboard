请继续修复当前 V3 · Command Hub 的 Light 模式显示问题，并将本次问题加入 AGENTS.md 的防踩坑规范中。

项目目录：
Q:\Codex\BlackMyth

当前问题：
Light 模式下仍有部分板块显示深黑 / 黑灰背景，导致界面看起来像 Dark 与 Light 混合状态。根据截图，至少存在以下问题：

1. Distribution / 主题问题分布板块内部图表区域仍是深黑灰背景；
2. Publishing / 发行与内容机会内部卡片仍是深灰黑背景；
3. Role Workspace / 角色工作台整块仍然是黑色背景；
4. Workflow Hub / 工作流入口卡片背景仍然偏暗，和 Light 主题不一致；
5. 部分文字、标签、边框和图表仍沿用 Dark token，导致 Light 模式下可读性差；
6. 说明当前主题切换只是局部生效，部分组件仍存在硬编码 dark class 或 inline style。

本次目标：
让 Light 模式成为完整、统一、可读的浅色主题，而不是局部浅色 + 局部黑色残留。

执行规则：

1. 只修复 Light / Dark 主题系统与相关 UI 样式。
2. 不修改业务逻辑、数据计算、筛选逻辑、工作流逻辑。
3. 不修改真实数据文件。
4. 不修改 V1 分支。
5. 不修改 v2-decision-support 分支。
6. 不新增业务模块。
7. 不重新设计页面结构。
8. 不使用 force push。
9. 修改完成后运行 npm run build，失败则直接修复。
10. 完成后先给我审阅，不要 commit，不要 push。

一、全局排查硬编码 Dark 样式

请全项目搜索并修复以下硬编码样式：

* bg-black
* bg-neutral-950
* bg-neutral-900
* bg-zinc-950
* bg-zinc-900
* bg-slate-950
* bg-slate-900
* bg-[#000]
* bg-[#050505]
* bg-[#070707]
* bg-[#080808]
* text-white
* text-zinc-100
* text-slate-100
* border-zinc-800
* border-slate-800
* from-black
* to-black
* from-zinc-950
* to-zinc-950
* style={{ background: ... }}
* style={{ backgroundColor: ... }}
* rgba(0,0,0,...)
* rgba(5,5,5,...)
* backdrop / overlay 中固定的黑色层

要求：

1. 不要机械删除所有 dark class，而是替换为 theme token。
2. 如果某个元素确实在 Light 模式下需要深色，例如 Hero 图片上的局部 overlay，也必须降低透明度，并保证不形成黑色大块。
3. 所有普通面板、卡片、图表容器、列表卡片在 Light 模式下都必须使用浅色 surface token。
4. Dark 模式仍然保持黑色、墨黑、暗金、青玉风格。

二、建立或修复统一 Theme Token

请检查当前主题系统，如果已有 CSS variables，请补全；如果没有，请建立统一 token。

必须包含：

:root 或 [data-theme="dark"]：

* --page-bg
* --surface
* --surface-muted
* --surface-elevated
* --card-bg
* --panel-bg
* --border
* --border-strong
* --text-primary
* --text-secondary
* --text-muted
* --chart-bg
* --tooltip-bg
* --tag-bg
* --input-bg
* --hero-overlay
* --workflow-card-bg

[data-theme="light"]：

* --page-bg: #F4EFE6
* --surface: rgba(255, 250, 240, 0.92)
* --surface-muted: #EFE6D8
* --surface-elevated: #FFF8EA
* --card-bg: rgba(255, 252, 244, 0.94)
* --panel-bg: rgba(252, 246, 235, 0.96)
* --border: rgba(92, 71, 44, 0.22)
* --border-strong: rgba(121, 87, 38, 0.36)
* --text-primary: #1C1712
* --text-secondary: #6B5E52
* --text-muted: #8A7B6A
* --chart-bg: rgba(246, 238, 224, 0.88)
* --tooltip-bg: rgba(255, 250, 240, 0.98)
* --tag-bg: rgba(255, 246, 230, 0.88)
* --input-bg: rgba(255, 250, 240, 0.9)
* --hero-overlay: rgba(255, 248, 232, 0.24)
* --workflow-card-bg: rgba(255, 250, 240, 0.9)

所有主要组件都应读取这些 token，而不是写死黑色背景。

三、逐块修复截图中的问题区域

请重点检查并修复以下组件或对应模块：

1. Distribution / 主题问题分布
   要求：

* Light 模式下图表容器不得为深黑灰；
* 条形图背景、网格、label、数值必须可读；
* chart container 使用 --chart-bg；
* tooltip 使用 --tooltip-bg；
* 图表条颜色保留语义色，但降低饱和度。

2. Publishing / 发行与内容机会
   要求：

* 内部卡片不再使用深灰黑背景；
* 使用 light card-bg；
* 标签继续有语义色，但不可过深；
* 文本必须使用 light text-primary；
* 边框使用 light border token。

3. Role Workspace / 角色工作台
   要求：

* 整块不能是黑色大卡片；
* 使用 light panel-bg；
* 标题和说明文字可读；
* CTA 按钮保持可点击层级；
* 进入推荐工作流按钮在 Light 模式下清楚。

4. Workflow Hub / 工作流入口
   要求：

* 工作流入口卡片不能整块黑灰；
* 如果保留项目图片背景，Light 模式下应使用浅色蒙版，不是黑色蒙版；
* 卡片标题、描述、CTA 必须清晰；
* hover 状态在 Light 模式下也要有效。

5. Issue / Owner / Timeline / Signal / Data Catalog 等所有新增模块
   要求：

* 检查是否仍有硬编码 dark 背景；
* Light 模式下统一替换为浅色 token；
* 不允许局部出现大块黑色面板。

四、修复 Hero 和项目背景图遮罩

Light 模式下项目 Hero 可以保留暗色图片，但不能让 overlay 形成大片黑块。

要求：

1. Dark 模式：

   * 使用深色 overlay；
   * 保持沉浸感。

2. Light 模式：

   * 使用浅色 / 暖灰 overlay；
   * 图片可见但不抢文字；
   * 不允许整块黑色覆盖；
   * 文本区域可以有浅色毛玻璃背景；
   * bg-wukong 和 bg-zhongkui 在 Light 模式下仍可辨认。

五、修复 Dark / Light 切换完整性

请确认 Theme Toggle 真正影响所有模块。

要求：

1. 切换 Light 后，整个页面所有主要模块都进入 Light 主题；
2. 切换 Dark 后，所有模块回到 Dark 主题；
3. 主题状态写入 localStorage；
4. 刷新页面后保持选择；
5. workflow 页面也遵守主题；
6. 不允许首页 Light，workflow Dark；
7. 不允许某些模块永远 Dark。

六、图表与第三方图表样式修复

如果图表库使用 hardcoded dark theme，请根据当前 theme 动态传入：

* axis color
* grid color
* tooltip background
* tooltip text
* legend text
* chart background
* bar/line color

Light 模式下：

* 坐标轴应为深灰或棕灰；
* 网格线应为浅棕灰；
* tooltip 应为浅色；
* 图例文字必须可读；
* 不允许出现黑底 tooltip + 黑字，或浅底白字。

七、交互状态同步修复

Light 模式下 hover / selected / focus 也必须生效。

检查：

* KPI card hover
* Workflow card hover
* Signal card hover
* Publishing card hover
* Issue card selected
* Team card selected
* Timeline node hover
* SemanticTag hover
* Select / dropdown focus
* CTA button hover

Light 模式下交互效果：

* 使用轻微阴影；
* 使用深金 / 青玉 / 深红边框；
* 不使用黑色 glow；
* 不使用白色弱对比边框；
* selected 必须清楚。

八、AGENTS.md 防踩坑补充

请在 AGENTS.md 的 Known Failure Modes 或 UI Consistency Rules 中新增一条：

## Light Theme Anti-Regression

必须写入以下内容：

* Light 模式必须是完整主题，不得只切换局部背景；
* 所有 panel、card、chart、workflow、issue、timeline、role workspace 都必须使用 theme token；
* 禁止在组件中硬编码 bg-black、bg-zinc-950、bg-slate-950、rgba(0,0,0,...) 等导致 Light 模式残留黑块的样式；
* Hero 图片可以保留暗色氛围，但 Light 模式 overlay 不能形成黑色大块；
* 图表 tooltip、legend、axis、grid 必须支持 Light；
* 新增组件必须同时检查 Dark 和 Light 两套显示；
* 每次 UI 修改后必须测试 Dark 和 Light 两种模式。

九、验收标准

请逐项检查：

1. Light 模式下不再出现大块黑色背景面板；
2. Distribution 图表区域 Light 可读；
3. Publishing 内部卡片 Light 可读；
4. Role Workspace 不再是黑色大块；
5. Workflow Hub 卡片不再是黑灰底；
6. Hero 背景图 Light 模式下没有被黑色遮罩压死；
7. 所有主要面板使用 theme token；
8. Dark 模式没有被破坏；
9. Light 模式与 Dark 模式切换即时生效；
10. 刷新后主题保持；
11. workflow 页面也支持 Light；
12. 图表 tooltip / legend / axis 可读；
13. hover / selected / focus 在 Light 模式下正常；
14. npm run build 成功。

十、审阅流程

完成后先不要 commit，不要 push。

请输出：

1. 修改文件；
2. 哪些 hardcoded dark styles 被替换；
3. Theme token 如何补全；
4. Distribution / Publishing / Role Workspace / Workflow Hub 如何修复；
5. AGENTS.md 增加了什么防踩坑规则；
6. Dark 模式是否保持；
7. Light 模式修复结果；
8. npm run build 结果；
9. 本地预览地址；
10. 等待我审阅。

十一、审阅通过后提交 GitHub

当我明确回复以下任一意思：

* 审阅通过
* 可以提交
* 确认修改
* 可以 push
* 直接上传 GitHub

请直接执行，不再二次询问：

1. 确认当前分支为 main；
2. 只暂存本次 Light theme 修复相关文件；
3. 创建 commit：

git commit -m "fix: complete light theme token coverage"

4. 执行：

git push origin main

禁止：

* force push
* reset --hard
* 删除分支或 tag
* 修改 V1 分支
* 修改 v2-decision-support 分支
* 提交 auth.json、.env、token、API key、node_modules、.next

如果 GitHub 网络连接失败：

* 不反复重试；
* 不要求我提供 token 或密码；
* 只报告本地 commit hash 和失败原因。

最终只汇报：

* commit hash
* push 是否成功
* GitHub 目标分支
* Vercel 是否会由 main 自动触发重新部署
