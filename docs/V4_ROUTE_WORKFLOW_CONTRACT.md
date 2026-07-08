# V4 Route Workflow Contract

## Primary Sidebar Route Table

| Sidebar key | Workflow ID | Target view |
| --- | --- | --- |
| dashboard | dashboard | Project Overview / 项目总览 |
| signals | external-signals | External Signals / 外部信号 |
| analytics | data-analytics | Data Analytics / 数据分析 |
| report | report-center | Executive Summary / 管理层摘要 |
| issues | issue-center | Issue & Ticket Hub / 问题与工单中心 |
| content | content-management | Business & Content / 商务与内容管理 |
| owners | team-owners | Team & Review / 团队责任与复盘 |
| release | build-release | Timeline & Version Review / 版本时间线与复盘 |
| settings | settings | Data Assets & Method / 数据资产与方法说明 |

## Secondary Route Table

| Entry source | Workflow ID | Target view |
| --- | --- | --- |
| Dashboard Project Overview card | project-overview | Project Overview |
| Quadrant / review KPI / feedback filter | player-feedback | Player Feedback; disabled for Zhongkui |
| Issue detail / action ticket CTA | action-workbench | Issue & Ticket Hub |
| Action Workbench capability | action-workbench | Hidden secondary surface merged into Issue & Ticket Hub |
| Team panel / owner CTA | team-owners | Team & Review |
| Boundary link / data-source tag | settings | Data Assets & Method |

## Workflow Hub Route Table

| Workflow | Allowed target |
| --- | --- |
| external signals | signals |
| executive summary | report |
| data analytics | analytics |
| player feedback | feedback, disabled for Zhongkui |
| issue center / action workbench | issues |
| publishing / content | content |
| team / owner / review | owners |
| timeline / version review | release |
| data assets / methods | settings |

## Issue Type Mapping

| Issue class | Workflow ID | V4 view |
| --- | --- | --- |
| performance / crash / config / build health / release gate | build-release | release |
| localization / story culture / content opportunity / FAQ / KOL / UGC | content-management | content |
| community sentiment / market / public signal | external-signals | signals |
| player feedback / early churn / deep experience | player-feedback | feedback or issues |
| action ticket | action-workbench | issues |
| owner assignment / blocker / team status | team-owners | owners |
| report review / management finding | report-center | report |

## Click Rules

- Issue row click selects detail only.
- Related workflow CTA first respects the issue mapping, then falls back to `issueWorkflowMap` + `workflowRoutes`.
- Action ticket CTA opens Issue & Ticket Hub and selects the ticket when available.
- Related Action Ticket panels show ticket previews only; a selected ticket's full evidence, owner, status, next step, blocker, and review output must stay inside a single Ticket Detail card.
- Evidence CTA opens Player Feedback or Data Analytics with segment/topic context.
- Owner CTA opens Team & Review.
- Disabled modules do not route; they show disabled reason.
- Unmapped workflow must show an explicit "未配置关联工作流" state and stay on current detail.

## Forbidden Defaults

- Do not default unmapped issues to Timeline & Version Review.
- Content, story, localization, community explanation, FAQ, KOL, UGC, and media brief items must not route to Timeline & Version Review.
- Timeline & Version Review handles only project timeline, release gate, version review, next-version issues, performance/crash/build/config items, and review output.
- Ticket detail cards must not split one ticket into many unrelated row cards, and internal scroll containers must keep the final row, tags, and buttons visible at scroll bottom.
