import { createFileRoute } from "@tanstack/react-router";

import { SnapshotPage } from "@/components/SnapshotPage";
import { themeStylesheets } from "@/lib/theme-styles";

export const Route = createFileRoute("/essay/five-hundred-words")({
  loader: async () => ({ html: (await import("@/content/five-hundred-words.html?raw")).default }),
  head: () => ({
    meta: [
      { title: "Five Hundred Words – Marie Mutsuki Mockett" },
      { name: "description", content: "Contemplating the endurance of haiku in a time of climate unraveling, Marie Mutsuki Mockett explores the capacity of this cultural tradition to reimagine our relationship with changing ecological realities." },
      { property: "og:title", content: "Five Hundred Words – Marie Mutsuki Mockett" },
      { property: "og:url", content: "https://acidemagazine.com/essay/five-hundred-words" },
      { property: "og:description", content: "Contemplating the endurance of haiku in a time of climate unraveling, Marie Mutsuki Mockett explores the capacity of this cultural tradition to reimagine our relationship with changing ecological realities." },
      { property: "og:type", content: "article" },
      { property: "og:image", content: "/images/remote/500_Words_SEO.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/images/remote/500_Words_SEO.jpg" },
    ],
    links: themeStylesheets("_essay.css?id=8250e6169f87adbb80fa498e455193d2"),
  }),
  component: Page,
});

function Page() {
  const { html } = Route.useLoaderData();
  return <SnapshotPage html={html} />;
}