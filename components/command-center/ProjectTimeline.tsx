"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { buildWorkflowHref } from "@/lib/config/workflowRoutes";
import { cn } from "@/lib/utils";
import type { GameProject } from "@/types/project";
import type { ProjectTimelineCurvePoint, ProjectTimelineEvent, TimelineSourceType } from "@/types/timeline";
import type { RoleView } from "@/types/workflow";
import { DataSourceBadge } from "@/components/DataSourceBadge";
import { SemanticTag } from "@/components/shared/SemanticTag";
import { SectionCard } from "@/components/shared/SectionCard";

type ProjectTimelineProps = {
  project: GameProject;
  role: RoleView;
  events: ProjectTimelineEvent[];
  curvePoints: ProjectTimelineCurvePoint[];
};

const filters = [
  { id: "all", label: "全部事件", types: [] },
  { id: "official", label: "官方", types: ["official", "launch"] },
  { id: "platform", label: "平台", types: ["platform"] },
  { id: "media", label: "媒体", types: ["media", "kol"] },
  { id: "community", label: "社区", types: ["community"] },
  { id: "issue", label: "Issue", types: ["issue", "review"] },
  { id: "brief", label: "Brief", types: ["brief"] },
  { id: "mock", label: "Mock / Future", types: ["mock", "future"] },
] as const;

const sourceTone: Record<TimelineSourceType, string> = {
  Official: "timeline-tone-official",
  Platform: "timeline-tone-platform",
  "Public Reference": "timeline-tone-reference",
  Media: "timeline-tone-media",
  "Dataset Derived": "timeline-tone-derived",
  Mock: "timeline-tone-mock",
  "Future Integration": "timeline-tone-future",
};

const metricLabels: Record<ProjectTimelineCurvePoint["metric"], string> = {
  review_count: "评论数",
  recommend_rate: "推荐率",
  negative_reviews: "不推荐",
  high_priority_issues: "高优先级",
  mock_attention: "Mock 关注度",
  mock_media_signal: "Mock 媒体信号",
  mock_publishing_opportunity: "Mock 传播机会",
};

const metricColors: Record<ProjectTimelineCurvePoint["metric"], string> = {
  review_count: "#22d3ee",
  recommend_rate: "#34d399",
  negative_reviews: "#f43f5e",
  high_priority_issues: "#f59e0b",
  mock_attention: "#a855f7",
  mock_media_signal: "#22d3ee",
  mock_publishing_opportunity: "#34d399",
};

export function ProjectTimeline({ project, role, events, curvePoints }: ProjectTimelineProps) {
  const [activeFilter, setActiveFilter] = useState<(typeof filters)[number]["id"]>("all");
  const [selectedEventId, setSelectedEventId] = useState(events[0]?.id);
  const [selectedPoint, setSelectedPoint] = useState<ProjectTimelineCurvePoint | undefined>();

  const filteredEvents = useMemo(() => {
    const active = filters.find((filter) => filter.id === activeFilter) ?? filters[0];
    if (!active.types.length) {
      return events;
    }

    return events.filter((event) => (active.types as readonly string[]).includes(event.eventType));
  }, [activeFilter, events]);

  useEffect(() => {
    if (!filteredEvents.some((event) => event.id === selectedEventId)) {
      setSelectedEventId(filteredEvents[0]?.id);
    }
  }, [filteredEvents, selectedEventId]);

  const selectedEvent = filteredEvents.find((event) => event.id === selectedEventId) ?? filteredEvents[0];
  const nearbyEvents = selectedPoint
    ? events.filter((event) => Math.abs(Date.parse(event.date) - Date.parse(selectedPoint.date)) <= 1000 * 60 * 60 * 24 * 21)
    : [];
  const auditItems = buildAuditItems(events);

  return (
    <SectionCard
      title="项目事件时间线 / Project Timeline"
      subtitle={`${project.name} 的产品曲线、关键事件、数据来源和工作流联动。`}
      sourceType={project.lifecycle === "launched" ? "derived" : "mock"}
      action={
        <div className="flex flex-wrap justify-end gap-2">
          <DataSourceBadge sourceType={project.lifecycle === "launched" ? "real" : "mock"} />
          <DataSourceBadge sourceType="future" label="Timeline Source Audit" />
        </div>
      }
    >
      <div className="grid gap-4">
        <ProductCurve
          points={curvePoints}
          selectedPoint={selectedPoint}
          onPointSelect={(point) => {
            setSelectedPoint(point);
            const closest = findClosestEvent(events, point.date);
            if (closest) {
              setSelectedEventId(closest.id);
            }
          }}
        />

        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter.id}
              type="button"
              onClick={() => setActiveFilter(filter.id)}
              className={cn(
                "ops-focus-ring rounded-md border px-3 py-2 text-xs transition",
                activeFilter === filter.id
                  ? "border-cyan-300/65 bg-cyan-300/15 text-cyan-100 shadow-[0_0_18px_rgba(34,211,238,0.14)]"
                  : "border-slate-700 bg-slate-950/35 text-slate-300 hover:border-cyan-300/45",
              )}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <div className="ops-timeline-layout grid gap-4 xl:grid-cols-[minmax(0,1.25fr)_minmax(320px,0.75fr)]">
          <ol className="ops-timeline-rail">
            {filteredEvents.map((event, index) => {
              const active = event.id === selectedEvent?.id;

              return (
                <li key={event.id} className="ops-timeline-item">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedEventId(event.id);
                      setSelectedPoint(undefined);
                    }}
                    className={cn(
                      "ops-focus-ring ops-timeline-node",
                      sourceTone[event.sourceType],
                      active && "is-active",
                    )}
                    aria-pressed={active}
                    title={`${event.date} · ${event.title}`}
                  >
                    <span className="ops-timeline-dot" />
                    <span className="ops-timeline-date">{event.date}</span>
                    <span className="ops-timeline-title">{event.title}</span>
                    <span className="ops-timeline-index">{String(index + 1).padStart(2, "0")}</span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="grid gap-3">
            {selectedPoint ? (
              <CurvePointDetail point={selectedPoint} nearbyEvents={nearbyEvents} />
            ) : null}
            {selectedEvent ? <TimelineDetail event={selectedEvent} project={project} role={role} /> : null}
          </div>
        </div>

        <div className="ops-card-muted rounded-lg p-4">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-white">Timeline Source Audit / 时间线来源说明</h3>
            <SemanticTag kind="source" value="derived">来源审计</SemanticTag>
          </div>
          <div className="mt-3 grid gap-2 md:grid-cols-2 xl:grid-cols-4">
            {auditItems.map((item) => (
              <div key={item.sourceType} className="rounded-md border border-slate-700/65 bg-slate-950/35 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-200">{item.sourceType}</span>
                  <span className="font-mono text-lg font-semibold text-white">{item.count}</span>
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-500">{item.note}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </SectionCard>
  );
}

function ProductCurve({
  points,
  selectedPoint,
  onPointSelect,
}: {
  points: ProjectTimelineCurvePoint[];
  selectedPoint?: ProjectTimelineCurvePoint;
  onPointSelect: (point: ProjectTimelineCurvePoint) => void;
}) {
  const series = useMemo(() => buildSeries(points), [points]);

  return (
    <div className="ops-product-curve rounded-lg border border-cyan-300/20 bg-slate-950/35 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-white">Product Curve / 产品曲线</h3>
          <p className="mt-1 text-xs text-slate-500">点击曲线节点可查看附近事件和数据边界。</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {series.map((item) => (
            <span key={item.metric} className="inline-flex items-center gap-2 text-xs text-slate-400">
              <span className="h-2 w-4 rounded-full" style={{ backgroundColor: metricColors[item.metric] }} />
              {metricLabels[item.metric]}
            </span>
          ))}
        </div>
      </div>
      <svg className="mt-4 h-[230px] w-full overflow-visible" viewBox="0 0 940 230" role="img" aria-label="产品曲线">
        <defs>
          <linearGradient id="timelineGridFade" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="rgba(34,211,238,0.08)" />
            <stop offset="50%" stopColor="rgba(34,211,238,0.2)" />
            <stop offset="100%" stopColor="rgba(168,85,247,0.08)" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map((line) => (
          <line key={line} x1="28" x2="912" y1={38 + line * 48} y2={38 + line * 48} stroke="rgba(148,163,184,0.16)" />
        ))}
        <line x1="28" x2="912" y1="205" y2="205" stroke="url(#timelineGridFade)" strokeWidth="2" />
        {series.map((item) => (
          <g key={item.metric}>
            <polyline
              fill="none"
              stroke={metricColors[item.metric]}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="3"
              points={item.coordinates.map((point) => `${point.x},${point.y}`).join(" ")}
            />
            {item.coordinates.map((point) => {
              const active =
                selectedPoint?.date === point.point.date && selectedPoint.metric === point.point.metric;

              return (
                <circle
                  key={`${point.point.metric}-${point.point.date}`}
                  role="button"
                  tabIndex={0}
                  cx={point.x}
                  cy={point.y}
                  r={active ? 7 : 5}
                  fill={metricColors[item.metric]}
                  stroke={active ? "#eaf2ff" : "rgba(5,7,13,0.88)"}
                  strokeWidth={active ? 3 : 2}
                  className="cursor-pointer transition"
                  onClick={() => onPointSelect(point.point)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onPointSelect(point.point);
                    }
                  }}
                />
              );
            })}
          </g>
        ))}
      </svg>
    </div>
  );
}

function TimelineDetail({ event, project, role }: { event: ProjectTimelineEvent; project: GameProject; role: RoleView }) {
  const workflowHref = event.relatedWorkflow
    ? buildWorkflowHref(event.relatedWorkflow, project.id, role, event.eventType)
    : buildWorkflowHref("review", project.id, role, "timeline");

  return (
    <article className={cn("ops-timeline-detail rounded-lg border p-4", sourceTone[event.sourceType])}>
      <div className="flex flex-wrap items-center gap-2">
        <SemanticTag kind="category" value={event.eventType}>{event.date}</SemanticTag>
        <span className="ops-badge rounded border px-2 py-1 text-[11px]">{event.sourceType}</span>
        <span className="ops-badge rounded border px-2 py-1 text-[11px]">{`可信度：${event.confidence}`}</span>
      </div>
      <h3 className="mt-3 text-lg font-semibold text-white">{event.title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-300">{event.description}</p>

      <dl className="mt-4 grid gap-2 text-sm leading-6 text-slate-300">
        <DetailLine label="来源" value={event.sourceName ?? event.sourceType} />
        {event.sourceUrl ? (
          <div>
            <dt className="inline font-medium text-cyan-100">来源链接：</dt>
            <dd className="inline">
              <a className="text-cyan-200 underline-offset-4 hover:underline" href={event.sourceUrl} target="_blank" rel="noreferrer">
                {event.sourceUrl}
              </a>
            </dd>
          </div>
        ) : null}
        {event.sourceNote ? <DetailLine label="来源说明" value={event.sourceNote} /> : null}
        <DetailLine label="数据边界" value={event.dataBoundaryNote} />
      </dl>

      {event.relatedMetrics ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {Object.entries(event.relatedMetrics).map(([key, value]) =>
            typeof value === "number" ? (
              <span key={key} className="ops-badge ops-tone-cyan rounded border px-2 py-1 text-[11px]">
                {`${metricName(key)}：${value.toLocaleString("zh-CN")}`}
              </span>
            ) : null,
          )}
        </div>
      ) : null}

      <Link
        href={workflowHref}
        className="ops-focus-ring mt-4 inline-flex rounded-md border border-cyan-300/45 bg-cyan-300/10 px-3 py-2 text-xs font-semibold text-cyan-100 transition hover:border-cyan-300/70"
      >
        进入关联工作流
      </Link>
    </article>
  );
}

function CurvePointDetail({
  point,
  nearbyEvents,
}: {
  point: ProjectTimelineCurvePoint;
  nearbyEvents: ProjectTimelineEvent[];
}) {
  return (
    <article className="ops-card-muted rounded-lg p-4">
      <div className="flex flex-wrap items-center gap-2">
        <SemanticTag kind="category" value={point.metric}>{metricLabels[point.metric]}</SemanticTag>
        <span className="text-xs text-slate-500">{point.date}</span>
      </div>
      <strong className="mt-2 block text-2xl text-white">{point.value.toLocaleString("zh-CN")}</strong>
      <p className="mt-2 text-xs leading-5 text-slate-400">
        {point.sourceType} 曲线点；悟空为本地样本推导，钟馗仅为 Mock / Future Integration 示意。
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {nearbyEvents.length ? (
          nearbyEvents.slice(0, 4).map((event) => (
            <SemanticTag key={event.id} kind="category" value={event.sourceType}>
              {event.title}
            </SemanticTag>
          ))
        ) : (
          <span className="text-xs text-slate-500">该日期附近暂无关联事件。</span>
        )}
      </div>
    </article>
  );
}

function DetailLine({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="inline font-medium text-cyan-100">{`${label}：`}</dt>
      <dd className="inline">{value}</dd>
    </div>
  );
}

function buildSeries(points: ProjectTimelineCurvePoint[]) {
  const groups = new Map<ProjectTimelineCurvePoint["metric"], ProjectTimelineCurvePoint[]>();
  points.forEach((point) => {
    groups.set(point.metric, [...(groups.get(point.metric) ?? []), point]);
  });

  return Array.from(groups.entries()).map(([metric, metricPoints]) => {
    const sorted = [...metricPoints].sort((a, b) => a.date.localeCompare(b.date));
    const max = Math.max(...sorted.map((point) => point.value), 1);
    const min = Math.min(...sorted.map((point) => point.value), 0);
    const range = Math.max(max - min, 1);

    return {
      metric,
      coordinates: sorted.map((point, index) => {
        const x = sorted.length === 1 ? 470 : 48 + (index / (sorted.length - 1)) * 840;
        const y = 190 - ((point.value - min) / range) * 140;

        return { x, y, point };
      }),
    };
  });
}

function findClosestEvent(events: ProjectTimelineEvent[], date: string) {
  const target = Date.parse(date);

  if (Number.isNaN(target)) {
    return events[0];
  }

  return [...events].sort((a, b) => Math.abs(Date.parse(a.date) - target) - Math.abs(Date.parse(b.date) - target))[0];
}

function buildAuditItems(events: ProjectTimelineEvent[]) {
  const notes: Record<TimelineSourceType, string> = {
    Official: "官方渠道或官方公告来源节点。",
    Platform: "Steam 等平台公开页面节点。",
    "Public Reference": "SteamDB 等公共参考来源，需按口径复核。",
    Media: "权威媒体或行业媒体公开报道。",
    "Dataset Derived": "由本地 Steam 评论样本或派生 Issue 计算得到。",
    Mock: "预发行或流程演示节点，不支持真实业务结论。",
    "Future Integration": "未来可接入数据说明。",
  };

  const counts = events.reduce((map, event) => {
    map.set(event.sourceType, (map.get(event.sourceType) ?? 0) + 1);
    return map;
  }, new Map<TimelineSourceType, number>());

  return Object.entries(notes)
    .map(([sourceType, note]) => ({
      sourceType: sourceType as TimelineSourceType,
      note,
      count: counts.get(sourceType as TimelineSourceType) ?? 0,
    }))
    .filter((item) => item.count > 0);
}

function metricName(key: string): string {
  const names: Record<string, string> = {
    reviewCount: "评论数",
    recommendRate: "推荐率",
    negativeCount: "不推荐",
    issueCount: "Issue",
    externalSignalCount: "外部信号",
  };

  return names[key] ?? key;
}
