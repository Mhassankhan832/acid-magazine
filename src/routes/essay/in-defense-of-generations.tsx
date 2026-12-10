import { createFileRoute } from "@tanstack/react-router";

import { SnapshotPage } from "@/components/SnapshotPage";
import { themeStylesheets } from "@/lib/theme-styles";

export const Route = createFileRoute("/essay/in-defense-of-generations")({
  loader: async () => ({ html: (await import("@/content/in-defense-of-generations.html?raw")).default }),
  head: () => ({
    meta: [
      { title: "In Defense of Generation(s) – Stephanie Krzywonos" },
      { name: "description", content: "Troubled by how the age-old process of writing is transforming in the hands of artificial intelligence, Stephanie Krzywonos calls us to participate in Earth's creativity and remember Her superintelligence." },
      { property: "og:title", content: "In Defense of Generation(s) – Stephanie Krzywonos" },
      { property: "og:url", content: "https://acidemagazine.com/essay/in-defense-of-generations" },
      { property: "og:description", content: "Troubled by how the age-old process of writing is transforming in the hands of artificial intelligence, Stephanie Krzywonos calls us to participate in Earth's creativity and remember Her superintelligence." },
      { property: "og:type", content: "article" },
      { property: "og:image", content: "/images/remote/In_defense_SEO.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/images/remote/In_defense_SEO.jpg" },
    ],
    links: themeStylesheets("_essay.css?id=8250e6169f87adbb80fa498e455193d2"),
  }),
  component: Page,
});

function Page() {
  const { html } = Route.useLoaderData();
  return <SnapshotPage html={html} />;
}