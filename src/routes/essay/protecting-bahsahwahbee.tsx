import { createFileRoute } from "@tanstack/react-router";

import { SnapshotPage } from "@/components/SnapshotPage";
import { themeStylesheets } from "@/lib/theme-styles";

export const Route = createFileRoute("/essay/protecting-bahsahwahbee")({
  loader: async () => ({ html: (await import("@/content/protecting-bahsahwahbee.html?raw")).default }),
  head: () => ({
    meta: [
      { title: "Protecting Bahsahwahbee – Josh Jackson" },
      { name: "description", content: "Guided by Newe elders Delaine and Rick Spilsbury, writer Josh Jackson traces what could be lost if the springs that sustain a sacred grove of Rocky Mountain junipers in far eastern Nevada run dry." },
      { property: "og:title", content: "Protecting Bahsahwahbee – Josh Jackson" },
      { property: "og:url", content: "https://acidemagazine.com/essay/protecting-bahsahwahbee" },
      { property: "og:description", content: "Guided by Newe elders Delaine and Rick Spilsbury, writer Josh Jackson traces what could be lost if the springs that sustain a sacred grove of Rocky Mountain junipers in far eastern Nevada run dry." },
      { property: "og:type", content: "article" },
      { property: "og:image", content: "/images/remote/Bahsahwahbee_SEO.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/images/remote/Bahsahwahbee_SEO.jpg" },
    ],
    links: themeStylesheets("_essay.css?id=8250e6169f87adbb80fa498e455193d2"),
  }),
  component: Page,
});

function Page() {
  const { html } = Route.useLoaderData();
  return <SnapshotPage html={html} />;
}