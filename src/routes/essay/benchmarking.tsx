import { createFileRoute } from "@tanstack/react-router";

import { SnapshotPage } from "@/components/SnapshotPage";
import { themeStylesheets } from "@/lib/theme-styles";

export const Route = createFileRoute("/essay/benchmarking")({
  loader: async () => ({ html: (await import("@/content/benchmarking.html?raw")).default }),
  head: () => ({
    meta: [
      { title: "Benchma(r)king – James Bridle" },
      { name: "description", content: "Technologist and artist James Bridle conducts a simple chair-building experiment to explore how our embodied intelligence could meet AI’s disembodied knowledge in more meaningful ways." },
      { property: "og:title", content: "Benchma(r)king – James Bridle" },
      { property: "og:url", content: "https://acidemagazine.com/essay/benchmarking" },
      { property: "og:description", content: "Technologist and artist James Bridle conducts a simple chair-building experiment to explore how our embodied intelligence could meet AI’s disembodied knowledge in more meaningful ways." },
      { property: "og:type", content: "article" },
      { property: "og:image", content: "/images/remote/Bridle_Chair_SEO.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/images/remote/Bridle_Chair_SEO.jpg" },
    ],
    links: themeStylesheets("_essay.css?id=8250e6169f87adbb80fa498e455193d2"),
  }),
  component: Page,
});

function Page() {
  const { html } = Route.useLoaderData();
  return <SnapshotPage html={html} />;
}