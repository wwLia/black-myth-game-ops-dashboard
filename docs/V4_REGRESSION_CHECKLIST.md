# V4 Regression Checklist

Use this checklist after every V4 change.

## Product Capability

- V3 action ticket center is present in V4 and merged into Issue & Ticket Hub.
- V3 review evidence is visible in Wukong action tickets and issue details.
- Player quadrant works and is not a giant SVG.
- Playtime x sentiment scatter renders real points.
- Charts are not empty shells.
- Key insights and key decisions are present.
- Management summary and review output exist in Executive Summary.
- Marketing KPI and public sales anchors appear in Data Analytics with source labels.
- Data boundary is visible in Data Analytics, Executive Summary, Issue & Ticket Hub, and Data Assets & Method.

## Routing

- Issue row click only selects details.
- Related workflow CTA does not default to Timeline & Version Review.
- Content/story/localization/community items route to Business & Content.
- Performance/crash/config/build items route to Timeline & Version Review only when actually technical/release-gate related.
- Unmapped workflow shows an explicit "未配置关联工作流" state.
- Sidebar entries have content.
- Workflow Hub entries have content or disabled reasons.
- Issue & Ticket Hub keeps issue detail and ticket detail linked.
- Related action ticket panels show ticket previews, while Ticket Detail shows one selected ticket as one consolidated detail card.

## Layout

- Sidebar uses the new order: Project Overview, External Signals, Data Analytics, Executive Summary, Issue & Ticket Hub, Business & Content, Team & Review, Timeline & Version Review, Data Assets & Method.
- Dashboard has no unexplained large blank areas.
- Project Overview has no unexplained large blank areas.
- No empty placeholder card reserves large space.
- No invalid row-span/col-span leaves blank grid cells.
- Lists use max-height and internal scroll.
- Scrollable cards can be scrolled to the bottom without clipping the final row, tags, or action buttons.
- ResponsiveContainer parents have explicit height.

## Theme And Project Isolation

- Light mode has no dark hard-coded blocks.
- Dark mode has no red/orange pollution outside semantic risk and warning states.
- Wukong uses jade/gold/risk red theme.
- Zhongkui uses indigo/gold/neutral disabled theme, with red reserved for risk and high-priority semantics.
- Zhongkui does not use Wukong review data, recommend rate, playtime, real quadrant, or post-launch feedback.
- Team & Review uses roles, not random person names.

## Tags

- `分析推导` is source only.
- Category, priority, severity, status, workflow, owner role, sentiment, availability, and project stage tags are distinct.
- Action tickets show category, priority, severity, status, source, workflow, and owner role.
- Status labels use `getV4Tag("status", status)` and never inherit source colors such as `分析推导`.

## Mandatory Verification

- Check Wukong dark.
- Check Wukong light.
- Check Zhongkui dark.
- Check Zhongkui light.
- Run `npm run build`.
- Run the V4 IA QA script at desktop width and the current narrow review width after layout or tag changes.
