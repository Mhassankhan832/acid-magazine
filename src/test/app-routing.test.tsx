import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { localHref } from "@/lib/snapshot-html";
import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

  it.each([
    "/",
    "/engage",
    "/print",
    "/essay/a-circling-story",
    "/essay/serotiny-seeds-and-seasons-of-delay",
    "/essay/seeds-and-our-coevolved-psyches",
    "/essay/protecting-bahsahwahbee",
    "/essay/benchmarking",
    "/essay/new-life-for-the-ezo-spruce",
    "/essay/thirty-two-words-for-field",
    "/essay/the-thread-of-belonging",
    "/essay/five-hundred-words",
    "/op_ed/language-is-a-fluid",
    "/essay/in-defense-of-generations",
    "/essay/the-fire-last-time",
    "/essay/alive-in-the-skin-of-a-rivers-flow",
    "/essay/supracellular",
    "/essay/unraveling-ttw",
  ])("matches a page for %s", (path) => {
    expect(router.matchRoutes(path).at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("sends rebuilt pages to local copies and other magazine pages home", () => {
    expect(localHref("https://acidemagazine.com/print/")).toBe("/print");
    expect(localHref("https://acidemagazine.com/essay/benchmarking/")).toBe(
      "/essay/benchmarking",
    );
    expect(localHref("https://acidemagazine.com/op_ed/language-is-a-fluid/")).toBe(
      "/op_ed/language-is-a-fluid",
    );
    expect(localHref("https://acidemagazine.com/podcast/")).toBe("/");
    expect(
      localHref(
        "https://acidemagazine.com/conversation/seeds-and-structures-a-conversation-at-londons-architectural-association/",
      ),
    ).toBe("/");
    expect(localHref("https://www.vimeo.com/123456")).toBe(
      "https://www.vimeo.com/123456",
    );
  });
});
