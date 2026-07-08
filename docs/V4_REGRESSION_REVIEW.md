# V4 Architecture Regression Review

## Context

V4 is a rebuild of the Game Publishing Ops Command Center. It must be the V3 capability superset rendered through the V4 app shell, not a separate empty dashboard.

Branch: `v4`

## Repeated Regression Problems

1. V4 became an empty shell: panels looked interactive but did not preserve V3 decision and workflow logic.
2. V3 capabilities were lost: player quadrant, key charts, key insights, decisions, executive summary, issue closure, and data boundaries were partially missing.
3. Player quadrant did not render as a readable analysis chart.
4. Some chart areas had frames but no meaningful data, axis, labels, tooltip, or interpretation.
5. Issue related-workflow actions could route to the wrong page.
6. Sidebar interactions risked becoming shallow page-state changes instead of real second-level views.
7. Workflow Hub interactions risked becoming shallow clicks instead of workflow entry points.
8. Action Workbench was missing as a first-class product surface; V4 now keeps it inside Issue & Ticket Hub instead of a separate sidebar item.
9. Tags used the wrong semantic layer, especially `分析推导` being shown as if it were category, workflow, priority, or status.
10. Light and Dark theme coverage could diverge, leaving dark panel remnants in Light mode.
11. Zhongkui could accidentally reuse Wukong real review data or Wukong jade workflow color.
12. Team / Owner surfaces previously risked showing real or random names instead of owner roles.
13. Regression checks were not performed proactively before local fixes.

## Required Self-Check Before Every V4 Change

- Confirm V4 remains a V3 capability superset.
- Confirm Project Overview, External Signals, Data Analytics, Executive Summary, Issue & Ticket Hub, Business & Content, Team & Review, Timeline & Version Review, Data Assets & Method, and Wukong Player Feedback have real content or explicit disabled reasons.
- Confirm player quadrant is readable and interactive for Wukong, disabled for Zhongkui.
- Confirm Issue row click only selects detail, and related-workflow click uses `issueWorkflowMap`.
- Confirm content / story / localization issues route to Business & Content, not Timeline & Version Review.
- Confirm performance / crash / build-stability issues route to Timeline & Version Review only when they are actually technical/release-gate items.
- Confirm Issue & Ticket Hub carries issue -> owner -> action ticket -> status -> review.
- Confirm `分析推导` appears only as a source/data-boundary tag.
- Confirm tags are layered by source, category, priority, severity, status, workflow, ownerRole, sentiment, availability, and projectStage.
- Confirm Wukong uses jade / dark gold, Zhongkui uses indigo / dark gold, and risk red remains semantic rather than project identity.
- Confirm Zhongkui does not display Wukong reviews, recommend rate, playtime, real player quadrant, or post-launch negative tickets.
- Confirm Wukong + Dark, Wukong + Light, Zhongkui + Dark, and Zhongkui + Light.
- Run `npm run build` after UI changes.
