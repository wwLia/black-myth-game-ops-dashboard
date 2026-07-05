"use client";

import { useEffect, useState } from "react";

export type OpsChartTheme = {
  mode: "dark" | "light";
  text: string;
  textSecondary: string;
  textMuted: string;
  axis: string;
  grid: string;
  chartBg: string;
  tooltipBg: string;
  tooltipBorder: string;
  tagBg: string;
  info: string;
  infoMuted: string;
  positive: string;
  positiveMuted: string;
  warning: string;
  warningMuted: string;
  negative: string;
  negativeMuted: string;
  neutral: string;
  neutralMuted: string;
  purple: string;
  purpleMuted: string;
  chartBandA: string;
  chartBandB: string;
};

const fallbackTheme: OpsChartTheme = {
  mode: "dark",
  text: "#f4e8d0",
  textSecondary: "#b7aa94",
  textMuted: "#8f8372",
  axis: "rgba(194,154,82,0.34)",
  grid: "rgba(194,154,82,0.14)",
  chartBg: "rgba(10,10,8,0.62)",
  tooltipBg: "rgba(7,7,6,0.96)",
  tooltipBorder: "rgba(199,154,69,0.36)",
  tagBg: "rgba(0,0,0,0.34)",
  info: "#6f8f91",
  infoMuted: "rgba(111,143,145,0.24)",
  positive: "#4f9b78",
  positiveMuted: "rgba(79,155,120,0.24)",
  warning: "#b99352",
  warningMuted: "rgba(185,147,82,0.24)",
  negative: "#b14b43",
  negativeMuted: "rgba(177,75,67,0.22)",
  neutral: "#8f8372",
  neutralMuted: "rgba(143,131,114,0.22)",
  purple: "#80678e",
  purpleMuted: "rgba(128,103,142,0.22)",
  chartBandA: "rgba(15,15,12,0.58)",
  chartBandB: "rgba(30,25,18,0.34)",
};

export function useOpsChartTheme() {
  const [theme, setTheme] = useState<OpsChartTheme>(fallbackTheme);

  useEffect(() => {
    const updateTheme = () => setTheme(readChartTheme());

    updateTheme();

    const observer = new MutationObserver(updateTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-ops-mode", "data-theme", "data-ops-project"],
    });

    window.addEventListener("storage", updateTheme);

    return () => {
      observer.disconnect();
      window.removeEventListener("storage", updateTheme);
    };
  }, []);

  return theme;
}

function readChartTheme(): OpsChartTheme {
  const root = document.documentElement;
  const styles = getComputedStyle(root);
  const mode = root.dataset.opsMode === "light" || root.dataset.theme === "light" ? "light" : "dark";
  const text = readVar(styles, "--text-primary", readVar(styles, "--ops-text", fallbackTheme.text));
  const textSecondary = readVar(styles, "--text-secondary", readVar(styles, "--ops-text-muted", fallbackTheme.textSecondary));
  const textMuted = readVar(styles, "--text-muted", readVar(styles, "--ops-text-muted", fallbackTheme.textMuted));
  const info = readVar(styles, "--ops-info", readVar(styles, "--ops-secondary", fallbackTheme.info));
  const positive = readVar(styles, "--ops-success", fallbackTheme.positive);
  const warning = readVar(styles, "--ops-primary", fallbackTheme.warning);
  const negative = readVar(styles, "--ops-danger", fallbackTheme.negative);
  const neutral = readVar(styles, "--ops-neutral", fallbackTheme.neutral);
  const purple = readVar(styles, "--ops-purple", fallbackTheme.purple);

  return {
    mode,
    text,
    textSecondary,
    textMuted,
    axis: mode === "light" ? "rgba(92,71,44,0.48)" : "rgba(194,154,82,0.34)",
    grid: mode === "light" ? "rgba(92,71,44,0.16)" : "rgba(194,154,82,0.14)",
    chartBg: readVar(styles, "--chart-bg", mode === "light" ? "rgba(246,238,224,0.88)" : fallbackTheme.chartBg),
    tooltipBg: readVar(styles, "--tooltip-bg", mode === "light" ? "rgba(255,250,240,0.98)" : fallbackTheme.tooltipBg),
    tooltipBorder: readVar(styles, "--border-strong", mode === "light" ? "rgba(121,87,38,0.36)" : fallbackTheme.tooltipBorder),
    tagBg: readVar(styles, "--tag-bg", mode === "light" ? "rgba(255,246,230,0.88)" : fallbackTheme.tagBg),
    info,
    infoMuted: alpha(info, mode === "light" ? 0.26 : 0.24),
    positive,
    positiveMuted: alpha(positive, mode === "light" ? 0.24 : 0.24),
    warning,
    warningMuted: alpha(warning, mode === "light" ? 0.24 : 0.24),
    negative,
    negativeMuted: alpha(negative, mode === "light" ? 0.2 : 0.22),
    neutral,
    neutralMuted: alpha(neutral, mode === "light" ? 0.18 : 0.22),
    purple,
    purpleMuted: alpha(purple, mode === "light" ? 0.2 : 0.22),
    chartBandA: mode === "light" ? "rgba(255,250,240,0.72)" : "rgba(15,15,12,0.58)",
    chartBandB: mode === "light" ? "rgba(239,230,216,0.62)" : "rgba(30,25,18,0.34)",
  };
}

function readVar(styles: CSSStyleDeclaration, name: string, fallback: string) {
  return styles.getPropertyValue(name).trim() || fallback;
}

function alpha(color: string, opacity: number) {
  if (color.startsWith("#") && (color.length === 7 || color.length === 4)) {
    const normalized =
      color.length === 4
        ? `#${color[1]}${color[1]}${color[2]}${color[2]}${color[3]}${color[3]}`
        : color;
    const red = parseInt(normalized.slice(1, 3), 16);
    const green = parseInt(normalized.slice(3, 5), 16);
    const blue = parseInt(normalized.slice(5, 7), 16);

    return `rgba(${red},${green},${blue},${opacity})`;
  }

  return color;
}
