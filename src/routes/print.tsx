import { createFileRoute } from "@tanstack/react-router";

import { SnapshotPage } from "@/components/SnapshotPage";
import { themeStylesheets } from "@/lib/theme-styles";

export const Route = createFileRoute("/print")({
  loader: async () => ({ html: (await import("@/content/print.html?raw")).default }),
  head: () => ({
    meta: [
      { title: "Print \u2013 Acid Magazine" },
      { name: "description", content: "Acid Magazine publishes an annual print edition featuring a collection of essays, poems, artwork, and photo essays." },
      { property: "og:title", content: "Print" },
      { property: "og:url", content: "https://acidemagazine.com/print" },
      { property: "og:description", content: "Acid Magazine publishes an annual print edition featuring a collection of essays, poems, artwork, and photo essays." },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "/images/remote/1-Footer_WR.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/images/remote/1-Footer_WR.jpg" },
    ],
    links: themeStylesheets("_print.css?id=5410157353aa9ceac7e94613ad9d3d24"),
  }),
  component: Page,
});

function Page() {
  const { html } = Route.useLoaderData();
  return <SnapshotPage html={html} />;
}
