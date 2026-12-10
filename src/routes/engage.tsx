import { createFileRoute } from "@tanstack/react-router";

import { SnapshotPage } from "@/components/SnapshotPage";
import { themeStylesheets } from "@/lib/theme-styles";

export const Route = createFileRoute("/engage")({
  loader: async () => ({ html: (await import("@/content/engage.html?raw")).default }),
  head: () => ({
    meta: [
      { title: "Engage \u2013 Acid Magazine" },
      { name: "description", content: "Engage with Acid Magazine. Through a variety of online and in-person events, we create interactive spaces for exploring the connections between ecology, culture, and spirituality." },
      { property: "og:title", content: "Engage \u2013 Acid Magazine" },
      { property: "og:url", content: "https://acidemagazine.com/engage" },
      { property: "og:description", content: "Engage with Acid Magazine. Through a variety of online and in-person events, we create interactive spaces for exploring the connections between ecology, culture, and spirituality." },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "/images/remote/Engage_3©Kasia-Kiliszek-scaled.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/images/remote/Engage_3©Kasia-Kiliszek-scaled.jpg" },
    ],
    links: themeStylesheets("_events.css?id=b8170d92a42c405b646f3588e901365a"),
  }),
  component: Page,
});

function Page() {
  const { html } = Route.useLoaderData();
  return <SnapshotPage html={html} />;
}
