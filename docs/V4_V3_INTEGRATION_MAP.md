# V4 / V3 Integration Map

## Execution Context

- Branch: `v4`
- Goal: V4 must be V3 complete product capability + V4 app shell + clear routing + interactive workflow + project isolation + correct tag semantics.
- Constraint: no commit, no push, no force push, no `reset --hard`, and no V1/V2/V3 stable branch changes.

## V3 Capability Inventory

| V3 capability | Source | Data boundary |
| --- | --- | --- |
| Operations overview | `calculateKpis`, `CommandHubOverview` | Real / Derived / Mock |
| Player feedback analytics | `loadWukongData`, `filterReviews`, review data | Real sample / Derived |
| Player quadrant | `calculateSegments`, `PlayerQuadrant` | Derived from real sample |
| Playtime x sentiment scatter | `PlaytimeSentimentScatter` | Derived |
| Review trend | `wukong_aggregates.json` | Real aggregate |
| Recommend rate / sentiment trend | `calculateThemes`, aggregate stats | Real / Derived |
| Topic distribution | `TopicDistributionChart` | Real aggregate |
| Issue distribution | `deriveIssues` | Derived |
| Playtime distribution | `PlaytimeDistributionChart` | Real aggregate |
| Key insights | `prepareCommandCenterModel`, `buildInsights` | Derived |
| Key decisions | `deriveActions`, `DecisionBrief` | Derived / Mock status |
| Executive summary | `ReviewOutput`, `deriveReviewOutputs` | Derived |
| Issue workflow | `IssueCenter`, `IssueDetailDrawer` | Derived / Mock status |
| Action ticket center | V3 action recommendations and owner flow | Derived / Mock status |
| Owner / team responsibility | `deriveOwners`, `OwnerView` | Derived / Mock workflow |
| External signals | `ExternalSignalRadar`, mock/public/future signals | Mock / Public / Future |
| Publishing/content opportunities | `PublishingBriefGenerator`, briefs | Derived / Mock |
| Timeline / review | `buildProjectTimeline`, `ProjectTimeline` | Dataset Derived / Public / Mock |
| Data boundary notes | `DataCatalog`, `DataQualityPanel` | Real / Derived / Mock / Future |
| Source/tag system | shared tags/badges | Semantic source boundary |

## Current V4 Implemented Capabilities

- App shell: sidebar, topbar, KPI row, dashboard grid, footer.
- Project switch between Wukong and Zhongkui.
- Primary workspaces: Project Overview, External Signals, Data Analytics, Executive Summary, Issue & Ticket Hub, Business & Content, Team & Review, Timeline & Version Review, Data Assets & Method.
- Secondary surfaces: Player Feedback for Wukong, Action Workbench inside Issue & Ticket Hub, Project Detail.
- Wukong aggregate seed data in `app/page.tsx`.
- Zhongkui Player Feedback disabled.
- Marketing KPI and public sales anchors in Data Analytics; sales curve uses public anchors plus mock interpolation.
- Basic actions and reports in `lib/config/v4CommandHub.ts`.

## V3 To V4 Target Mapping

| V3 capability | V4 target | Wukong | Zhongkui |
| --- | --- | --- | --- |
| Operations overview | Project Overview / Dashboard | Real + Derived | Mock/Future |
| Player feedback analytics | Player Feedback / Data Analytics | Enabled | Disabled |
| Player quadrant | Dashboard / Analytics / Feedback / Issue / Report | Enabled | Disabled |
| Playtime x sentiment scatter | Data Analytics | Enabled | Disabled/Future note |
| Review trend | Data Analytics / Dashboard | Enabled | Mock momentum only |
| Recommend rate trend | Data Analytics | Enabled | Not shown as real data |
| Topic distribution | Data Analytics | Enabled | Signal distribution |
| Issue distribution | Data Analytics / Issue & Ticket Hub | Enabled | Mock risks |
| Playtime distribution | Data Analytics / Feedback | Enabled | Disabled/Future note |
| Key insights | Project Overview / Executive Summary | Enabled | Mock/Future |
| Key decisions | Project Overview / Executive Summary | Enabled | Mock/Future |
| Executive summary | Executive Summary | Enabled | Stage report |
| Issue workflow | Issue & Ticket Hub | Enabled | Mock risks |
| Action ticket center | Issue & Ticket Hub | Enabled | Pre-release tasks |
| Owner / team responsibility | Team & Review | Role owners | Role owners |
| External signals | External Signals | Auxiliary | Primary |
| Publishing content opportunities | Business & Content | FAQ/Brief/KOL/UGC | Core pre-release |
| Timeline / review | Timeline & Version Review / Executive Summary | Enabled | Mock/Future |
| Data boundary | Data Assets & Method / all source tags | Real/Derived/Mock/Future | Mock/Future |

## Current Repair Checklist

1. Keep the sidebar aligned to the new IA.
2. Preserve V3 analytics and player quadrant in Wukong.
3. Keep Zhongkui isolated from Wukong real review data.
4. Keep Issue & Ticket Hub as the single issue/action execution surface.
5. Route content/story/community items to Business & Content.
6. Route only technical/release-gate items to Timeline & Version Review.
7. Keep Team & Review role-only, no random real names.
8. Keep public marketing/sales anchors source-labeled and mock interpolation explicitly marked.
9. Run Wukong/Zhongkui and Dark/Light checks after UI changes.
10. Run `npm run build`.
