import { createFileRoute } from "@tanstack/react-router";

import { SnapshotPage } from "@/components/SnapshotPage";
import { themeStylesheets } from "@/lib/theme-styles";

export const Route = createFileRoute("/essay/unraveling-ttw")({
  loader: async () => ({ html: (await import("@/content/unraveling-ttw.html?raw")).default }),
  head: () => ({
    meta: [
      { title: "Unraveling – Terry Tempest Williams" },
      { name: "description", content: "To unravel is to come undone — and to reveal what was hidden all along. A walk, a dictionary, and a heron on the river." },
      { property: "og:title", content: "Unraveling – Terry Tempest Williams" },
      { property: "og:url", content: "https://acidemagazine.com/essay/unraveling-ttw" },
      { property: "og:description", content: "To unravel is to come undone — and to reveal what was hidden all along. A walk, a dictionary, and a heron on the river." },
      { property: "og:type", content: "article" },
      { property: "og:image", content: "/images/TTW_Thumb_Portrait.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/images/TTW_Thumb_Portrait.jpg" },
    ],
    links: themeStylesheets("_essay.css?id=8250e6169f87adbb80fa498e455193d2"),
  }),
  component: Page,
});

function Page() {
  const { html } = Route.useLoaderData();
  return <SnapshotPage html={html} />;
}
