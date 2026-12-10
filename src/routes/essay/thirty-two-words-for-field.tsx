import { createFileRoute } from "@tanstack/react-router";

import { SnapshotPage } from "@/components/SnapshotPage";
import { themeStylesheets } from "@/lib/theme-styles";

export const Route = createFileRoute("/essay/thirty-two-words-for-field")({
  loader: async () => ({ html: (await import("@/content/thirty-two-words-for-field.html?raw")).default }),
  head: () => ({
    meta: [
      { title: "Thirty-Two Words for Field – Manchán Magan" },
      { name: "description", content: "Weaving together folklore, proverb, and cultural memory, Manchán Magan traces the ecological intimacy encoded in the Irish language." },
      { property: "og:title", content: "Thirty-Two Words for Field – Manchán Magan" },
      { property: "og:url", content: "https://acidemagazine.com/essay/thirty-two-words-for-field" },
      { property: "og:description", content: "Weaving together folklore, proverb, and cultural memory, Manchán Magan traces the ecological intimacy encoded in the Irish language." },
      { property: "og:type", content: "article" },
      { property: "og:image", content: "/images/remote/32_words_SEO.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/images/remote/32_words_SEO.jpg" },
    ],
    links: themeStylesheets("_essay.css?id=8250e6169f87adbb80fa498e455193d2"),
  }),
  component: Page,
});

function Page() {
  const { html } = Route.useLoaderData();
  return <SnapshotPage html={html} />;
}