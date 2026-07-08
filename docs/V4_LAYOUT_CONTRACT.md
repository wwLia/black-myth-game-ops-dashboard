# V4 Layout Contract

## App Shell

- Sidebar width: fixed 260-280px on desktop.
- Sidebar is the primary product architecture and should show: Project Overview, External Signals, Data Analytics, Executive Summary, Issue & Ticket Hub, Business & Content, Team & Review, Timeline & Version Review, Data Assets & Method.
- Player Feedback and Action Workbench remain real secondary surfaces, but they must be opened through KPI, quadrant, issue detail, ticket detail, or workflow CTAs instead of crowding the sidebar.
- Main content fills remaining width and owns page scrolling.
- Main padding: 20-28px desktop, compact on mobile.
- Section gap: 16-24px.
- Card gap: 12-16px.
- Cards must use theme tokens and must not create empty visual placeholders.

## Dashboard Grid

Dashboard is a summary and navigation surface.

Required content:

- KPI row only on each project's overview/home state.
- Project Overview summary with hero, status, KPI, risk/opportunity, timeline snapshot, and boundary.
- Executive summary entry.
- External signal summary.
- Data/marketing/review chart summary.
- Issue & Ticket summary.
- Team & Review summary.
- Workflow Hub.

Rules:

- No giant single visual should dominate the page.
- Each grid area must contain real content or a compact disabled/empty state.
- Dashboard charts: 220-320px, max 360px.
- Lists must be compact and internally scroll only when needed.

## Project Overview Grid

Recommended structure:

```text
Row 1: project hero / project status / KPI
Row 2: risk / opportunity / timeline snapshot / issue ticket entry
Row 3: external signal / owner state / data boundary
```

Rules:

- No empty column or row.
- Hero must not force unrelated content into large empty vertical gaps.
- If a module has insufficient content, merge it into risk/opportunity or data boundary.

## Card Heights

- Normal information cards are content-driven.
- Summary chart cards: 220-320px, max 360px.
- Full analytics charts: 360-520px, max 560px.
- Feedback quadrant filter: 320-420px, max 460px.
- Lists: use max-height and internal overflow when they contain many rows.
- Any internal scroll container must include bottom safety padding and `scroll-padding-block-end` so the final row, tag group, and action buttons are fully visible at scroll bottom.
- Detail panels such as Ticket Detail must show one object's complete content in one consolidated card; do not split each field into separate cards that look like different tickets.

## Forbidden Layout Patterns

- `height: 100vh` or nested full-screen panels for normal content.
- `min-height: 700px` / `900px` except for deliberate full app shell surfaces.
- Empty divs used as spacers.
- Wrong row-span / col-span leaving empty grid regions.
- ResponsiveContainer without a parent height.
- Overflow hidden that clips content while preserving large empty height.
- Placeholder cards that reserve large areas without actionable content.
- Scrollable cards whose last row, tags, or buttons are clipped by the card edge.
