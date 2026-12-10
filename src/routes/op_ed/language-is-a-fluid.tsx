import { createFileRoute } from "@tanstack/react-router";

import { SnapshotPage } from "@/components/SnapshotPage";
import { themeStylesheets } from "@/lib/theme-styles";

export const Route = createFileRoute("/op_ed/language-is-a-fluid")({
  loader: async () => ({ html: (await import("@/content/language-is-a-fluid.html?raw")).default }),
  head: () => ({
    meta: [
      { title: "Language is a Fluid – Jake Skeets" },
      { name: "description", content: "Featuring two pieces from his new collection, Horses, this new op-ed by Diné poet Jake Skeets explores how poetry sidesteps the failures of language when it doesn’t attempt to do anything." },
      { property: "og:title", content: "Language is a Fluid – Jake Skeets" },
      { property: "og:url", content: "https://acidemagazine.com/op_ed/language-is-a-fluid" },
      { property: "og:description", content: "Featuring two pieces from his new collection, Horses, this new op-ed by Diné poet Jake Skeets explores how poetry sidesteps the failures of language when it doesn’t attempt to do anything." },
      { property: "og:type", content: "article" },
      { property: "og:image", content: "/images/remote/Language_op-ed_SEO.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/images/remote/Language_op-ed_SEO.jpg" },
    ],
    links: themeStylesheets("_op-ed.css?id=325c8b6b3c26bf33d3b25dfedf3940b8"),
  }),
  component: Page,
});

function Page() {
  const { html } = Route.useLoaderData();
  return <SnapshotPage html={html} />;
}