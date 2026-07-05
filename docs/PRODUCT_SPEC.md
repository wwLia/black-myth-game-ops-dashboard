# Product Spec

## 产品定位

当前版本：V3 · Command Hub

Game Publishing Ops Command Center 是一个多项目游戏发行中台总控原型。它基于《黑神话：悟空》公开 Steam 评论样本，并以 Mock / 未来接入方式示意《黑神话：钟馗》预发行工作流，模拟游戏公司如何先在 Command Hub 首页总览项目态势，再进入不同 workflow 页面完成问题识别、优先级判断、责任团队、处理动作、发行机会和复盘沉淀。

当前 V3 的核心不是新增更多图表，而是通过 Command Core 和工作流页面形成中台式工作枢纽。

该项目不是官方系统、内部生产系统，也不代表游戏科学、Valve、Steam 或 SteamDB。

## 目标用户

* 发行负责人
* 社区运营
* 项目管理
* 策划
* 技术
* 客服
* 商务 / 代理商协作团队

## 核心业务问题

* 当前项目处于什么生命周期，可用数据边界是什么？
* 哪些玩家反馈最值得优先处理？
* 哪些问题需要分派给哪个团队？
* 哪些问题只是需要观察，哪些需要立即处理？
* 哪些正向内容值得转化成发行素材？
* 哪些外部信号需要进入 Brief、时间线或 Mock Issue 关联？
* 当前结论由哪些数据支持，边界是什么？

## 核心工作流

数据发现问题 → 判断优先级 → 分派责任团队 → 制定动作 → 跟踪状态 → 验证结果 → 沉淀复盘。

## 页面结构

1. 首页：顶部全局控制区、中心项目 Hero / Command Core、6 个工作流摘要卡、角色默认入口。
2. `/workflow/overview`：完整项目态势 KPI、数据质量、样本边界和生命周期说明。
3. `/workflow/issues`：Issue Center、Issue Detail、筛选、玩家四象限和问题诊断。
4. `/workflow/owners`：Owner View、团队筛选、阻塞项和协作建议。
5. `/workflow/signals`：External Signal Radar、行业新闻、竞品动态、平台活动、KOL / 社区热点。
6. `/workflow/publishing`：Brief Generator、FAQ、KOL 选题、媒体 Brief 和传播机会。
7. `/workflow/review`：Project Timeline、Review Output、问题关闭状态和复盘沉淀。
8. `/workflow/data`：Data Catalog、Data Quality、Future Integrations 和数据边界说明。

## 多项目规则

* 《黑神话：悟空》生命周期为 launched，可展示真实 Steam 评论样本、推荐状态、游戏时长和评论文本。
* 《黑神话：钟馗》生命周期为 pre_release，当前没有真实 Steam 评论、游戏时长或玩家反馈工单。
* 预发行项目只能展示 Mock 外部信号、发行筹备 Brief、文化理解风险 Mock 和未来数据接入说明。
* 不用预发行 Mock 数据生成真实评论 KPI、玩家负评工单、销量、退款、留存或 ROI 结论。

## 角色视角

角色视角在 V3 中会影响首页摘要卡排序/高亮、默认工作流入口，并继续影响工作流页中的 Issue、Brief、Owner、External Signal、Timeline 和 Review Output 的排序、过滤或高亮。

* 发行负责人：风险、机会、Brief、外部信号。
* 社区运营：FAQ、攻略、玩家沟通、社区回应。
* 项目管理：责任团队、状态、截止时间、时间线和复盘。
* 策划：战斗、地图、机制和后期体验。
* 技术：性能、配置、崩溃和证据强度。
* 客服：安装、退款、重复咨询和 FAQ。
* 商务 / 代理商：媒体 Brief、KOL、UGC 素材和外部协作信号。

## External Signal Radar

外部信号雷达用于每日外部环境扫描，当前使用 Mock、Public Reference 和 Future Integration 标注。

信号可示意：

* 生成 Brief；
* 加入 Project Timeline；
* 关联 Mock Issue；
* 作为发行、社区、商务和项目管理角色的工作重点。

外部信号不能替代内部数据结论，也不能直接推断销量、退款、留存、ROI 或全量玩家态度。

## Project Timeline

Project Timeline 在 V3 中放在 `/workflow/review` 的核心区域，不在首页展开完整内容。时间线使用“Product Curve / 产品曲线 + Event Nodes / 时间节点 + Source Audit / 来源审计”结构。

* 悟空项目可展示公开来源节点和本地 Steam 评论样本推导节点。
* 钟馗项目仅展示 Mock / Future Integration 预发行节点。
* 每个真实或推导节点都必须有 source_url 或 source_note。
* 时间线节点可进入 Issue、Signal、Publishing、Review 或 Data 工作流。

## MVP 范围

* 玩家反馈识别
* 问题工单中心
* 决策摘要
* 责任团队分派
* 发行 Brief 示意
* 数据质量提示
* Mock 状态流转和项目时间线

## 非目标范围

* 不接入复杂实时 API。
* 不生成官方销量、退款、留存、ROI 或因果结论。
* 不实现真实权限系统、真实工单系统或真实导出链路。
* 不混用 Mock 数据和真实结论。

## 后续扩展

* 接入版本节点与补丁日志。
* 接入客服工单、社区平台、KOL 与媒体数据。
* 接入内部行为数据、愿望单、销量、退款等业务指标。
* 增加真实任务流转、权限和导出能力。
