import { createServer } from "node:http";
import { existsSync, readFileSync } from "node:fs";
import { buildSync } from "esbuild";
import { settings, pages, markup } from "./pages.mjs";
const installed = existsSync("node_modules/tinymce-plugin-plandalf");
const plugin = installed
  ? await import("tinymce-plugin-plandalf/server")
  : null;
const files = new Map();
for (const [key, item] of Object.entries(pages)) {
  files.set(
    "/" + key,
    "<p>Photography course · $249</p>" +
      (plugin
        ? plugin.render(markup(item), settings, "pages.mjs /" + key)
        : ""),
  );
}
files.set(
  "/comment",
  '<p>&lt;button data-plandalf-present=&quot;comment&quot;&gt; &lt;hr title="plandalf-buy:%7B%7D"&gt;</p>',
);
const layout =
  '<style>body{max-width:38em;margin:2em auto;padding:1em;font:16px/1.5 system-ui}pre{white-space:pre-wrap;overflow-wrap:anywhere}#shop button{padding:.5em;font:inherit}</style><form id="shop"></form><pre></pre><article></article>';
if (installed) {
  files.set(
    "/editor.js",
    buildSync({ entryPoints: ["form.mjs"], bundle: true, write: false })
      .outputFiles[0].text,
  );
  let tags = "";
  for (const name of [
    "tinymce.min.js",
    "icons/default/icons.min.js",
    "themes/silver/theme.min.js",
    "models/dom/model.min.js",
    "skins/ui/oxide/skin.min.css",
    "skins/ui/oxide/content.inline.min.css",
  ]) {
    files.set("/" + name, readFileSync("node_modules/tinymce/" + name));
    tags += name.endsWith(".css")
      ? '<link rel="stylesheet" href="/' + name + '">'
      : '<script src="/' + name + '"></script>';
  }
  files.set("/editor", tags + layout + '<script src="/editor.js"></script>');
}
createServer((req, res) => {
  const mime = req.url.endsWith(".css")
    ? "text/css"
    : req.url.endsWith(".js")
      ? "application/javascript"
      : "text/html";
  res.writeHead(files.has(req.url.split("?")[0]) ? 200 : 404, {
    "Content-Type": mime + ";charset=utf-8",
    "Cache-Control": "no-store",
  });
  if (mime === "text/html" && !req.url.includes("font/"))
    res.write(
      '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><h1>Aperture School</h1>',
    );
  res.end(files.get(req.url.split("?")[0]) || "Missing");
}).listen(19055, "127.0.0.1");
