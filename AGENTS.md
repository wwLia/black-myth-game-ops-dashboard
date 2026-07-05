# AGENTS.md

AGENTS.md 是本项目的主规范文件。后续 Codex 修改本项目时，以本文件为准；如出现旧版 agent.md 或零散规范，以 AGENTS.md 统一口径为准。

## Project Overview

项目名称：
Game Publishing Ops Command Center

当前公开主线版本：
V3 · Command Hub

中文定位：
游戏发行与玩家反馈行动中台原型。

当前项目基于《黑神话：悟空》Steam 公开评论样本，并以 Mock / Future Integration 方式示意《黑神话：钟馗》预发行工作流，构建游戏发行与玩家反馈行动中台原型。

产品目标：

* 识别玩家反馈中的关键风险与机会；
* 将评论和数据转化为结构化问题；
* 判断问题优先级和业务风险；
* 将问题分派给策划、技术、社区、发行、客服、项目管理等团队；
* 跟踪处理状态；
* 支持发行 Brief、社区 FAQ、KOL/UGC 选题和版本复盘。

## Versioning Rules

* 当前公开主线版本是 V3 · Command Hub。
* V1 和 V2 是历史可展示版本，不得被 main 后续改造覆盖。
* V3.0 / V3.1 / V3.2 属于内部实验过程，不作为公开版本名称使用。
* 后续小改可以写作 V3 incremental update，但主页面和 README 当前统一展示 V3 · Command Hub。
* 版本命名必须服务于产品叙事，不为每次失败尝试创建公开版本。

正式版本结构：

* V1 · Player Feedback Analytics
  * 定位：玩家评论数据清洗、基础指标、用户分层、情绪与主题分析。
  * 分支：demo-v1-original
  * 标签：v1.0-original
* V2 · Publishing Decision Support
  * 定位：将玩家反馈转化为发行、社区、产品和商务团队可执行的动作。
  * 分支：v2-decision-support
  * 标签：v2-before-command-center
* V3 · Command Hub
  * 定位：游戏发行与玩家反馈行动中台原型。
  * 当前主分支：main
  * 建议标签：v3-command-hub
  * 核心升级：从线性看板升级为中心总控 + 工作流分层的内部中台产品原型。

大版本变更必须同步检查 README、docs/PRODUCT_SPEC.md、lib/config/productVersion.ts 和 AGENTS.md。

## Known Failure Modes and Anti-Regression Rules

以下内容是 V3.0 / V3.1 / V3.2 内部实验过程中的踩坑记录，只用于防回归，不作为公开版本命名。

1. 不得把 Command Hub 首页做成线性 section 堆叠。
   错误表现：所有模块从上到下排列，用户必须一直向下滚动才能看到完整逻辑。
   正确做法：首页必须是中心总控 + 四周关键面板 + drill-down 工作流入口。

2. 不得把完整模块全部堆在首页。
   错误表现：首页承载完整 Issue Center、完整 Timeline、完整 Data Catalog、完整 Brief Generator。
   正确做法：首页展示关键 KPI、新闻、图表、时间线摘要和洞察；详细内容进入 workflow 页面。

3. 项目 Hero 图片不得出现在页面底部。
   错误表现：项目视觉图被放在长页面末尾。
   正确做法：Hero 必须位于首页 Command Core 中心区域，是首页视觉和项目上下文锚点。

4. 外部信号雷达不得被删除。
   错误表现：V2 新闻模块在后续中台版本中消失。
   正确做法：External Signal Radar 是发行、社区、商务视角的重要入口，首页需展示关键信号，详细内容进入 signals workflow。

5. Timeline 不得做成普通小卡片列表。
   错误表现：时间线只是几张普通卡片堆叠。
   正确做法：必须有时间轴、节点、连接线、事件详情、来源说明和项目差异化逻辑。

6. 角色视角不得只是标签按钮。
   错误表现：点击角色后只有按钮高亮，其他模块不变。
   正确做法：角色视角必须影响首页高亮、Issue 排序/过滤、Brief 重点、Owner View 和工作流入口。

7. 游戏 / 项目切换不得只是换标题。
   错误表现：悟空和钟馗共用同一套评论 KPI 或工单逻辑。
   正确做法：不同项目必须按生命周期启用不同 KPI 和模块；钟馗作为 pre-release 项目不能显示虚假 Steam 评论、游戏时长、推荐率、玩家负评工单。

8. Issue Center 不得所有卡片使用同一种强边框。
   错误表现：所有 Issue 外边框都是橙色，看不出优先级。
   正确做法：普通卡片使用中性边框；高优先级用左侧色条和标签；selected 才使用明显边框。

9. 标签不得全部同色，也不得无节制变成彩虹。
   错误表现：所有标签同色，或每个标签颜色过多导致混乱。
   正确做法：必须使用统一 Semantic Tag System，同一业务含义全局颜色一致，风险、团队、状态、动作、数据来源分别使用固定语义色。

10. 状态筛选不得平铺全部状态按钮。
    错误表现：Issue Center 右上角列出全部状态，占用大量空间。
    正确做法：状态筛选应使用下拉菜单或紧凑控件。

11. 首页不得出现大面积无意义空白。
    错误表现：玩家策略四象限与外部信号等模块之间出现大段空白。
    正确做法：使用 grid 布局、固定信息密度、摘要卡和工作流分层减少纵向断层。

12. Mock 数据不得进入真实业务结论。
    错误表现：把在线人数、新闻、未来接入数据放进核心真实结论。
    正确做法：Mock 只能作为结构演示，必须标注 Mock / Future Integration。

13. 不得为“看起来中台”而增加无意义模块。
    正确做法：所有模块必须服务于：发现问题 → 判断优先级 → 分派责任 → 执行动作 → 跟踪状态 → 复盘沉淀。

## Light Theme Anti-Regression

* Light 模式必须是完整主题，不得只切换局部背景。
* 所有 panel、card、chart、workflow、issue、timeline、role workspace 都必须使用 theme token。
* 禁止在组件中硬编码 bg-black、bg-zinc-950、bg-slate-950、rgba(0,0,0,...) 等导致 Light 模式残留黑块的样式。
* Hero 图片可以保留暗色氛围，但 Light 模式 overlay 不能形成黑色大块。
* 图表 tooltip、legend、axis、grid 必须支持 Light。
* 新增组件必须同时检查 Dark 和 Light 两套显示。
* 每次 UI 修改后必须测试 Dark 和 Light 两种模式。

## Product Principles

所有改动必须遵守：

1. 数据可信度优先于视觉复杂度。
2. 行动闭环优先于图表数量。
3. 业务结论必须能追溯到数据来源、规则推导或明确 Mock。
4. 不把 Mock 数据用于真实业务结论。
5. 不声称项目代表游戏科学、Valve、Steam 或 SteamDB 官方系统。
6. 不用评论数据直接推断销量、退款、留存或 ROI。
7. 所有建议都应使用“建议验证”“建议复核”“建议观察”等表达，避免确定性结论。
8. 任何新增功能都应服务于“发现问题、分派责任、执行动作、跟踪状态、沉淀复盘”。

## Data Boundaries

数据分四类：

* 真实样本：Steam 评论数据及直接统计；
* 分析推导：情绪、主题、用户分层、优先级、风险、建议动作；
* Mock 演示：在线人数、项目节点、处理状态、截止时间、内部数据接入示意；
* 未来可接入：Steam Web API、Steamworks、内部行为数据、版本节点、销量、退款、愿望单、客服工单、媒体/KOL/代理商数据。

禁止：

* 将 Mock 数据伪装为真实数据；
* 基于评论直接宣称销量或留存影响；
* 生成不存在的平台、语言、内部行为或商业数据；
* 展示用户链接或敏感账号信息。

## Homepage Layout Non-Negotiables

* 首页必须是 Command Hub Overview，不是长报告页。
* 首页第一屏必须看到：
  * 项目 / 游戏切换器；
  * 角色视角；
  * 中心 Hero / Command Core；
  * 关键 KPI；
  * 关键洞察；
  * 关键外部信号；
  * 至少一个关键图表；
  * mini timeline；
  * 工作流入口。
* 首页必须使用中心发散式 grid 或 equivalent layout。
* 首页不得把完整工作流模块全部展开。
* 首页所有关键面板必须能 drill down 到对应 workflow。
* 项目视觉资源优先使用 public/project-assets/bg-wukong.jpg 与 public/project-assets/bg-zhongkui.jpg。

## Workflow Routing Rules

* /workflow/issues 承载 Issue Center、Issue Detail、问题诊断和玩家策略四象限。
* /workflow/owners 承载团队责任和团队筛选。
* /workflow/signals 承载 External Signal Radar。
* /workflow/publishing 承载 Brief Generator、FAQ、KOL、UGC、媒体 Brief。
* /workflow/review 或 /workflow/timeline 承载真正 Timeline 和复盘输出。
* /workflow/data 承载 Data Catalog、Data Quality、Future Integrations、方法与边界说明。
* 首页卡片、KPI、图表、新闻、时间线节点必须支持 drill-down 到 workflow 页面。

## Multi-Project Rules

* 悟空项目 lifecycle = launched，可使用真实 Steam 评论样本。
* 钟馗项目 lifecycle = pre_release，不得复用悟空评论数据。
* 钟馗只能展示 Mock / Future Integration 的预发行信号、传播机会、媒体/KOL 准备、文化理解风险和未来接入。
* 不同项目必须有不同 KPI、不同模块启用状态和数据边界说明。
* 预发行项目不得展示虚构的 Steam 评论、推荐率、游戏时长、玩家负评工单、销量、退款、留存或内部行为数据。

## Role Workspace Rules

* 角色视角是工作模式，不是普通按钮。
* 选择角色后必须至少影响：
  * 首页重点高亮；
  * Issue 排序或过滤；
  * Owner View；
  * Brief / Signal / Timeline 的优先级；
  * 角色说明文案。
* 如果暂时无法完全重排，至少要实现显著高亮和入口优先级变化。
* 角色切换可以通过过滤、排序、高亮或模块权重变化体现，但不得改变真实数据口径。

## External Signal Radar Rules

外部信号用于每日环境扫描，不能替代内部数据结论。

要求：

* 每条信号必须标注 Mock、Future Integration 或 Public Reference；
* 外部信号可以生成 Brief、加入 Timeline 或关联 Mock Issue 示意；
* 外部信号不得直接推断销量、退款、留存、ROI 或全量玩家态度；
* 未来接入可包括 RSS、News API、GDELT、媒体监控、社媒舆情、KOL 数据和代理商反馈。

## Timeline Rules

* Timeline 必须使用时间轴结构，不得用小卡片列表替代。
* 悟空可以使用公开可靠来源和本地数据推导节点。
* 钟馗只能使用 Mock / Future Integration 节点。
* 每个真实节点必须有来源说明。
* 每个推导节点必须标注 Dataset Derived。
* Mock 节点不得用于真实结论。
* 时间线必须与 Issue、Signal、Brief、Review 工作流联动。
* 时间线用于表示项目进程和外部事件，不是新闻列表。

## Semantic Tag System Rules

所有标签、Badge、状态、负责人、风险、动作、优先级必须使用统一语义色系统。

必须覆盖这些业务含义：

* 情绪 / 推荐状态；
* 优先级；
* 影响等级；
* 证据强度；
* 业务风险；
* 团队；
* 建议动作；
* 当前状态；
* 问题类型；
* 数据来源。

必须强调：

* 所有标签统一使用 SemanticTag 或统一 tone mapping。
* 不允许各组件自行硬编码语义颜色。
* 同一业务含义跨模块颜色必须一致。

统一使用或维护这些函数：

* getIssueTypeTone
* getRiskTone
* getPriorityTone
* getImpactTone
* getEvidenceTone
* getTeamTone
* getActionTone
* getStatusTone
* getSentimentTone
* getDataSourceTone
* getCategoryTone

统一使用或维护共享组件：

* SemanticTag
* StatusTag
* DataSourceBadge
* MetricCard
* SectionCard
* PanelTitle

标签语义色规则：

* 情绪 / 推荐状态：正向 / 推荐使用 green / cyan；中性使用 slate / gray-blue；负向 / 不推荐使用 rose / red。
* 优先级：高优先级使用 amber + rose；中优先级使用 cyan / amber；低优先级使用 slate / cyan。
* 影响等级：高影响使用 rose + amber；中影响使用 amber；低影响使用 slate / cyan。
* 证据强度：高证据使用 green / cyan；中证据使用 amber；低证据使用 slate。
* 业务风险：退款风险 red / rose；口碑风险 rose；体验风险 amber；传播风险 purple；理解成本 cyan；配置风险 cyan / blue；待拆解风险 slate / amber。
* 团队 / 负责人：技术 cyan；策划 purple；发行 rose / purple；社区 green；客服 blue / slate；运营 amber；项目管理 indigo / cyan；商务 / 代理商协作 fuchsia / purple。
* 建议动作：修复 rose；复核 amber；验证 cyan；解释 purple；制作攻略 green；发布 FAQ amber；生成 Brief fuchsia / purple；持续观察 slate / cyan；分派处理 cyan；进入复盘 purple / amber。
* 状态：待验证 slate / amber；已分派 purple；验证中 cyan；处理中 amber；已回应 green；持续观察 cyan / slate；已关闭 green / slate；进入复盘 purple / amber。
* 问题类型：性能稳定性 cyan；首小时体验 rose / amber；战斗体验 purple；地图 / 引导 amber；剧情理解 cyan / purple；社区舆情 rose / purple；配置 / 安装 blue / cyan；退款 / 购买预期 rose；传播机会 green / cyan；内容素材机会 green / purple；其他待拆解 slate / amber。
* 数据来源：真实样本 green / cyan；分析推导 purple；Mock 演示 amber / purple；未来接入 cyan / blue。

## Issue Center Interaction Rules

行动工单中心是 Command Hub 的核心模块。

Issue 卡片必须支持：

1. hover 状态；
2. selected 状态；
3. focus 状态；
4. 点击后更新 selectedIssueId；
5. 问题详情同步显示；
6. 风险、负责人、状态、动作标签保持全局语义色一致；
7. 高风险、高影响、高优先级问题必须比普通问题更突出；
8. 空状态必须显示明确提示。

Issue Detail 必须紧接 Issue Center 之后，不得放到页面后段。

页面使用逻辑必须保持：
态势 → 判断 → 工单 → 详情 → 责任团队 → 诊断证据 → 策略分流 → 发行输出 → 复盘 → 数据边界。

## Code Organization Rules

优先整理为清晰结构：

app/
components/
dashboard/
command-center/
shared/
lib/
data/
analytics/
workflow/
mappings/
mock/
types/
docs/

要求：

* 业务计算逻辑不要散落在 JSX 中；
* 指标计算放在 lib/analytics；
* 问题工单和状态流转逻辑放在 lib/workflow；
* 标签、团队、风险、状态映射放在 lib/mappings；
* 类型统一放在 types；
* 通用 UI 放在 components/shared；
* 不重复硬编码颜色和业务标签。

## UI Rules

视觉方向：
Neon Shrine / 东方赛博朋克数据中台。

要求：

* 专业、清晰、可读；
* 风险、优先级、状态、团队、动作必须使用语义化颜色；
* 顶部 KPI、行动中心、决策摘要、问题工单必须突出；
* 不使用大面积强闪烁、强 glitch 或影响阅读的装饰；
* 不让评论列表撑满页面；
* 移动端不横向溢出；
* 页面仍像专业内部数据产品，不像活动海报。

## Visual QA Checklist

每次 UI / layout 修改后必须检查：

* 首页是否仍然是中心发散式，而不是线性长页；
* Hero 是否在首页中心；
* 首页是否有 KPI、图表、信号、时间线、洞察；
* 角色切换是否影响页面重点；
* 项目切换是否影响数据和模块；
* Issue 标签是否语义一致；
* 状态筛选是否紧凑；
* 无明显大面积空白；
* npm run build 是否通过。

## Build and Test Commands

常规检查：

* npm install
* npm run build
* npm run dev

修改完成后必须运行 npm run build。

## Git Rules

禁止：

* force push
* reset --hard
* 删除分支或 tag
* 修改 V1 分支
* 修改 v2-decision-support 分支
* 提交 auth.json、.env、token、API key
* 提交 node_modules、.next

审阅前不要 commit，不要 push，不要创建 tag。

用户明确审阅通过后，才能 commit、tag 和 push。
