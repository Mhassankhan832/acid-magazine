import { createFileRoute } from "@tanstack/react-router";

import { SnapshotPage } from "@/components/SnapshotPage";
import { themeStylesheets } from "@/lib/theme-styles";

export const Route = createFileRoute("/essay/the-thread-of-belonging")({
  loader: async () => ({ html: (await import("@/content/the-thread-of-belonging.html?raw")).default }),
  head: () => ({
    meta: [
      { title: "The Thread of Belonging – Dara McAnulty" },
      { name: "description", content: "Irish writer and naturalist Dara McAnulty enfolds us in the earthly belonging that emerges when we feel ourselves flowing with the season." },
      { property: "og:title", content: "The Thread of Belonging – Dara McAnulty" },
      { property: "og:url", content: "https://acidemagazine.com/essay/the-thread-of-belonging" },
      { property: "og:description", content: "Irish writer and naturalist Dara McAnulty enfolds us in the earthly belonging that emerges when we feel ourselves flowing with the season." },
      { property: "og:type", content: "article" },
      { property: "og:image", content: "/images/remote/Thread_Belonging_SEO.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/images/remote/Thread_Belonging_SEO.jpg" },
    ],
    links: themeStylesheets("_essay.css?id=8250e6169f87adbb80fa498e455193d2"),
  }),
  component: Page,
});

function Page() {
  const { html } = Route.useLoaderData();
  return <SnapshotPage html={html} />;
}