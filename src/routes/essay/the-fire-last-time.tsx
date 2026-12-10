import { createFileRoute } from "@tanstack/react-router";

import { SnapshotPage } from "@/components/SnapshotPage";
import { themeStylesheets } from "@/lib/theme-styles";

export const Route = createFileRoute("/essay/the-fire-last-time")({
  loader: async () => ({ html: (await import("@/content/the-fire-last-time.html?raw")).default }),
  head: () => ({
    meta: [
      { title: "The Fire Last Time – Jonathan S. Blake" },
      { name: "description", content: "Beneath the streets of Los Angeles, the tar pits keep a record of a world that burned — and of the creatures that never came back." },
      { property: "og:title", content: "The Fire Last Time – Jonathan S. Blake" },
      { property: "og:url", content: "https://acidemagazine.com/essay/the-fire-last-time" },
      { property: "og:description", content: "Beneath the streets of Los Angeles, the tar pits keep a record of a world that burned — and of the creatures that never came back." },
      { property: "og:type", content: "article" },
      { property: "og:image", content: "/images/Fire_Last_TIme_THUMB_portrait.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/images/Fire_Last_TIme_THUMB_portrait.jpg" },
    ],
    links: themeStylesheets("_essay.css?id=8250e6169f87adbb80fa498e455193d2"),
  }),
  component: Page,
});

function Page() {
  const { html } = Route.useLoaderData();
  return <SnapshotPage html={html} />;
}
