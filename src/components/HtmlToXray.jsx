import { useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import Link from "@tiptap/extension-link";

/* ---------------- Conversion HTML → Xray ---------------- */
function parseHtmlToXray(html) {
  if (!html) return "";

  const inlineHtmlToXray = (s) => {
    if (!s) return "";
    let t = s;

    // gras / italique / liens
    t = t
      .replace(/<(strong|b)>(.*?)<\/\1>/gi, "**$2**")
      .replace(/<(em|i)>(.*?)<\/\1>/gi, "*$2*")
      .replace(/<a[^>]+href="([^"]+)"[^>]*>(.*?)<\/a>/gi, "[$2]($1)");

    // sauts de ligne / paragraphes
    t = t.replace(/<br\s*\/?>/gi, "\n");
    t = t.replace(/<\/p>/gi, "\n").replace(/<p[^>]*>/gi, "");

    // retire tout le reste
    return t.replace(/<[^>]+>/g, "").replace(/\u00A0/g, " ").trim();
  };

  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html");
  const out = [];

  const handleTable = (tableEl) => {
    const rows = Array.from(tableEl.querySelectorAll("tr"));
    rows.forEach((tr) => {
      const ths = Array.from(tr.querySelectorAll("th"));
      const tds = Array.from(tr.querySelectorAll("td"));
      if (ths.length) {
        const parts = ths.map((th) => inlineHtmlToXray(th.innerHTML));
        out.push("||" + parts.join("||") + "||");
      } else if (tds.length) {
        const parts = tds.map((td) => inlineHtmlToXray(td.innerHTML));
        out.push("|" + parts.join("|") + "|");
      }
    });
  };

  const walk = (el) => {
    Array.from(el.childNodes).forEach((n) => {
      if (n.nodeType === Node.TEXT_NODE) {
        const text = n.textContent?.trim();
        if (text) out.push(text);
      } else if (n.nodeType === Node.ELEMENT_NODE) {
        const tag = n.tagName.toLowerCase();
        if (tag === "table") {
          handleTable(n);
        } else {
          walk(n);
        }
      }
    });
  };
  walk(doc.body);

  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

/* ---------------- Composant principal ---------------- */
export default function HtmlToXray() {
  const [xrayText, setXrayText] = useState("");

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      Link.configure({ openOnClick: false }),
    ],
    content: "<p>Commence à écrire ici…</p>",
    editorProps: {
      attributes: {
        style:
          "min-height:220px;outline:none;background:#f8fafc;color:#111827;border-radius:10px;padding:12px;border:1px solid #e5e7eb;",
      },
    },
  });

  const btn = (bg) => ({
    marginRight: 6,
    padding: "6px 10px",
    borderRadius: 6,
    color: "#fff",
    background: bg,
    border: "none",
    cursor: "pointer",
  });

  if (!editor) return <p>Chargement…</p>;

  /* --- actions générales --- */
  const toXray = () => setXrayText(parseHtmlToXray(editor.getHTML()));
  const copy = async () => {
    await navigator.clipboard.writeText(xrayText);
    alert("✅ Résultat copié !");
  };

  /* --- actions table --- */
  const addTable = () => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
  const addRow = () => editor.chain().focus().addRowAfter().run();
  const addCol = () => editor.chain().focus().addColumnAfter().run();
  const delRow = () => editor.chain().focus().deleteRow().run();
  const delCol = () => editor.chain().focus().deleteColumn().run();
  const delTable = () => editor.chain().focus().deleteTable().run();

  return (
    <div>
      <h2>🧮 Éditeur complet (TipTap) → Xray</h2>

      {/* -------- Barre d’outils -------- */}
      <div style={{ marginBottom: 8 }}>
        <button style={btn("#2563eb")} onClick={() => editor.chain().focus().toggleBold().run()}>
          <b>G</b>
        </button>
        <button style={btn("#2563eb")} onClick={() => editor.chain().focus().toggleItalic().run()}>
          <i>I</i>
        </button>
        <button style={btn("#2563eb")} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
          H2
        </button>
        <button style={btn("#2563eb")} onClick={() => editor.chain().focus().toggleBulletList().run()}>
          • Liste
        </button>
        <button style={btn("#2563eb")} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
          1. Liste
        </button>
        <button
          style={btn("#16a34a")}
          onClick={() => {
            const url = prompt("Entrez l’URL :");
            if (url) editor.chain().focus().setLink({ href: url }).run();
          }}
        >
          🔗 Lien
        </button>
        <button style={btn("#0ea5e9")} onClick={addTable}>
          ➕ Table
        </button>
        <button style={btn("#22c55e")} onClick={addRow}>
          + Ligne
        </button>
        <button style={btn("#22c55e")} onClick={addCol}>
          + Col
        </button>
        <button style={btn("#f97316")} onClick={delRow}>
          – Ligne
        </button>
        <button style={btn("#f97316")} onClick={delCol}>
          – Col
        </button>
        <button style={btn("#dc2626")} onClick={delTable}>
          ❌ Table
        </button>
      </div>

      {/* -------- Zone d’édition -------- */}
      <EditorContent editor={editor} />

      {/* -------- Actions -------- */}
      <div style={{ marginTop: 12 }}>
        <button onClick={toXray} style={btn("#2563eb")}>
          Convertir en Xray
        </button>
        <button onClick={copy} style={btn("#0d9488")}>
          Copier
        </button>
      </div>

      {/* -------- Résultat -------- */}
      <textarea
        readOnly
        value={xrayText}
        placeholder="Résultat au format Xray"
        style={{
          width: "100%",
          height: 160,
          marginTop: 12,
          background: "#f8fafc",
          borderRadius: 10,
          padding: 12,
          border: "1px solid #e5e7eb",
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          color: "#111827",
        }}
      />
    </div>
  );
}
