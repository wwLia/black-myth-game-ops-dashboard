import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Game Publishing Ops Command Center · V3",
  description: "V3 Command Hub：游戏发行与玩家反馈行动中台原型",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const themeBootScript = `
    (() => {
      try {
        const mode = window.localStorage?.getItem("ops-display-mode");
        const cookieMode = document.cookie
          .split("; ")
          .find((entry) => entry.startsWith("ops-display-mode="))
          ?.split("=")[1];
        const nextMode = mode === "light" || mode === "dark" ? mode : cookieMode === "light" ? "light" : "dark";
        document.documentElement.dataset.opsMode = nextMode;
        document.documentElement.dataset.theme = nextMode;
      } catch {
        document.documentElement.dataset.opsMode = "dark";
        document.documentElement.dataset.theme = "dark";
      }
    })();
  `;

  return (
    <html lang="zh-CN" data-ops-mode="dark" data-theme="dark" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        {children}
      </body>
    </html>
  );
}
