# V4 Data Contract

## Source Inventory

Wukong source data used in V4:

- Original source: 阿里云天池 `Black Myth: Wukong Steam launch review dataset`.
- Platform: Steam.
- Aggregate statistics: 15,869 reviews covering 2024-08-19 to 2024-08-21.
- Aggregate recommendation status: 13,285 recommended reviews, 2,584 not recommended reviews, 83.72% recommend rate.
- Aggregate playtime statistics: 9.76h average, 9.3h median, 127.2h max.
- Traceable detail sample: 2,500 review rows covering 2024-08-20 to 2024-08-21.
- Detail fields: `review_id`, `user_id`, `platform`, `game`, `published_date`, `recommendation`, `is_recommended`, `playtime_hours`, `user_segment`, `content_clean`, `topic`, `sentiment`, `sentiment_score`, `attention_score`, `urgency`, `suggested_action`.

V3 capabilities that must remain visible in V4:

- Steam review sample and direct statistics.
- Recommendation status and sentiment.
- Playtime distribution.
- Topic distribution.
- Issue distribution.
- Playtime x sentiment scatter.
- Player strategy quadrant.
- Insights and decision summaries.
- Issue workflow evidence.
- Action recommendations and ticket status.
- Owner roles.
- External signals.
- Report and data boundary notes.

V4-specific additions:

- Public marketing and sales anchors where reliable public sources exist.
- Mock sales or marketing curves may be derived from public anchor points, but every interpolated point must be marked as Mock / Derived.
- Wishlist, marketing spend, campaign conversion, KOL performance, paid media, and owned-channel data are Future Integration unless real internal data is connected.

## Review Evidence

Review evidence used by Wukong must include:

- Evidence ID or comment ID when available.
- Excerpt or original review text.
- Recommended / not recommended state.
- Playtime hours when available.
- Topic/category.
- Sentiment or recommendation when available.
- Quadrant/segment when derived.
- Source tag: real or derived.
- Explicit data boundary.

## ActionTicket Contract

Action tickets must be renderable inside Issue & Ticket Hub without guessing. Each ticket must include:

- `projectId`
- `sourceIssueId`
- `sourceInsightId`
- `sourceCommentId` when available
- `sourceCommentExcerpt`
- `sourceReviewText`
- `sourceReviewMeta.dataBoundary`
- `category`
- `priority`
- `severity`
- `status`
- `actionStatus`
- `ownerRole`
- `sourceType`
- `workflowId`
- `nextAction`
- `dueLabel`
- `relatedRoutes.workflow`
- `evidenceSource`

If Wukong has no single raw comment for a derived item, use a method-level evidence text and label it as dataset boundary. If Zhongkui has no real player evidence, use Future Integration / Mock evidence text and state that no real review exists.

## Page Data Requirements

| Page | Required data |
| --- | --- |
| Project Overview | KPIs, project metadata, lifecycle, risk/opportunity, active tickets, timeline snapshot, boundary |
| External Signals | signal radar, industry news, competitor moves, platform events, KOL/community hotspots, related project/team/Brief/Timeline/Issue links |
| Executive Summary | findings, risks, opportunities, actions, boundaries, review output |
| Data Analytics | marketing KPI, public sales anchors, mock sales curve, future marketing/wishlist integrations, trend, sentiment/recommendation, topic, issue, playtime, scatter, quadrant, quality notes |
| Issue & Ticket Hub | issue list/detail, ticket list/detail, evidence, source comment excerpt, tags, workflow, owner, status, next action, review result |
| Business & Content | Brief Generator, FAQ draft, KOL topics, media brief, UGC suggestions, communication opportunities, content asset opportunities |
| Team & Review | team owner roles, team filters, current issue counts, team issue list, blockers, status, collaboration suggestions, meeting notes, weekly/monthly review |
| Timeline & Version Review | project timeline, release gates, next-version issues, review output |
| Data Assets & Method | Data Catalog, Data Quality, Future Integrations, tag color logic, real/derived/mock/future boundary |
| Player Feedback | secondary Wukong-only feedback/review list, filters, quadrant filter, high-priority pool |

## Wukong Boundary

Wukong may use the 阿里云天池 Steam review aggregate statistics, the 2,500-row traceable detail sample, derived analytics, and public sales/Steam milestone references. Review data is used for player feedback discovery, evidence tracing, and directional review only; it cannot be used to infer sales, refund, retention, ROI, or all-player sentiment.

## Zhongkui Boundary

Zhongkui may use external signals, mock readiness, future integrations, content preparation, media/KOL tasks, and cultural-risk tasks. Zhongkui must not use Wukong review evidence, recommend rate, playtime, player quadrant, or post-launch negative review issues.
