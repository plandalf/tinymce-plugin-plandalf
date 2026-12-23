import register from "tinymce-plugin-plandalf";
import { render } from "tinymce-plugin-plandalf/server";
import { shopForm } from "tinymce-plugin-plandalf/settings";
import { settings, markup, pages } from "./pages.mjs";
register(window.tinymce);
document.querySelector("article").innerHTML = markup(pages.buy);
window.tinymce
  .init({
    selector: "article",
    inline: true,
    license_key: "gpl",
    plugins: "plandalf",
    toolbar: "plandalf bold italic",
    menubar: false,
    skin: false,
    content_css: false,
    promotion: false,
  })
  .then(([editor]) =>
    shopForm(settings, (opts) => render(editor.getContent(), opts)),
  );
