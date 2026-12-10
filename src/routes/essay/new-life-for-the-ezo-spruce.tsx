import { createFileRoute } from "@tanstack/react-router";

import { SnapshotPage } from "@/components/SnapshotPage";
import { themeStylesheets } from "@/lib/theme-styles";

export const Route = createFileRoute("/essay/new-life-for-the-ezo-spruce")({
  loader: async () => ({ html: (await import("@/content/new-life-for-the-ezo-spruce.html?raw")).default }),
  head: () => ({
    meta: [
      { title: "New Life for the Ezo Spruce – Aya Kōda" },
      { name: "description", content: "Eager to meet Ezo spruces, Japanese writer Aya Kōda travels to the mountain forests of Hokkaido in this excerpt from her classic, “Tree,” recently translated into English for the first time by Charlotte Goff." },
      { property: "og:title", content: "New Life for the Ezo Spruce – Aya Kōda" },
      { property: "og:url", content: "https://acidemagazine.com/essay/new-life-for-the-ezo-spruce" },
      { property: "og:description", content: "Eager to meet Ezo spruces, Japanese writer Aya Kōda travels to the mountain forests of Hokkaido in this excerpt from her classic, “Tree,” recently translated into English for the first time by Charlotte Goff." },
      { property: "og:type", content: "article" },
      { property: "og:image", content: "/images/remote/Aya_Koda_SEO.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/images/remote/Aya_Koda_SEO.jpg" },
    ],
    links: themeStylesheets("_essay.css?id=8250e6169f87adbb80fa498e455193d2"),
  }),
  component: Page,
});

function Page() {
  const { html } = Route.useLoaderData();
  return <SnapshotPage html={html} />;
}