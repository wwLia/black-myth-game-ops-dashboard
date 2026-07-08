# Game Publishing Ops Command Center V4 面试展示产品文档

版本：V4 Demo Interview Edition
日期：2026-07-08
定位：跨职能团队的游戏发行与玩家反馈行动中台原型

## 1. 产品定位

V4 不是单纯的数据看板，也不是最后生成一份报告的工具，而是一个按项目负责人决策顺序组织的内部行动中台。它把项目状态、外部信号、数据分析、管理层摘要、问题定位、行动工单、团队流转、版本复盘和数据边界串成一条可追溯链路。

最新版本的关键架构变化是：管理层摘要不是末端输出，而是“洞察与判断层”。先通过外部信号和数据分析形成管理层摘要，明确当前风险、机会、证据强度和边界，再决定哪些事项需要进入 Issue & Ticket Hub 做问题定位和责任分派。

核心链路：

```mermaid
flowchart LR
  A["项目总览 Project Overview"] --> B["外部信号 External Signals"]
  A --> C["数据分析 Data Analytics"]
  B --> D["管理层摘要 Executive Summary"]
  C --> D
  D --> E["问题与工单中心 Issue & Ticket Hub"]
  E --> F["商务与内容管理 Business & Content"]
  E --> G["团队责任与复盘 Team & Review"]
  E --> H["版本时间线与复盘 Timeline & Review"]
  F --> I["数据资产与方法说明 Data Assets & Method"]
  G --> I
  H --> I
```

一句话说明：V4 的主流程是“看项目态势 -> 收集外部和数据证据 -> 形成管理层洞察 -> 定位问题 -> 分派行动 -> 跟踪责任 -> 复盘沉淀 -> 校准数据边界”。

## 2. 最新导航架构

| 导航顺序 | 模块 | 产品职责 | 关键决策 |
| --- | --- | --- | --- |
| 1 | 项目总览 Project Overview | 项目状态入口，展示生命周期、核心 KPI、风险机会、工作台入口 | 当前项目是否健康，优先看哪里 |
| 2 | 外部信号 External Signals | 环境扫描，承载媒体、平台、社区、KOL、公开参考和 Mock / Future 信号 | 哪些外部变化需要进入摘要判断 |
| 3 | 数据分析 Data Analytics | 量化证据层，承载趋势、主题分布、散点图、玩家四象限、数据质量 | 样本里真正出现了什么趋势和结构 |
| 4 | 管理层摘要 Executive Summary | 洞察与判断层，把信号和数据变成负责人可读的风险、机会、建议和边界 | 哪些事项值得定位成问题，哪些只能观察 |
| 5 | 问题与工单中心 Issue & Ticket Hub | 执行入口，承载 Issue、ActionTicket、证据、Owner、状态和下一步 | 谁接手，怎么处理，状态如何 |
| 6 | 商务与内容管理 Business & Content | 对外输出和内容沉淀，承载 Brief、FAQ、KOL、UGC、媒体口径 | 哪些反馈转成内容或传播动作 |
| 7 | 团队责任与复盘 Team & Review | 跨团队协同，承载负责人角色、RACI、阻塞、周会复盘 | 团队责任是否清楚，是否有阻塞 |
| 8 | 版本时间线与复盘 Timeline & Review | 版本和技术门禁，承载补丁、QA、构建、发布节点和版本复盘 | 哪些事项进入版本节奏 |
| 9 | 数据资产与方法说明 Data Assets & Method | 可信度治理，承载数据目录、质量、来源、不可用模块和未来接入 | 这个结论能不能讲，未来要接什么系统 |

这个顺序体现的是项目负责人实际看 Demo 的顺序：先看态势，再看证据，再看摘要判断，然后才进入问题和行动。

## 3. 使用场景

| 场景 | 典型问题 | V4 支持方式 |
| --- | --- | --- |
| 上线后运营复盘 | 玩家负反馈集中在哪些主题？是否需要进入补丁、FAQ 或社区回应？ | 悟空项目使用阿里云天池 Black Myth: Wukong Steam launch review dataset 的聚合统计与可追溯明细样本，展示主题分布、推荐状态、时长 x 情绪散点图、玩家四象限、Issue & Ticket Hub |
| 项目周会 / 负责人汇报 | 当前摘要判断是什么？哪些事项值得进入 Issue？谁负责？ | Project Overview -> Executive Summary -> Issue Detail -> ActionTicket -> Team & Review |
| 社区与发行响应 | 哪些问题需要 FAQ？哪些正向反馈能转成 KOL / UGC / 媒体 Brief？ | External Signals、Executive Summary、Business & Content |
| 技术与版本门禁 | 性能、配置、崩溃、补丁验证是否应进入版本复盘？ | Executive Summary 先判断优先级，Timeline & Review 只承载技术稳定、构建健康、QA 风险和发布节点 |
| 预发行准备 | 钟馗没有真实玩家评论时，如何展示预发行流程而不伪造数据？ | 禁用 Player Feedback，使用 Mock / Future Integration 标注外部信号、媒体/KOL 准备、文化理解风险和未来接入条件 |
| 数据治理说明 | 哪些结论能讲，哪些不能讲？ | Data Assets & Method 说明真实样本、分析推导、Mock 演示、未来接入边界 |

## 4. 用户角色与诉求

| 用户角色 | 核心诉求 | 主要入口 |
| --- | --- | --- |
| 项目负责人 / 制作人 | 先看摘要判断，再决定问题定位、优先级和责任归属 | Project Overview、Executive Summary、Issue & Ticket Hub |
| 发行负责人 | 判断传播风险、内容机会、外部信号和 Brief 优先级 | External Signals、Executive Summary、Business & Content |
| 社区运营 / 客服 | 从玩家反馈中提炼 FAQ、回应边界、重复问题和玩家情绪 | Player Feedback、Issue Detail、Business & Content |
| 技术负责人 | 识别性能、配置、崩溃、构建稳定相关问题 | Data Analytics、Issue & Ticket Hub、Timeline & Review |
| 策划 / 内容负责人 | 区分首小时体验、深度体验、战斗、地图、剧情文化问题 | 玩家四象限、散点图、Executive Summary、Business & Content |
| 项目管理 | 跟踪 Owner、状态、阻塞、截止时间和复盘节点 | Issue & Ticket Hub、Team & Review、Timeline & Review |
| 数据 / BI / 中台产品 | 维护指标口径、来源标签、数据边界和未来接入 | Data Assets & Method |

角色视角是工作模式，不是普通筛选按钮。切换角色后，首页高亮、Issue 排序/过滤、Owner 视图、Brief / Signal / Timeline 入口优先级会变化，但不会改变真实数据口径。

## 5. 项目与数据边界

| 项目 | 生命周期 | 可用数据 | 禁止展示 |
| --- | --- | --- | --- |
| 黑神话：悟空 | 上线运营 | 阿里云天池 Steam 评论聚合统计 15,869 条、可追溯明细样本 2,500 条、分析推导、公开参考、Mock 内部流转 | 不用评论直接推断销量、退款、留存、ROI；不声称代表官方系统 |
| 黑神话：钟馗 | 预发行 | Mock / Future Integration 的预发行信号、媒体/KOL 准备、文化理解风险、未来接入说明 | 不复用悟空评论、推荐率、游戏时长、真实玩家四象限、上线后负评工单 |

数据来源标签：

| 类型 | 口径 |
| --- | --- |
| 真实样本 | 阿里云天池 Steam 评论聚合统计与可追溯明细样本 |
| 分析推导 | 基于情绪、主题、时长、用户分层、规则映射形成的判断，必须建议复核 |
| 公开参考 | 可公开引用的市场、平台或项目节点信息 |
| Mock 演示 | 用于展示内部状态、流程、截止时间、责任流转，不作为真实业务结论 |
| 未来接入 | 需要未来连接 Steamworks、客服、项目管理、CI/QA、媒体/KOL、内部 BI 等系统 |

## 6. 指标口径

| 指标 | 适用项目 | 口径 | 数据边界 |
| --- | --- | --- | --- |
| 评论样本量 | 悟空 | 聚合统计 15,869 条；可追溯明细样本 2,500 条 | 代表样本，不代表全量玩家 |
| 推荐率 | 悟空 | 推荐评论数 / 样本评论总数 | 不能直接推断销量或留存 |
| 负向反馈量 | 悟空 | 不推荐或负向情绪样本数 | 用于摘要判断和问题池优先级线索 |
| 平均游戏时长 | 悟空 | 样本评论关联的 playtime 平均值 | 用于体验阶段判断，不代表全体玩家 |
| 主题分布 | 悟空 | 按评论主题聚合，如性能、战斗、地图、剧情文化、购买预期 | 主题分类为分析推导，需要复核 |
| 问题分布 | 悟空 | 从主题、负向倾向、影响等级推导 Issue 类别 | 用于定位问题，不是最终事实 |
| 时长 x 情绪散点图 | 悟空 | 以主题/用户分层聚合，x=游戏时长，y=情绪分数 | 支持 hover、click、关联 Issue / Feedback |
| 玩家四象限 | 悟空 | 低/高时长 x 正/负向情绪：早期流失风险、深度体验问题、初始好感用户、核心口碑用户 | Dashboard 摘要、Data Analytics、Feedback、Issue 来源、Executive Summary 共用 |
| 外部信号数 | 悟空 / 钟馗 | 新闻、平台、社区、媒体/KOL、公开参考或 Mock 信号 | 用于环境扫描，进入摘要判断前必须标注来源 |
| 摘要判断项 | 悟空 / 钟馗 | 由外部信号、数据分析、数据边界共同形成的风险、机会、行动建议 | 只能表达“建议验证 / 建议复核 / 建议观察” |
| 行动工单数 | 悟空 / 钟馗 | 已结构化为 ActionTicket 的事项 | 悟空优先追溯评论或推导证据；钟馗只展示 Mock / Future 边界 |
| 版本健康 / 里程碑 | 悟空 / 钟馗 | 发布节点、补丁验证、QA 风险、复盘状态 | 内部状态在 Demo 中多为 Mock / Future Integration |

## 7. 筛选维度

| 模块 | 筛选维度 |
| --- | --- |
| 顶部控制栏 | 项目、阶段、角色视角、时间范围、Dark / Light |
| Project Overview | 项目生命周期、KPI 类型、来源标签、关键风险/机会 |
| External Signals | 信号类型、情绪倾向、来源类型、影响范围、关联工作流 |
| Data Analytics | 主题、情绪、推荐状态、游戏时长、玩家四象限、来源类型 |
| Executive Summary | 风险、机会、行动建议、复盘项、边界项、来源类型 |
| Player Feedback | 主题、情绪、四象限、评论证据、数据边界；钟馗禁用 |
| Issue & Ticket Hub | 优先级、影响等级、状态、负责人角色、关联象限、关联工作流 |
| Action Workbench | 状态、优先级、影响等级、负责人角色、截止时间、源 Issue / 源 Insight |
| Business & Content | Brief、FAQ、KOL、UGC、媒体口径、来源类型 |
| Team & Review | 团队负责人角色、任务状态、阻塞状态、RACI 场景 |
| Timeline & Review | 时间节点状态、来源类型、版本门禁、复盘节点 |
| Data Assets & Method | 数据来源、质量说明、未来接入、不可用模块 |

## 8. 异常与预警规则

| 异常类型 | 触发规则 | 系统处理 |
| --- | --- | --- |
| 摘要判断风险 | 管理层摘要引用 Mock 或分析推导但未标注边界 | 摘要项显示来源标签，并要求“建议复核 / 建议验证 / 建议观察” |
| 高优先级问题 | 负向样本集中、影响等级高、摘要判断要求进入行动 | Issue 左侧色条和标签突出，进入 Issue & Ticket Hub |
| 工作流错配 | 内容、剧情、FAQ、KOL、UGC 被误导向版本发布 | 通过 issueWorkflowMap 映射到 Business & Content，不默认进入 Timeline |
| 技术风险 | 性能、配置、安装、崩溃、构建稳定、补丁验证 | 进入 Timeline & Review |
| 数据不可用 | 钟馗无真实玩家评论、推荐率、时长、四象限 | 模块 disabled，展示 Future Integration / 启用条件，不跳转 |
| 数据边界风险 | Mock 数据或分析推导被用于真实结论 | 所有 KPI、Summary、Issue、Ticket 显示来源标签和边界说明 |
| 无关联工作流 | Issue 未命中特定映射 | 保留在 Issue & Ticket Hub 继续拆解，不默认进入版本页 |
| 空状态 | 筛选后无 Issue / Ticket / Feedback | 展示明确空状态和恢复筛选入口 |
| 角色权限不足 | 非对应角色尝试执行分派或导出 | Demo 中以角色视图限制操作范围；真实产品应接 RBAC |

## 9. 权限范围

Demo 当前体现的是“角色视角 + 操作边界”，真实产品化建议扩展为 RBAC。

| 权限角色 | 可看 | 可操作 | 不可操作 |
| --- | --- | --- | --- |
| 项目负责人 | 全局概览、管理层摘要、全部工作台、复盘输出、数据边界 | 确认摘要判断、调整优先级、发起复盘、确认导出 | 不能绕过数据边界直接生成确定性业务结论 |
| 发行 / 商务 | 外部信号、摘要机会项、内容机会、Brief、媒体/KOL | 生成 Brief、标记传播风险、关联内容工作流 | 不能修改技术 Issue 状态 |
| 社区 / 客服 | 玩家反馈、FAQ、Issue 证据、回应边界 | 标记回应状态、生成 FAQ 候选、补充社区观察 | 不能把样本反馈声明为全量玩家态度 |
| 技术 | 技术 Issue、配置/崩溃/构建、版本复盘 | 更新验证状态、补充技术复核、关联补丁节点 | 不能处理内容/传播类工作流归属 |
| 策划 / 内容 | 战斗、地图、剧情文化、内容素材机会 | 拆解体验问题、沉淀解释口径、关联内容 Brief | 不能直接关闭技术稳定性问题 |
| 项目管理 | Owner、RACI、状态、阻塞、截止时间 | 跟踪流转、发起周会复盘、汇总阻塞 | 不能修改原始数据口径 |
| 数据 / BI | 数据资产、口径、质量、来源、未来接入 | 维护数据说明和标签规则 | 不能替业务团队替代决策 |

## 10. 下钻路径

| 入口 | 下钻目标 | 规则 |
| --- | --- | --- |
| Project Overview KPI | External Signals / Data Analytics / Issue & Ticket Hub | 先进入对应证据层或行动层，不跳空页面 |
| External Signal | Executive Summary / Business & Content / Timeline | 外部信号先进入摘要判断，再决定是否生成内容或时间线事项 |
| Data Analytics 图表 | Executive Summary / Player Feedback / Issue & Ticket Hub | 图表证据先支持摘要判断，再定位问题 |
| Executive Summary 条目 | Issue & Ticket Hub / Business & Content / Timeline / Data Assets | 风险进 Issue，机会进内容，复盘进 Timeline，边界进 Data Assets |
| KPI：Open Issues / 高优先级 | Issue & Ticket Hub | 默认选中对应 Issue 详情 |
| 玩家四象限 | Player Feedback + Issue / Business & Content | 负向象限进反馈和工单；正向象限进内容机会 |
| 散点图点位 | Segment Detail / Issue / Feedback | 点击后显示主题、样本量、推荐率、Owner、行动建议 |
| Issue 行 | Issue Detail | 只选中详情，不直接跳转 |
| Issue 关联工作流 CTA | issueWorkflowMap 对应工作台 | 技术进 Timeline，内容进 Business & Content，外部舆情进 Signals |
| ActionTicket | Issue & Ticket Hub 内同步工单详情 | 展示源 Issue、源 Insight、评论摘录、下一步、截止时间 |
| Owner | Team & Review | 进入角色任务、RACI、阻塞和协作建议 |
| 数据来源标签 | Data Assets & Method | 查看口径、质量、限制和未来接入 |

## 11. 导出能力

当前 Demo 重点展示信息架构和闭环，导出能力以产品设计说明呈现。注意：管理层摘要既是洞察层工作台，也可以作为汇报材料导出，但它不是行动链路的最后一步。

| 导出对象 | 使用者 | 格式 | 内容 |
| --- | --- | --- | --- |
| 管理层摘要 | 项目负责人、发行负责人 | Markdown / PDF / PPT 摘要 | 关键发现、风险、机会、建议动作、数据边界 |
| Issue / ActionTicket 列表 | 项目管理、各 Owner | CSV / Excel / 项目管理系统任务 | Issue、优先级、影响、Owner、状态、下一步、截止时间 |
| 玩家反馈证据包 | 社区、客服、策划、技术 | CSV / Markdown | 评论摘录、推荐状态、时长、主题、象限、数据边界 |
| FAQ / Brief / KOL / UGC 候选 | 发行、社区、内容 | Markdown / Docs | 问题解释、回应边界、素材点、目标渠道 |
| Timeline / Review | 项目管理、负责人 | Markdown / PDF | 时间线、版本门禁、复盘结论、待验证项 |
| 数据资产与方法说明 | 数据 / BI / 审阅方 | Markdown | 指标口径、来源、质量、不可用模块、未来接入 |

导出原则：所有导出必须保留 source 标签、data boundary、生成时间和适用项目，避免 Mock 或分析推导被误读为真实结论。

## 12. 负责人流转

ActionTicket 是 V4 的核心行动对象，但它不是从原始图表直接生成，而是从“管理层摘要确认值得进入行动的问题”向下生成。

| 字段 | 说明 |
| --- | --- |
| projectId | 所属项目，防止悟空和钟馗数据串台 |
| sourceIssueId / sourceInsightId | 追溯结构化问题和摘要洞察来源 |
| sourceCommentId / sourceCommentExcerpt / sourceReviewText / sourceReviewMeta | 悟空用于追溯评论证据；钟馗为空或 Future / Mock |
| category / severity / priority | 问题类型、影响等级、优先级 |
| ownerRole | 只显示负责人角色，不使用真实人名 |
| workflowId | 指向具体二级工作台 |
| actionStatus / status | 行动状态与问题状态 |
| nextAction / dueLabel | 下一步和截止时间 |
| relatedRoutes | 关联反馈、图表、摘要、工作流 |
| evidenceSource / sourceType | 证据和来源边界 |

状态流转：

```mermaid
stateDiagram-v2
  [*] --> 摘要判断
  摘要判断 --> 待验证: 判断值得进入问题定位
  待验证 --> 已分派: 证据足够形成行动项
  已分派 --> 验证中: Owner 接手复核
  验证中 --> 处理中: 确认进入修复/解释/Brief/FAQ/观察
  处理中 --> 已回应: 对外回应或内部动作完成
  处理中 --> 持续观察: 证据不足或等待更多数据
  已回应 --> 进入复盘
  持续观察 --> 进入复盘
  进入复盘 --> 已关闭: 复盘结论沉淀
```

分派规则：

| 问题类型 | 默认 OwnerRole | 工作流 |
| --- | --- | --- |
| 性能、崩溃、配置、安装、构建稳定 | 技术负责人 | Timeline & Review |
| 首小时体验、战斗、地图、引导、深度体验 | 策划负责人 / 技术负责人 | Issue & Ticket Hub / Timeline |
| 剧情文化、本地化、内容素材机会 | 策划负责人 / 内容负责人 / 社区负责人 | Business & Content |
| 社区舆情、传播风险、平台信号 | 社区负责人 / 发行负责人 | External Signals |
| FAQ、KOL、UGC、媒体 Brief | 发行负责人 / 社区负责人 / 内容负责人 | Business & Content |
| 截止时间、阻塞、跨团队协同 | 项目管理 | Team & Review |

## 13. 复盘机制

复盘不是最后单独写报告，而是从摘要判断和 Issue 生成时就保留证据链。

| 复盘对象 | 复盘问题 | 输出 |
| --- | --- | --- |
| Executive Summary | 这个洞察是否来自清晰证据？是否说过头？是否正确进入 Issue 或观察池？ | 摘要判断修订记录 |
| Issue | 这个问题是否真实存在？证据是否足够？是否命中正确工作流？ | Issue Review Note |
| ActionTicket | Owner 是否接手？下一步是否完成？是否需要升级？ | 工单状态和处理结果 |
| Brief / FAQ / 内容 | 对外口径是否解决误解或支持传播？ | FAQ、Brief、UGC/KOL 候选沉淀 |
| Timeline | 是否影响版本节奏、补丁计划或里程碑？ | 版本复盘节点 |
| 数据资产 | 哪些数据源不够？下次应接入什么系统？ | Data Assets & Method 更新 |

复盘节奏建议：

| 节奏 | 内容 |
| --- | --- |
| 每日 | External Signals、摘要风险项、重大负向 Issue、高优先级 ActionTicket |
| 每周 | Executive Summary 更新、Owner 状态、阻塞、FAQ/Brief 输出、版本风险 |
| 版本节点 | Timeline、补丁验证、Issue 关闭率、复盘结论 |
| 阶段复盘 | 数据边界、未来接入、流程有效性、跨团队协作问题 |

## 14. 面试展示路径

1. 先停在 Project Overview，说明 V4 是行动中台，不是图表看板。
2. 打开 External Signals，说明外部环境先作为信号进入判断层，不直接替代内部结论。
3. 进入 Data Analytics，展示悟空真实样本、趋势、主题分布、散点图和玩家四象限。
4. 进入 Executive Summary，强调这是洞察与判断层：把信号和数据变成“建议复核 / 建议验证 / 建议观察”的负责人摘要。
5. 进入 Issue & Ticket Hub，展示摘要判断如何下钻成 Issue，Issue 行点击只选中详情，ActionTicket 展示源评论、源 Insight、Owner、状态、下一步和边界。
6. 进入 Business & Content，说明负向反馈如何变成 FAQ / 社区解释，正向样本如何变成 KOL / UGC / 媒体 Brief。
7. 进入 Team & Review 和 Timeline & Review，展示负责人角色、RACI、阻塞、版本门禁和复盘机制。
8. 切换钟馗，说明预发行项目的数据隔离：Player Feedback 禁用，不展示悟空评论，只展示 Mock / Future Integration 的预发行工作流。
9. 最后打开 Data Assets & Method，主动说明数据可信度、不可支持的结论和未来接入。

## 15. Demo 能支持的真实决策

可以支持：

- 在管理层摘要层判断哪些风险、机会值得进入问题定位。
- 悟空玩家反馈中哪些主题建议优先复核。
- 哪些问题应进入技术/版本复盘，哪些进入内容/FAQ/KOL/UGC，哪些进入外部信号观察。
- 某个 Issue 的证据、影响、负责人角色、状态和下一步是什么。
- 哪些正向反馈适合沉淀为传播素材，哪些负向反馈需要解释或修复。
- 管理层摘要中哪些结论可以讲，哪些必须标注为待验证或 Mock / Future。
- 钟馗预发行阶段哪些模块不可用，未来需要接入哪些系统后才能启用。

不支持：

- 不能用评论样本直接推断销量、退款、留存或 ROI。
- 不能代表游戏科学、Valve、Steam 或 SteamDB 官方系统。
- 不能把钟馗 Mock 数据包装成真实玩家反馈。
- 不能把分析推导当成无需人工复核的事实结论。
