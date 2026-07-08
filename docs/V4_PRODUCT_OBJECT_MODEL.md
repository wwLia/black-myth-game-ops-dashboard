# V4 Product Object Model

## Product Objects

| Object | Definition | Primary Fields |
|---|---|---|
| Project 项目 | Game project and lifecycle boundary. | id, lifecycle, theme, enabled modules, data boundary |
| Metric 指标 | KPI or operational metric. | value, trend, source, drill-down route |
| Chart 图表 | Data visualization. | series, axis, tooltip, source, insight |
| Insight 洞察 | Interpretation generated from chart/evidence. | finding, evidence, source, confidence |
| Decision 决策 | Fact -> judgment -> action pair. | fact, judgment, action, ownerRole |
| Evidence 证据 | Traceable support for issue/action/report. | source, chart, feedback, boundary |
| QuadrantSegment 玩家分层 | Player segment from playtime and sentiment. | playtime side, sentiment side, count, action |
| Issue 问题 | Structured problem or opportunity. | type, severity, priority, status, evidence, workflow |
| ActionTicket 行动工单 | Executable action created from issue/insight. | issueId, ownerRole, status, deadline, nextStep, review |
| Workflow 工作流 | Product workspace that owns a type of work. | key, route, availability, disabled reason |
| OwnerRole 负责人角色 | Role owner, not personal name. | role, workload, progress, related issues/actions |
| ReportItem 报告条目 | Executive or review output. | kind, summary, ownerRole, action, source |
| RouteTarget 路由目标 | App page or workspace target. | key, route, page label, disabled behavior |
| DataBoundary 数据边界 | Real/derived/mock/future/public provenance. | source type, explanation, allowed usage |
| Tag 标签 | Typed semantic badge. | type, label, tone, explanation |

## Object Chain

```text
数据 / 评论 / 外部信号
-> Chart 图表
-> Insight 洞察
-> Issue 问题
-> ActionTicket 行动工单
-> OwnerRole 负责人角色
-> Workflow 工作流
-> ReportItem 报告 / 复盘
```

## Rules

- A chart without insight is not a product workflow.
- An issue without evidence, owner role, status, workflow, and action ticket is incomplete.
- An action ticket must have status, next step, and review output.
- A report item must trace back to an insight, action, boundary, or review.
- Tags must describe one semantic layer only. `分析推导` belongs to `source`, not category/status/workflow/priority.
- Project lifecycle determines what objects are enabled. Zhongkui cannot enable real player feedback objects.