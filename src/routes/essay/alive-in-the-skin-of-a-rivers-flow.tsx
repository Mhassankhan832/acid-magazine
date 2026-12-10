import { createFileRoute } from "@tanstack/react-router";

import { SnapshotPage } from "@/components/SnapshotPage";
import { themeStylesheets } from "@/lib/theme-styles";

export const Route = createFileRoute("/essay/alive-in-the-skin-of-a-rivers-flow")({
  loader: async () => ({ html: (await import("@/content/alive-in-the-skin-of-a-rivers-flow.html?raw")).default }),
  head: () => ({
    meta: [
      { title: "Alive in the Skin of a River’s Flow – Susan Murphy Roshi" },
      { name: "description", content: "The old season words of haiku were written for a world that arrived on time. What happens to the poem when the seasons themselves begin to slip?" },
      { property: "og:title", content: "Alive in the Skin of a River’s Flow – Susan Murphy Roshi" },
      { property: "og:url", content: "https://acidemagazine.com/essay/alive-in-the-skin-of-a-rivers-flow" },
      { property: "og:description", content: "The old season words of haiku were written for a world that arrived on time. What happens to the poem when the seasons themselves begin to slip?" },
      { property: "og:type", content: "article" },
      { property: "og:image", content: "/images/rar/Alive_Skin_River_THIUMB_portrait.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/images/rar/Alive_Skin_River_THIUMB_portrait.jpg" },
    ],
    links: themeStylesheets("_essay.css?id=8250e6169f87adbb80fa498e455193d2"),
  }),
  component: Page,
});

function Page() {
  const { html } = Route.useLoaderData();
  return <SnapshotPage html={html} />;
}
