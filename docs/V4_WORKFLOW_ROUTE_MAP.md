# V4 Workflow Route Map

## Sidebar Routes

| Key | Label | Target Workspace | Wukong | Zhongkui |
| --- | --- | --- | --- | --- |
| `dashboard` | 项目总览 | Project Overview / Dashboard | Real + derived + public summary | Mock/future pre-release summary |
| `signals` | 外部信号 | External Signals | Public/mock/future signals | Primary pre-release input |
| `analytics` | 数据分析 | Data Analytics | Marketing KPI, public sales anchors, V3 review analytics | Future marketing/wishlist readiness |
| `report` | 管理层摘要 | Executive Summary | V3 findings, risks, actions, boundaries | Stage report |
| `issues` | 问题与工单中心 | Issue & Ticket Hub | Derived issues + action tickets + evidence | Mock/future risks and tasks |
| `content` | 商务与内容管理 | Business & Content | FAQ / Brief / KOL / UGC / content opportunities | Core pre-release content preparation |
| `owners` | 团队责任与复盘 | Team & Review | Owner roles, filters, blockers, meeting notes, review | Owner roles and pre-release tasks |
| `release` | 版本时间线与复盘 | Timeline & Version Review | Timeline, release gate, next-version items | Pre-release timeline/checklist |
| `settings` | 数据资产与方法说明 | Data Assets & Method | Catalog, quality, tag rules, boundary | Mock/future and disabled rules |

## Hidden Or Secondary Surfaces

| Surface | Route Key | Behavior |
| --- | --- | --- |
| Player Feedback | `feedback` | Wukong enters review pool and filters; Zhongkui is disabled with future-integration reason. |
| Action Workbench | `actions` | Merged into `issues`; all ticket data and detail remain available. |
| Project Detail | `project` | Opened from project cards and dashboard context. |

## KPI Drill-Down

| KPI meaning | Target |
| --- | --- |
| Review sample / recommend rate / player sentiment | Wukong: Player Feedback; Zhongkui: Data Analytics disabled/future note |
| Public sales / peak players / marketing readiness | Data Analytics |
| Open issues / high priority / action status | Issue & Ticket Hub |
| External signals | External Signals |
| Owner count / team blockers | Team & Review |
| Timeline / version health / next-version items | Timeline & Version Review |
| Boundary / source / tag color rules | Data Assets & Method |

## Issue Type To Workflow

| Issue category | Route | Reason |
| --- | --- | --- |
| 性能优化 / 配置兼容 / 崩溃 / 构建稳定 | Timeline & Version Review | Technical stability belongs to version/release review. |
| 剧情文化 / 本地化 / 内容机会 / 美术音乐 / FAQ / KOL / UGC | Business & Content | Content interpretation, FAQ, localization, KOL and UGC belong to content work. |
| 社区舆情 / 传播风险 / 平台活动 / 外部热点 | External Signals | Public-signal monitoring and community interpretation belong to signals. |
| 玩家反馈 / 首小时体验 / 战斗体验 / 购买预期 | Player Feedback or Issue & Ticket Hub | Player evidence stays in feedback and issue analysis. |
| 已形成执行项 | Issue & Ticket Hub | Actionable work needs issue, owner, ticket, status, next step, and review in one place. |
| 复盘 / 管理摘要 | Executive Summary or Team & Review | Management and team review outputs must stay traceable. |

## Quadrant Click Behavior

| Segment | Behavior |
| --- | --- |
| 早期流失风险 | Filter low-playtime negative feedback, surface early experience issues, link to Issue & Ticket Hub. |
| 深度体验问题 | Filter high-playtime negative feedback, surface deep experience issues, link to Issue & Ticket Hub. |
| 初始好感用户 | Filter low-playtime positive feedback, link to Business & Content opportunities. |
| 核心口碑用户 | Filter high-playtime positive feedback, link to Business & Content and Executive Summary. |

## Report Item Click Behavior

| Report kind | Target |
| --- | --- |
| `change` | Data Analytics |
| `risk` | Issue & Ticket Hub |
| `opportunity` | Business & Content |
| `action` | Issue & Ticket Hub |
| `review` | Timeline & Version Review or Team & Review |
| `boundary` | Data Assets & Method |

## Disabled Module Rules

- Disabled items must show the reason.
- Disabled items must not route.
- Zhongkui Player Feedback must be disabled until real trial/media/community/survey/release feedback exists.
- Zhongkui real player quadrant must be disabled and labeled Future Integration / 不可用.

## Interaction Acceptance Checklist

- Sidebar active state follows the selected page and keeps the active project.
- Workflow Hub opens real workspaces and never opens disabled modules.
- Issue row click only selects the issue.
- Issue workflow CTA uses `issueWorkflowMap`.
- Evidence, Owner, and ActionTicket CTAs route to Analytics/Feedback, Team & Review, and Issue & Ticket Hub respectively.
- Related ActionTicket panels are previews; one selected ticket renders one consolidated Ticket Detail card with full evidence and status.
- Wukong and Zhongkui never share real player-feedback data.
