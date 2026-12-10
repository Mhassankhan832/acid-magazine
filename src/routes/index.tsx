import { createFileRoute } from "@tanstack/react-router";

import { SnapshotPage } from "@/components/SnapshotPage";
import { themeStylesheets } from "@/lib/theme-styles";

export const Route = createFileRoute("/")({
  loader: async () => ({ html: (await import("@/content/home.html?raw")).default }),
  head: () => ({
    meta: [
      { title: "Connecting the threads between ecology, culture, and spirituality \u2013 Acid Magazine" },
      { name: "description", content: "Acid Magazine is an online publication with an annual print edition connecting the threads between ecology, culture, and spirituality." },
      { property: "og:title", content: "Acid Magazine" },
      { property: "og:url", content: "https://acidemagazine.com/" },
      { property: "og:description", content: "Acid Magazine is an online publication with an annual print edition connecting the threads between ecology, culture, and spirituality." },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "/images/remote/EM-FB.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/images/remote/EM-FB.jpg" },
    ],
    links: themeStylesheets("_home.css?id=24965901128756333536f6cc97dfa779"),
  }),
  component: Page,
});

function Page() {
  const { html } = Route.useLoaderData();
  return <SnapshotPage html={html} />;
}
