import { createFileRoute } from "@tanstack/react-router";

import { SnapshotPage } from "@/components/SnapshotPage";
import { themeStylesheets } from "@/lib/theme-styles";

export const Route = createFileRoute("/essay/a-circling-story")({
  loader: async () => ({ html: (await import("@/content/a-circling-story.html?raw")).default }),
  head: () => ({
    meta: [
      { title: "A Circling Story \u2013 Holly Haworth" },
      { name: "description", content: "How can noticing seasonal changes be a radical act in a culture fixated with endless growth? Chronicling the microseasons of the Georgia Piedmont, Holly Haworth witnesses the archetypal story of death and renewal." },
      { property: "og:title", content: "A Circling Story \u2013 Holly Haworth" },
      { property: "og:url", content: "https://acidemagazine.com/essay/a-circling-story" },
      { property: "og:description", content: "How can noticing seasonal changes be a radical act in a culture fixated with endless growth? Chronicling the microseasons of the Georgia Piedmont, Holly Haworth witnesses the archetypal story of death and renewal." },
      { property: "og:type", content: "article" },
      { property: "og:image", content: "/images/remote/Holly_Haworth_SEO.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/images/remote/Holly_Haworth_SEO.jpg" },
    ],
    links: themeStylesheets("_essay.css?id=8250e6169f87adbb80fa498e455193d2"),
  }),
  component: Page,
});

function Page() {
  const { html } = Route.useLoaderData();
  return <SnapshotPage html={html} />;
}
