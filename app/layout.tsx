import type { Metadata } from "next";
import "./globals.css";
import "./v4.css";

export const metadata: Metadata = {
  title: "Game Publishing Ops Command Center · V4",
  description: "V4 Command Hub：游戏发行运营数据中台企业级仪表盘原型。",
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
        document.documentElement.dataset.v4Mode = nextMode;
      } catch {
        document.documentElement.dataset.opsMode = "dark";
        document.documentElement.dataset.theme = "dark";
        document.documentElement.dataset.v4Mode = "dark";
      }
    })();
  `;

  return (
    <html lang="zh-CN" data-ops-mode="dark" data-theme="dark" data-v4-mode="dark" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        {children}
      </body>
    </html>
  );
}
