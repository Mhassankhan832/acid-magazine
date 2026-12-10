import { createFileRoute } from "@tanstack/react-router";

import { SnapshotPage } from "@/components/SnapshotPage";
import { themeStylesheets } from "@/lib/theme-styles";

export const Route = createFileRoute("/essay/serotiny-seeds-and-seasons-of-delay")({
  loader: async () => ({ html: (await import("@/content/serotiny.html?raw")).default }),
  head: () => ({
    meta: [
      { title: "Serotiny, Seeds, and Seasons of Delay \u2013 Sophie Strand" },
      { name: "description", content: "What established models of ecological renewal are hiding in plain sight? Sophie Strand looks to the serotinous seeds of lodgepole pines, which only release their seeds within the crucible of wildfire." },
      { property: "og:title", content: "Serotiny, Seeds, and Seasons of Delay \u2013 Sophie Strand" },
      { property: "og:url", content: "https://acidemagazine.com/essay/serotiny-seeds-and-seasons-of-delay" },
      { property: "og:description", content: "What established models of ecological renewal are hiding in plain sight? Sophie Strand looks to the serotinous seeds of lodgepole pines, which only release their seeds within the crucible of wildfire." },
      { property: "og:type", content: "article" },
      { property: "og:image", content: "/images/remote/Strand_SEO.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/images/remote/Strand_SEO.jpg" },
    ],
    links: themeStylesheets("_essay.css?id=8250e6169f87adbb80fa498e455193d2"),
  }),
  component: Page,
});

function Page() {
  const { html } = Route.useLoaderData();
  return <SnapshotPage html={html} />;
}
