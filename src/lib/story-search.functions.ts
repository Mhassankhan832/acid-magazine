import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const SEARCH_URL = "https://emergencemagazine.org/wp/wp-admin/admin-ajax.php?action=search";

// The magazine's own story search; the browser cannot call it directly (no CORS), so it is relayed here.
export const searchStories = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      fields: z.array(z.tuple([z.string().max(64), z.string().max(200)])).max(40),
    }),
  )
  .handler(async ({ data }) => {
    const body = new URLSearchParams();
    for (const [key, value] of data.fields) body.append(key, value);
    const response = await fetch(SEARCH_URL, {
      method: "POST",
      headers: { Accept: "application/json" },
      body,
    });
    if (!response.ok) return { html: "", ok: false };
    const json = (await response.json()) as { html?: unknown };
    return { html: typeof json.html === "string" ? json.html : "", ok: true };
  });
