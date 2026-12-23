import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
const dom = await JSDOM.fromURL("http://127.0.0.1:19055/editor", {
  resources: "usable",
  runScripts: "dangerously",
  pretendToBeVisual: true,
  beforeParse(w) {
    Object.defineProperty(w.HTMLElement.prototype, "isContentEditable", {
      get() {
        return (
          this.closest("[contenteditable]")?.getAttribute("contenteditable") ===
          "true"
        );
      },
    });
    Object.defineProperty(w.HTMLElement.prototype, "contentEditable", {
      get() {
        return this.getAttribute("contenteditable") ?? "inherit";
      },
      set(v) {
        this.setAttribute("contenteditable", v);
      },
    });
    w.matchMedia = () => ({
      matches: false,
      addListener() {},
      removeListener() {},
      addEventListener() {},
      removeEventListener() {},
    });
    w.CSS = { escape: (s) => s, supports: () => false };
    w.ResizeObserver = w.IntersectionObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
    w.document.execCommand = () => true;
    w.document.queryCommandState = w.document.queryCommandSupported = () =>
      false;
    w.Range.prototype.getClientRects = () => [];
    w.Range.prototype.getBoundingClientRect = () => new w.DOMRect();
    w.document.elementFromPoint = () => w.document.body;
    w.scrollTo = () => {};
  },
});
const w = dom.window,
  d = w.document,
  q = (s) => d.querySelector(s);
for (let i = 0; i < 80 && !q("#shop input"); i++)
  await new Promise((r) => setTimeout(r, 50));
const editor = w.tinymce.activeEditor;
assert(editor?.plugins.plandalf);
const shop = q("#shop");
shop.elements.host.value = "bad";
shop.requestSubmit();
assert.match(q("pre").textContent, /host/);
shop.elements.host.value = "mine.plandalf.dev";
shop.elements.mode.value = "live";
shop.requestSubmit();
await Promise.resolve();
assert.match(q("pre").textContent, /mine.plandalf.dev/);
assert.match(q("pre").textContent, /mode="live"/);
const ui = editor.ui.registry.getAll();
assert(ui.icons.plandalf);
ui.buttons.plandalf.fetch((items) => {
  assert.equal(items.length, 3);
  for (const [i, kind] of ["buy", "inline", "timer"].entries()) {
    const hr = q("article hr");
    assert.equal(hr.getAttribute("contenteditable"), "false");
    hr.click();
    editor.selection.select(hr);
    editor.execCommand(i ? "ForwardDelete" : "Delete");
    assert(!q("article hr"));
    editor.focus();
    editor.selection.setCursorLocation(q("article p"), 0);
    items[i].onAction();
    const dialog = q(".tox-dialog");
    assert(dialog.textContent.includes(items[i].text));
    const input = dialog.querySelector("input");
    input.value = "spring";
    input.dispatchEvent(new w.Event("input", { bubbles: true }));
    [...dialog.querySelectorAll("button")]
      .find((b) => b.textContent === "Insert")
      .click();
    assert.match(editor.getContent(), new RegExp("plandalf-" + kind + ":"));
    assert(!editor.getContent().includes("contenteditable"));
  }
});
console.log(
  "TinyMCE menu, settings, dialogs, deletion and serialisation passed",
);
w.close();
