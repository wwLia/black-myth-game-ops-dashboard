"use client";

import { useEffect, useRef } from "react";
import { ClientECharts } from "@/components/ClientECharts";
import { useOpsChartTheme } from "@/components/useOpsChartTheme";
import type { EChartsType } from "echarts";
import { DataSourceBadge } from "@/components/DataSourceBadge";
import type { TopicDistributionPoint } from "@/types/dashboard";

export type TopicDistributionChartProps = {
  data: TopicDistributionPoint[];
  activeTopic: string;
  onTopicClick: (topic: string) => void;
};

const attentionThreshold = 70;
type RendererClickEvent = { offsetX?: number; offsetY?: number; zrX?: number; zrY?: number };

export function TopicDistributionChart({ data, activeTopic, onTopicClick }: TopicDistributionChartProps) {
  const chartTheme = useOpsChartTheme();
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const handleContainerClick = (event: MouseEvent | PointerEvent | React.MouseEvent<HTMLDivElement>) => {
    const box = chartContainerRef.current?.getBoundingClientRect();

    if (!box || !data.length) {
      return;
    }

    const ratio = (event.clientX - box.left) / box.width;
    const dataIndex = Math.min(data.length - 1, Math.max(0, Math.floor(ratio * data.length)));
    const topic = data[dataIndex]?.topic;

    if (topic) {
      onTopicClick(topic);
    }
  };
  useEffect(() => {
    const container = chartContainerRef.current;

    if (!container) {
      return;
    }

    container.addEventListener("click", handleContainerClick, true);
    container.addEventListener("pointerdown", handleContainerClick, true);

    return () => {
      container.removeEventListener("click", handleContainerClick, true);
      container.removeEventListener("pointerdown", handleContainerClick, true);
    };
  });
  const handleChartReady = (chart: EChartsType) => {
    const renderer = chart.getZr();
    renderer.off("click");
    renderer.on("click", (event: RendererClickEvent) => {
      const x = event.offsetX ?? event.zrX ?? 0;
      const y = event.offsetY ?? event.zrY ?? 0;
      const convertedValue = chart.convertFromPixel({ xAxisIndex: 0 }, [x, y]);
      const rawIndex = Array.isArray(convertedValue) ? convertedValue[0] : convertedValue;
      const dataIndex = Math.round(Number(rawIndex));
      const topic = data[dataIndex]?.topic;

      if (topic) {
        onTopicClick(topic);
      }
    });
  };

  if (!data.length) {
    return <ChartEmptyState height={330} />;
  }

  const safeData = data
    .map((item) => ({
      ...item,
      reviewCount: finiteNumber(item.reviewCount),
      recommendedReviews: finiteNumber(item.recommendedReviews),
      notRecommendedReviews: finiteNumber(item.notRecommendedReviews),
      recommendRate: finiteNumber(item.recommendRate),
    }))
    .filter((item) => item.topic && item.reviewCount >= 0);

  if (!safeData.length) {
    return <ChartEmptyState height={330} />;
  }

  const option = {
    backgroundColor: chartTheme.chartBg,
    color: [chartTheme.info, chartTheme.positive],
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
      backgroundColor: chartTheme.tooltipBg,
      borderColor: chartTheme.tooltipBorder,
      textStyle: { color: chartTheme.text },
      formatter: (params: Array<{ name: string }>) => {
        const topic = safeData.find((item) => item.topic === params[0]?.name);

        if (!topic) {
          return "";
        }

        const attentionNote =
          topic.reviewCount > 0 && topic.recommendRate < attentionThreshold
            ? `<br/><span style="color:${chartTheme.negative}">需关注</span>`
            : "";

        return [
          `<strong>${topic.topic}</strong>`,
          `评论数：${topic.reviewCount.toLocaleString("zh-CN")}`,
          `推荐数：${topic.recommendedReviews.toLocaleString("zh-CN")}`,
          `不推荐数：<span style="color:${chartTheme.negative}">${topic.notRecommendedReviews.toLocaleString("zh-CN")}</span>`,
          `推荐率：${topic.recommendRate.toFixed(1)}%${attentionNote}`,
        ].join("<br/>");
      },
    },
    legend: { top: 0, textStyle: { color: chartTheme.textSecondary } },
    grid: { left: 52, right: 48, top: 48, bottom: 72 },
    xAxis: {
      type: "category",
      data: safeData.map((item) => item.topic),
      axisLabel: { color: chartTheme.textMuted, interval: 0, rotate: 22 },
      axisLine: { lineStyle: { color: chartTheme.axis } },
    },
    yAxis: [
      {
        type: "value",
        name: "评论数",
        nameTextStyle: { color: chartTheme.textMuted },
        axisLabel: { color: chartTheme.textMuted },
        splitLine: { lineStyle: { color: chartTheme.grid } },
      },
      {
        type: "value",
        name: "推荐率",
        min: 0,
        max: 100,
        nameTextStyle: { color: chartTheme.textMuted },
        axisLabel: { color: chartTheme.textMuted, formatter: "{value}%" },
        splitLine: { show: false },
      },
    ],
    series: [
      {
        name: "评论数",
        type: "bar",
        barWidth: 24,
        data: safeData.map((item) => ({
          value: item.reviewCount,
          itemStyle: {
            color:
              activeTopic === item.topic
                ? chartTheme.info
                : item.reviewCount > 0 && item.recommendRate < attentionThreshold
                  ? chartTheme.negative
                  : {
                      type: "linear",
                      x: 0,
                      y: 0,
                      x2: 0,
                      y2: 1,
                      colorStops: [
                        { offset: 0, color: chartTheme.info },
                        { offset: 1, color: chartTheme.infoMuted },
                      ],
                    },
            borderColor: activeTopic === item.topic ? chartTheme.text : chartTheme.axis,
            borderWidth: activeTopic === item.topic ? 2 : 1,
            borderRadius: [6, 6, 0, 0],
          },
        })),
        label: {
          show: true,
          position: "top",
          color: chartTheme.text,
          formatter: (params: { dataIndex: number }) => safeData[params.dataIndex].reviewCount.toLocaleString("zh-CN"),
        },
      },
      {
        name: "推荐率",
        type: "line",
        yAxisIndex: 1,
        smooth: true,
        symbolSize: 8,
        data: safeData.map((item) => item.recommendRate),
        lineStyle: { color: chartTheme.positive, width: 3 },
        itemStyle: { color: chartTheme.positive, borderColor: chartTheme.text, borderWidth: 1 },
        markLine: {
          silent: true,
          symbol: "none",
          label: { color: chartTheme.negative, formatter: "关注阈值 70%" },
          lineStyle: { color: chartTheme.negativeMuted, type: "dashed" },
          data: [{ yAxis: attentionThreshold }],
        },
        label: {
          show: true,
          position: "top",
          color: chartTheme.positive,
          formatter: (params: { value: number }) => `${Number(params.value).toFixed(1)}%`,
        },
      },
    ],
  };

  return (
    <div ref={chartContainerRef} className="ops-card-muted relative min-h-[330px] min-w-0 overflow-hidden rounded p-3">
      <DataSourceBadge sourceType="real" className="absolute right-3 top-2 z-10" />
      <ClientECharts
        option={option}
        style={{ width: "100%", height: 330 }}
        onChartReady={handleChartReady}
        onEvents={{
          click: (params: { componentType?: string; seriesType?: string; name?: string }) => {
            if (params.componentType === "series" && params.seriesType === "bar" && params.name) {
              onTopicClick(params.name);
            }
          },
        }}
      />
    </div>
  );
}

function finiteNumber(value: number): number {
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : 0;
}

function ChartEmptyState({ height }: { height: number }) {
  return (
    <div
      className="ops-card-muted flex items-center justify-center rounded text-sm text-slate-500"
      style={{ height }}
    >
      {"当前筛选条件下暂无真实评论主题分布数据"}
    </div>
  );
}
