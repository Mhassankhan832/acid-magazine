/** Stylesheets vendored locally (public/css) — the remote host blocked the browser
 * in this environment, so pages rendered unstyled. Same files, local paths. */
export function themeStylesheets(pageCss: string) {
  const page = pageCss.split("?")[0];
  return [
    { rel: "stylesheet", href: "/css/main.css" },
    { rel: "stylesheet", href: `/css/${page}` },
    // Local overrides (footer-gap fix etc.) — last, so they win on ties.
    { rel: "stylesheet", href: "/css/local-fixes.css" },
  ];
}
