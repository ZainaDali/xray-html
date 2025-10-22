import { useState } from "react";
import DOMPurify from "dompurify";

function parseXrayToHtml(text) {
  if (!text) return "";
  let html = text;

  // Gras / Italique
  html = html.replace(/\*\*(.*?)\*\*/g, "<b>$1</b>");
  html = html.replace(/\*(.*?)\*/g, "<i>$1</i>");

  const lines = html.split("\n");
  let table = "";
  let inTable = false;
  const out = [];

  lines.forEach((line) => {
    const trimmed = line.trim();

    if (trimmed.startsWith("||")) {
      // entêtes
      if (!inTable) {
        inTable = true;
        table += "<table style='border-collapse:collapse;width:100%;margin:10px 0'><thead>";
      }
      const headers = trimmed
        .split("||")
        .filter(Boolean)
        .map((h) => `<th style='border:1px solid #d1d5db;padding:6px;background:#f3f4f6;text-align:left'>${h.trim()}</th>`)
        .join("");
      table += `<tr>${headers}</tr></thead><tbody>`;
    } else if (trimmed.startsWith("|")) {
      // lignes
      const cells = trimmed
        .split("|")
        .filter(Boolean)
        .map((c) => `<td style='border:1px solid #e5e7eb;padding:6px'>${c.trim()}</td>`)
        .join("");
      table += `<tr>${cells}</tr>`;
    } else {
      // fin de table
      if (inTable) {
        table += "</tbody></table>";
        out.push(table);
        table = "";
        inTable = false;
      }
      if (trimmed) out.push(`<p>${trimmed}</p>`);
    }
  });

  if (inTable) {
    table += "</tbody></table>";
    out.push(table);
  }

  return out.join("");
}

export default function XrayToHtml() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");

  const handleConvert = () => setOutput(parseXrayToHtml(input));

  return (
    <div>
      <h2>🧾 Conversion Xray → HTML</h2>

      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Colle ici du texte Xray (ex. || Step || Data || Result || ...)"
        style={{
          width: "100%",
          height: 160,
          marginBottom: 12,
          padding: 10,
          borderRadius: 8,
          background: "#f8fafc",
          color: "#111827",
          border: "1px solid #e5e7eb",
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
        }}
      />

      <button
        onClick={handleConvert}
        style={{ padding: "10px 16px", background: "#2563eb", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer" }}
      >
        Convertir
      </button>

      <div
        style={{
          marginTop: 16,
          padding: 16,
          border: "1px solid #e5e7eb",
          borderRadius: 10,
          background: "#ffffff",
          color: "#111827",
        }}
        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(output) }}
      />
    </div>
  );
}
