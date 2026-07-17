"use client";

import { useEffect } from "react";

export default function OfflinePage() {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "system-ui", background: "#FAF8F5", padding: 24, textAlign: "center" }}>
      <div style={{ fontSize: 48, marginBottom: 12 }}>📡</div>
      <h1 style={{ fontSize: 22, fontWeight: 800, color: "#231B15", margin: "0 0 8px" }}>Kamu sedang offline</h1>
      <p style={{ fontSize: 14, color: "#8A7C70", maxWidth: 320, lineHeight: 1.6 }}>
        Koneksi internet tidak tersedia. Cek koneksimu dan coba lagi.
      </p>
      <button onClick={() => window.location.reload()} style={{ marginTop: 20, padding: "10px 24px", borderRadius: 999, border: "none", background: "#D85A30", color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Coba lagi</button>
    </div>
  );
}
