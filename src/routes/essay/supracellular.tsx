import { createFileRoute } from "@tanstack/react-router";

import { SnapshotPage } from "@/components/SnapshotPage";
import { themeStylesheets } from "@/lib/theme-styles";

export const Route = createFileRoute("/essay/supracellular")({
  loader: async () => ({ html: (await import("@/content/supracellular.html?raw")).default }),
  head: () => ({
    meta: [
      { title: "Supracellular – Sophie Strand" },
      { name: "description", content: "A meditation on letting the imagination wander past the walls of the self — into river, into mycelium, into the blood of a butterfly." },
      { property: "og:title", content: "Supracellular – Sophie Strand" },
      { property: "og:url", content: "https://acidemagazine.com/essay/supracellular" },
      { property: "og:description", content: "A meditation on letting the imagination wander past the walls of the self — into river, into mycelium, into the blood of a butterfly." },
      { property: "og:type", content: "article" },
      { property: "og:image", content: "/images/rar/Supracellular_Thumb_portrait.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/images/rar/Supracellular_Thumb_portrait.jpg" },
    ],
    links: themeStylesheets("_essay.css?id=8250e6169f87adbb80fa498e455193d2"),
  }),
  component: Page,
});

function Page() {
  const { html } = Route.useLoaderData();
  return <SnapshotPage html={html} />;
}
