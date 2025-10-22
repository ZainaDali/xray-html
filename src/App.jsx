import { useState } from "react";
import XrayToHtml from "./components/XrayToHtml";
import HtmlToXray from "./components/HtmlToXray";

export default function App() {
  const [view, setView] = useState("xrayToHtml");

  const tabBtn = (active) => ({
    padding: "10px 14px",
    border: "none",
    borderRadius: 8,
    marginRight: 8,
    color: "white",
    background: active ? "#2563eb" : "#9ca3af",
    cursor: "pointer",
  });

  return (
    <div style={{ fontFamily: "Inter, system-ui, sans-serif", padding: 24, maxWidth: 900, margin: "0 auto" }}>
      <h1 style={{ marginBottom: 16 }}>🧩 Xray Format Converter</h1>

      <div style={{ marginBottom: 20 }}>
        <button style={tabBtn(view === "xrayToHtml")} onClick={() => setView("xrayToHtml")}>
          Xray → HTML
        </button>
        <button style={tabBtn(view === "htmlToXray")} onClick={() => setView("htmlToXray")}>
          Éditeur (HTML) → Xray
        </button>
      </div>

      {view === "xrayToHtml" ? <XrayToHtml /> : <HtmlToXray />}
    </div>
  );
}
