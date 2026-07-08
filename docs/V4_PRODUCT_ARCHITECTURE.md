# V4 Product Architecture

## Product Positioning

V4 is the internal game data hub demo for Game Publishing Ops Command Center. It must be a V3 capability superset, not a visual-only rebuild.

Core chain:

```text
player reviews / external signals / public market data / project milestones
-> charts and distributions
-> analytical insights
-> issues and action tickets
-> owner roles and team workflows
-> publishing content / timeline / reports / review
-> data boundary and method notes
```

## Primary Navigation

V4 uses left sidebar + top control bar + KPI row + dashboard grid + secondary workspaces. The sidebar is the main product architecture, not a complete route inventory.

| Order | Sidebar page | Responsibility | Wukong | Zhongkui |
| --- | --- | --- | --- | --- |
| 1 | Project Overview / 项目总览 | Home dashboard, project status, KPI, key risk/opportunity, timeline snapshot, drill-downs | Wukong aggregate/detail review summary, derived analytics, public references | Pre-release mock/future summary |
| 2 | External Signals / 外部信号 | External Signal Radar, industry news, competitor moves, platform events, KOL/community hotspots, related project/team/Brief/Timeline/Issue entries | Public/mock/future signals | Primary pre-release input |
| 3 | Data Analytics / 数据分析 | Marketing KPI, public sales milestones, mock sales curve based on public anchors, wishlist/marketing future integrations, Wukong review analytics | Real/derived reviews plus public sales references | Pre-release marketing readiness and future integration only |
| 4 | Executive Summary / 管理层摘要 | Management-facing summary, core findings, risks, opportunities, actions, review output | Review-derived findings and action closure | Stage report with mock/future boundaries |
| 5 | Issue & Ticket Hub / 问题与工单中心 | Combined Issue Center and Action Workbench; issue detail, evidence, ticket, owner, status, next action, review | Real/derived issues and tickets with traceable Wukong evidence | Mock/future pre-release risks and planning tickets |
| 6 | Business & Content / 商务与内容管理 | Brief Generator, FAQ draft, KOL topics, media brief, UGC suggestions, communication opportunities, content asset opportunities | Derived FAQ/content opportunities | Core pre-release content preparation |
| 7 | Team & Review / 团队责任与复盘 | Owner view, team filters, issue counts, blockers, status, collaboration suggestions, meeting notes, weekly/monthly review | Owner-role workflow and action status | Pre-release team tasks and blockers |
| 8 | Timeline & Version Review / 版本时间线与复盘 | Project timeline, next-version issues, release gates, review output | Public/derived/mock timeline and next patch items | Mock/future milestone timeline |
| 9 | Data Assets & Method / 数据资产与方法说明 | Data Catalog, Data Quality, Future Integrations, semantic tag rules, real/derived/mock/future boundaries | Full Wukong source, sample, method, and boundary notes | Mock/future disabled-module boundary |

## Secondary Data Surfaces

- Player Feedback remains a real drill-down surface for Wukong and disabled for Zhongkui until real feedback exists.
- Action Workbench remains a full capability, but is merged into Issue & Ticket Hub in the sidebar.
- Build & Release is no longer a broad sidebar page; version, release gate, and review content live under Timeline & Version Review.
- Settings is renamed Data Assets & Method and must contain method, boundary, and tag-color logic.

## Product Objects

| Object | Meaning | Required links |
| --- | --- | --- |
| ReviewEvidence | Original or summarized review evidence | Feedback, issue, action ticket |
| ExternalSignal | Public/mock/future environment signal | Signals, content, issue, action ticket, timeline |
| MarketingMetric | Public or future marketing/sales/wishlist metric | Data Analytics, Executive Summary, boundary |
| ChartInsight | Finding from KPI/chart/quadrant | Analytics, issue, report |
| Issue | Structured risk/opportunity | Evidence, workflow, owner, action ticket |
| ActionTicket | Executable owner action | Issue, evidence, workflow, status, review |
| OwnerRole | Team responsibility role | Issues, tickets, team progress, review |
| TimelineNode | Project milestone or review node | Project, issue, signal, review |
| ReportItem | Management output | Findings, actions, boundary, review |

## Non-Negotiables

- V4 must preserve V3 charts, insights, issue workflow, action ticket logic, player feedback pool, external signals, owner responsibilities, and report review.
- Issue row click selects detail only. Ticket and workflow CTAs must use the route mapping.
- Related ActionTicket surfaces are ticket previews; the selected ticket renders one consolidated Ticket Detail card with source issue, source insight, evidence, owner role, status, next step, blocker, and review output.
- Content/story/localization/community/FAQ/KOL/UGC items route to Business & Content, not Timeline & Version Review.
- Performance/crash/build/config/release-gate items route to Timeline & Version Review only when the issue is actually technical or release-gate related.
- Zhongkui must never reuse Wukong review evidence, recommend rate, playtime, or real player quadrant data.
- Scrollable detail cards must not clip the final content row or tag group; bottom scroll safety is part of the V4 layout contract.
