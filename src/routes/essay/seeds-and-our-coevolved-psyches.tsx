import { createFileRoute } from "@tanstack/react-router";

import { SnapshotPage } from "@/components/SnapshotPage";
import { themeStylesheets } from "@/lib/theme-styles";

export const Route = createFileRoute("/essay/seeds-and-our-coevolved-psyches")({
  loader: async () => ({ html: (await import("@/content/seeds-and-our-coevolved-psyches.html?raw")).default }),
  head: () => ({
    meta: [
      { title: "Seeds and Our Coevolved Psyches – Yuvan Aves" },
      { name: "description", content: "Drawing on childhood encounters with the colorful seeds of Chennai, Yuvan Aves explores how the living world becomes woven into our psyche, opening pathways of relation that may otherwise remain inaccessible." },
      { property: "og:title", content: "Seeds and Our Coevolved Psyches – Yuvan Aves" },
      { property: "og:url", content: "https://acidemagazine.com/essay/seeds-and-our-coevolved-psyches" },
      { property: "og:description", content: "Drawing on childhood encounters with the colorful seeds of Chennai, Yuvan Aves explores how the living world becomes woven into our psyche, opening pathways of relation that may otherwise remain inaccessible." },
      { property: "og:type", content: "article" },
      { property: "og:image", content: "/images/remote/Yuvan_Aves_1_WR_header.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/images/remote/Yuvan_Aves_1_WR_header.jpg" },
    ],
    links: themeStylesheets("_essay.css?id=8250e6169f87adbb80fa498e455193d2"),
  }),
  component: Page,
});

function Page() {
  const { html } = Route.useLoaderData();
  return <SnapshotPage html={html} />;
}