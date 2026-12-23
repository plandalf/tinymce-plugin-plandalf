import {
  fields,
  defaults,
  descriptions,
  read,
  encode,
  decode,
  escape,
} from "./shared.js";
const selector = 'hr[title^="plandalf-"]';
export default function register(tinymce) {
  tinymce.PluginManager.add("plandalf", (editor) => {
    const ui = editor.ui.registry;
    ui.addIcon(
      "plandalf",
      '<svg width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M1 19 9 5l4 7 3-5 7 12H1Zm5-3h6l-3-5Zm8 0h4l-2-4Z"/></svg>',
    );
    function open(kind, node) {
      const [title, description] = descriptions[kind];
      const initialData = defaults(kind);
      if (node)
        try {
          Object.assign(
            initialData,
            read(kind, { ...initialData, ...decode(node.title) }),
          );
        } catch (error) {
          editor.windowManager.alert(error.message);
        }
      const help = (text) => ({
        type: "htmlpanel",
        html:
          '<div style="white-space:normal;color:#526264;font:400 14px/1.45 system-ui">' +
          escape(text) +
          "</div>",
      });
      const items = [help(description)];
      for (const [name, [label, choices, note]] of Object.entries(
        fields[kind],
      )) {
        items.push(
          choices
            ? {
                type: "selectbox",
                name,
                label,
                items: Object.entries(choices).map(([value, text]) => ({
                  text,
                  value,
                })),
              }
            : { type: "input", name, label },
        );
        if (note) items.push(help(note));
      }
      editor.windowManager.open({
        title,
        body: { type: "panel", items },
        initialData,
        buttons: [
          { type: "cancel", text: "Cancel" },
          { type: "submit", text: node ? "Update" : "Insert", primary: true },
        ],
        onSubmit(api) {
          let title;
          try {
            title = encode(kind, read(kind, api.getData()));
          } catch (err) {
            editor.windowManager.alert(err.message, () =>
              api.focus(Object.keys(initialData)[0]),
            );
            return;
          }
          api.close();
          if (node)
            editor.undoManager.transact(() => {
              node.title = title;
            });
          else editor.insertContent('<hr title="' + escape(title) + '">');
        },
      });
    }
    ui.addMenuButton("plandalf", {
      icon: "plandalf",
      text: "Plandalf",
      fetch: (done) =>
        done(
          Object.entries(descriptions).map(([kind, [text]]) => ({
            type: "menuitem",
            text,
            onAction: () => open(kind),
          })),
        ),
    });
    editor.on("PreInit", () => {
      editor.parser.addNodeFilter("hr", (nodes) => {
        for (const n of nodes)
          if (n.attr("title")?.startsWith("plandalf-"))
            n.attr("contenteditable", "false");
      });
      editor.serializer.addNodeFilter("hr", (nodes) => {
        for (const n of nodes)
          if (n.attr("title")?.startsWith("plandalf-")) {
            n.attr("contenteditable", null);
            n.attr("data-mce-selected", null);
          }
      });
    });
    editor.on("init", () =>
      editor.dom.addStyle(`
 ${selector}{height:auto;display:block;background:#edf7f7;padding:1em;cursor:pointer;border:none;color:#12554c}
 ${selector}[data-mce-selected]{outline:2px solid teal}
 ${Object.entries(descriptions)
   .map(
     ([kind, [text]]) =>
       'hr[title^="plandalf-' + kind + ':"]::after{content:"' + text + '"}',
   )
   .join("\n")}
 `),
    );
    editor.on("PastePostProcess", (e) =>
      e.node.querySelectorAll(selector).forEach((el) => el.remove()),
    );
    editor.on("click", (e) => {
      if (e.target.matches(selector)) {
        editor.selection.select(e.target);
        editor.nodeChanged();
      }
    });
    editor.on("dblclick keydown", (e) => {
      const node =
        e.type === "dblclick" ? e.target : editor.selection.getNode();
      if (!node.matches(selector)) return;
      const kind = node.title.split(":")[0].slice(9);
      if (e.type === "dblclick" || e.key === "Enter") {
        e.preventDefault();
        if (Object.hasOwn(fields, kind)) open(kind, node);
      }
    });
    return {
      getMetadata: () => ({ name: "Plandalf", url: "https://plandalf.com" }),
    };
  });
}
