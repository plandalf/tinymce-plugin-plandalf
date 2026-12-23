# Plandalf for TinyMCE

Setup guide with screenshots: https://plandalf.com/docs/frameworks/tinymce

Add a Buy button, inline Checkout or Deadline timer. Sellers need a Plandalf account. Free for your first $2k in sales.

    npm install https://github.com/plandalf/tinymce-plugin-plandalf/releases/download/v1.0.0/tinymce-plugin-plandalf-1.0.0.tgz

Load self-hosted TinyMCE 8 in your browser bundle. Use your own licence key and check [licensing](https://www.tiny.cloud/docs/tinymce/latest/license-key/) before distribution.

```js
import register from "tinymce-plugin-plandalf"
register(window.tinymce)
const [editor] = await window.tinymce.init({
  selector: "#course", license_key: yourLicenceKey,
  plugins: "plandalf", toolbar: "plandalf bold italic"
})
// When saving:
const authorHtml = editor.getContent()
```

Choose Plandalf on the toolbar. Double-click to edit a placeholder. Select it and press Delete or Backspace to remove it.

## Publish

Save only authorised authors’ HTML. Sanitise that fragment with your normal allowlist, preserving hr and its title attribute. The placeholder is a horizontal rule with a title containing the element name and URL-encoded JSON. Filters that strip titles lose the settings. Only run this Node helper once on the combined trusted article body, before inserting it in the page template. It is not a sanitiser. Escape comments, search text and visitor input separately. Never mix them into the article, including on mobile templates.

```js
import { render } from 'tinymce-plugin-plandalf/server'
const shop = { host: 'admin.plandalf.dev', mode: 'live', loadOnEveryPage: false }
const body = render(authorHtml, shop, 'course.html')
```

Unknown blocks stop publication. Pass a fourth argument `(type, node) => safeHtml` for custom parse5 nodes. Use a Checkout link or slug. For Deadline timers use your shop’s own Plandalf host and the Timer slug. Add your site’s address in Plandalf under Settings > Advanced > Test domains and connect a Stripe test account. Without both the checkout is live even when you choose Test.

To preview settings, put an empty form with id shop and a pre element in your protected editor. Import `shopForm` from `tinymce-plugin-plandalf/settings` and call `shopForm(shop, options => render(authorHtml, options))`. Copy the checked options into your server configuration. The form only previews HTML.

The visitor’s browser loads a script from Plandalf at https://HOST/js/plandalf-sdk.js asynchronously once on pages with elements, or everywhere with loadOnEveryPage. Remove any duplicate loader. No server requests to Plandalf or keys. See https://plandalf.com/docs/help/troubleshooting#csp.

To remove, delete the elements, remove the toolbar integration and render call, uninstall the package, rebuild all templates and purge page caches. Any remaining placeholders display as horizontal rules.

Tested TinyMCE 8.12.0, classic and inline, in Chrome. GPL-2.0-or-later.
