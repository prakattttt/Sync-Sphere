"use client";

import { Hanken_Grotesk, JetBrains_Mono } from "next/font/google";
import { useEffect } from "react";

import { ErrorState } from "@/components/shared/error-state";
import { Logo } from "@/components/shared/logo";
import { ROUTES } from "@/lib/constants";

import "./globals.css";

// Same fonts as the root layout: this file replaces it when it fails.
const hankenGrotesk = Hanken_Grotesk({
  variable: "--font-hanken-grotesk",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

function useSavedTheme() {
  useEffect(() => {
    try {
      const saved = localStorage.getItem("theme");
      const dark =
        saved === "dark" ||
        (saved !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
      document.documentElement.classList.toggle("dark", dark);
    } catch {
      // Storage blocked: keep the default (light) theme.
    }
  }, []);
}

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useSavedTheme();

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${hankenGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <title>Something went wrong</title>
      </head>
      <body className="min-h-dvh">
        <main className="grid min-h-dvh place-items-center bg-background px-4 py-10">
          <div className="flex w-full max-w-120 flex-col gap-6">
            <Logo />
            <ErrorState
              error={error}
              onRetry={retry}
              homeHref={ROUTES.workspace}
              homeLabel="Go to workspace"
              title="SyncSpace hit a problem"
              description="Something broke before the page could load. Try again, or reload from the start."
            />
          </div>
        </main>
      </body>
    </html>
  );
}
