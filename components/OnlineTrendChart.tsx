"use client";

import { ClientECharts } from "@/components/ClientECharts";
import { useOpsChartTheme } from "@/components/useOpsChartTheme";
import { DataSourceBadge } from "@/components/DataSourceBadge";
import type { OpsEvent, PlayerTrendPoint } from "@/types/dashboard";

export type OnlineTrendChartProps = {
  data: PlayerTrendPoint[];
  opsEvents: OpsEvent[];
  onEventClick: (event: OpsEvent) => void;
};

type ChartClickParams = {
  componentType?: string;
  data?: {
    eventId?: string;
  };
};

export function OnlineTrendChart({ data, opsEvents, onEventClick }: OnlineTrendChartProps) {
  const chartTheme = useOpsChartTheme();

  if (!data.length) {
    return <ChartEmptyState height={330} />;
  }

  const eventMap = new Map(opsEvents.map((event) => [event.event_id, event]));

  const option = {
    backgroundColor: chartTheme.chartBg,
    tooltip: {
      trigger: "axis",
      backgroundColor: chartTheme.tooltipBg,
      borderColor: chartTheme.tooltipBorder,
      textStyle: { color: chartTheme.text },
      formatter: (params: Array<{ dataIndex: number }>) => {
        const point = data[params[0].dataIndex];
        const event = point.event_id ? eventMap.get(point.event_id) : undefined;
        const eventLine = event
          ? `<br/><span style="color:${chartTheme.warning}">事件：${event.event_name}</span><br/><span style="color:${chartTheme.textSecondary}">${event.description}</span>`
          : "";

        return [
          `<strong>${formatTime(point.timestamp)}</strong>`,
          `在线人数：${point.online_players.toLocaleString("zh-CN")}`,
          `平台：${point.platform}`,
          `游戏：${point.game}${eventLine}`,
        ].join("<br/>");
      },
    },
    grid: { left: 56, right: 24, top: 42, bottom: 44 },
    xAxis: {
      type: "category",
      data: data.map((item) => formatTime(item.timestamp)),
      axisLine: { lineStyle: { color: chartTheme.axis } },
      axisLabel: { color: chartTheme.textMuted },
    },
    yAxis: {
      type: "value",
      name: "在线人数",
      nameTextStyle: { color: chartTheme.textMuted },
      axisLabel: {
        color: chartTheme.textMuted,
        formatter: (value: number) => `${(value / 10000).toFixed(0)}万`,
      },
      splitLine: { lineStyle: { color: chartTheme.grid } },
    },
    series: [
      {
        name: "在线人数",
        type: "line",
        smooth: true,
        data: data.map((item) => item.online_players),
        areaStyle: { color: chartTheme.infoMuted },
        lineStyle: { color: chartTheme.info, width: 3 },
        itemStyle: { color: chartTheme.info },
        markPoint: {
          symbol: "pin",
          symbolSize: 58,
          label: {
            color: chartTheme.mode === "light" ? "#fff8ea" : "#0f172a",
            fontSize: 10,
            formatter: (params: { name: string }) => params.name,
          },
          itemStyle: { color: chartTheme.warning },
          data: data
            .map((item, index) => {
              const event = item.event_id ? eventMap.get(item.event_id) : undefined;

              return event
                ? {
                    name: event.event_name,
                    coord: [index, item.online_players],
                    value: event.event_name,
                    eventId: event.event_id,
                  }
                : null;
            })
            .filter(Boolean),
        },
      },
    ],
  };

  const onEvents = {
    click: (params: ChartClickParams) => {
      const eventId = params.componentType === "markPoint" ? params.data?.eventId : undefined;
      const event = eventId ? eventMap.get(eventId) : undefined;

      if (event) {
        onEventClick(event);
      }
    },
  };

  return (
    <div className="ops-card-muted relative overflow-hidden rounded p-3">
      <ClientECharts option={option} onEvents={onEvents} style={{ width: "100%", height: 330 }} notMerge lazyUpdate />
      <DataSourceBadge sourceType="mock" className="absolute right-3 top-2" />
      <span className="absolute right-3 top-11 text-xs text-slate-400">
        {"未来可接 Steam API / 内部埋点"}
      </span>
    </div>
  );
}

function formatTime(timestamp: string): string {
  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) {
    return timestamp;
  }

  return `${String(date.getHours()).padStart(2, "0")}:00`;
}

function ChartEmptyState({ height }: { height: number }) {
  return (
    <div
      className="ops-card-muted flex items-center justify-center rounded text-sm text-slate-500"
      style={{ height }}
    >
      {"暂无 Mock 数据"}
    </div>
  );
}
