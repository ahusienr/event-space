"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { Camera, Check, X, RefreshCw, Search, QrCode, ArrowLeft } from "lucide-react";

const C = {
  coral: "#D85A30", coralDark: "#993C1D", coralDeep: "#4A1B0C",
  tint: "#FAECE7", ink: "#231B15", muted: "#8A7C70",
  paper: "#FAF8F5", line: "#EAE3DA", green: "#27500A", greenTint: "#EAF3DE",
  red: "#A32D2D", redTint: "#FCEBEB",
};

export default function ScanPage() {
  const [mode, setMode] = useState("scan"); // scan | manual | result
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [manualCode, setManualCode] = useState("");
  const [cameraReady, setCameraReady] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const scannerRef = useRef(null);

  // Stop camera on unmount
  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const startCamera = useCallback(async () => {
    setError("");
    setCameraReady(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 640 }, height: { ideal: 480 } },
      });
      scannerRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setCameraReady(true);
      }
    } catch (err) {
      setError("Tidak bisa mengakses kamera. Pastikan izin kamera diaktifkan.");
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (scannerRef.current) {
      scannerRef.current.getTracks().forEach((t) => t.stop());
      scannerRef.current = null;
    }
    setCameraReady(false);
  }, []);

  // Try BarcodeDetector API
  useEffect(() => {
    if (!cameraReady) return;

    let running = true;
    let detector = null;

    const init = async () => {
      if ("BarcodeDetector" in window) {
        try {
          detector = new BarcodeDetector({ formats: ["qr_code"] });
        } catch {}
      }
      if (!detector) {
        // Fallback: manual entry prompt
        setError("Browser kamu tidak mendukung pemindaian QR otomatis. Gunakan mode manual.");
        stopCamera();
        return;
      }

      const tick = async () => {
        if (!running || !videoRef.current || !detector) return;
        const video = videoRef.current;
        if (video.readyState < 2) { requestAnimationFrame(tick); return; }

        const canvas = canvasRef.current;
        if (!canvas) return;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(video, 0, 0);

        try {
          const codes = await detector.detect(canvas);
          if (codes.length > 0) {
            const code = codes[0].rawValue;
            running = false;
            stopCamera();
            verifyTicket(code);
            return;
          }
        } catch {}

        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    init();
    return () => { running = false; };
  }, [cameraReady]);

  // Start camera on mount
  useEffect(() => { startCamera(); }, []);

  const verifyTicket = async (code) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/verify-ticket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.trim() }),
      });
      const data = await res.json();
      setResult(data);
      setMode("result");
    } catch {
      setError("Gagal memverifikasi tiket. Coba lagi.");
    }
    setLoading(false);
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manualCode.trim()) { setError("Masukkan kode tiket."); return; }
    verifyTicket(manualCode.trim());
  };

  return (
    <div style={{ minHeight: "100vh", background: C.paper, color: C.ink }}>
      {/* Header */}
      <header style={{
        background: C.coralDeep, padding: "16px 24px", display: "flex", alignItems: "center", gap: 12,
        position: "sticky", top: 0, zIndex: 50,
      }}>
        <a href="/" style={{ display: "flex", alignItems: "center", gap: 6, color: "#F0997B", textDecoration: "none", fontSize: 13, fontWeight: 600 }}>
          <ArrowLeft size={16} /> Kembali
        </a>
        <div style={{ flex: 1, textAlign: "center" }}>
          <h1 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#FAECE7" }}>
            <QrCode size={18} style={{ verticalAlign: "middle", marginRight: 6 }} />
            Scan Check-in
          </h1>
        </div>
      </header>

      <div style={{ maxWidth: 520, margin: "0 auto", padding: 24 }}>
        {/* Mode Switcher */}
        <div style={{ display: "flex", background: "#fff", borderRadius: 12, padding: 4, marginBottom: 20, border: `1px solid ${C.line}` }}>
          <button onClick={() => { setMode("scan"); setResult(null); setError(""); startCamera(); }}
            style={{
              flex: 1, padding: "10px 0", borderRadius: 9, border: "none",
              background: mode === "scan" ? C.coral : "transparent",
              color: mode === "scan" ? "#fff" : C.muted,
              fontWeight: 700, fontSize: 13, cursor: "pointer",
            }}><Camera size={15} style={{ verticalAlign: "middle", marginRight: 5 }} /> Pindai QR</button>
          <button onClick={() => { setMode("manual"); setResult(null); setError(""); stopCamera(); }}
            style={{
              flex: 1, padding: "10px 0", borderRadius: 9, border: "none",
              background: mode === "manual" ? C.coral : "transparent",
              color: mode === "manual" ? "#fff" : C.muted,
              fontWeight: 700, fontSize: 13, cursor: "pointer",
            }}><Search size={15} style={{ verticalAlign: "middle", marginRight: 5 }} /> Masukkan kode</button>
        </div>

        {/* Loading */}
        {loading && (
          <div style={{ textAlign: "center", padding: "40px 0" }}>
            <RefreshCw size={28} color={C.coral} style={{ animation: "spin 1s linear infinite", marginBottom: 12 }} />
            <p style={{ color: C.muted, fontSize: 13 }}>Memverifikasi tiket...</p>
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
          </div>
        )}

        {/* Result */}
        {!loading && result && (
          <ResultCard result={result} onReset={() => { setResult(null); setMode("scan"); startCamera(); }} />
        )}

        {/* Scan mode */}
        {!loading && !result && mode === "scan" && (
          <div style={{
            background: "#1C1612", borderRadius: 16, overflow: "hidden",
            border: `2px solid ${error ? C.red : C.line}`, position: "relative",
          }}>
            {cameraReady ? (
              <>
                <video ref={videoRef} autoPlay playsInline muted
                  style={{ width: "100%", height: "auto", display: "block" }} />
                <canvas ref={canvasRef} style={{ display: "none" }} />
                <div style={{
                  position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
                  pointerEvents: "none",
                }}>
                  <div style={{
                    width: 200, height: 200, border: "3px solid rgba(216,90,48,0.8)",
                    borderRadius: 16, boxShadow: "0 0 0 9999px rgba(0,0,0,0.4)",
                  }} />
                </div>
              </>
            ) : (
              <div style={{ textAlign: "center", padding: "60px 20px", color: "#9E8E82" }}>
                {error ? (
                  <div>
                    <p style={{ fontSize: 13, margin: "0 0 16px" }}>{error}</p>
                    <button onClick={startCamera}
                      style={{ padding: "10px 20px", borderRadius: 10, border: "none", background: C.coral, color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>
                      Coba lagi
                    </button>
                  </div>
                ) : (
                  <><RefreshCw size={24} style={{ animation: "spin 1s linear infinite", marginBottom: 10 }} /><p style={{ fontSize: 13 }}>Mengaktifkan kamera...</p></>
                )}
                <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
              </div>
            )}
          </div>
        )}

        {/* Manual mode */}
        {!loading && !result && mode === "manual" && (
          <div style={{ background: "#fff", border: `1px solid ${C.line}`, borderRadius: 16, padding: 24 }}>
            <p style={{ margin: "0 0 6px", fontWeight: 700, fontSize: 14 }}>Masukkan kode tiket</p>
            <p style={{ margin: "0 0 14px", fontSize: 12.5, color: C.muted }}>Ketik kode 14 karakter dari e-tiket (contoh: ES-XXXXXX-XXXXXX)</p>
            <form onSubmit={handleManualSubmit}>
              <input
                value={manualCode}
                onChange={(e) => { setManualCode(e.target.value.toUpperCase()); setError(""); }}
                placeholder="ES-XXXXXX-XXXXXX"
                autoFocus
                style={{
                  width: "100%", boxSizing: "border-box", padding: "13px 15px",
                  borderRadius: 10, border: `1px solid ${error ? C.red : C.line}`,
                  fontSize: 16, fontFamily: "monospace", letterSpacing: 1,
                  outline: "none", background: "#fff", color: C.ink,
                  textAlign: "center", marginBottom: error ? 8 : 14,
                }}
              />
              {error && (
                <p style={{ margin: "0 0 12px", fontSize: 12, color: C.red, textAlign: "center" }}>{error}</p>
              )}
              <button type="submit" disabled={!manualCode.trim()}
                style={{
                  width: "100%", padding: 13, borderRadius: 10, border: "none",
                  background: manualCode.trim() ? C.coral : C.line,
                  color: manualCode.trim() ? "#fff" : C.muted,
                  fontWeight: 700, fontSize: 14, cursor: manualCode.trim() ? "pointer" : "default",
                }}>
                Verifikasi tiket
              </button>
            </form>
          </div>
        )}

        {/* Guide */}
        {!loading && !result && (
          <div style={{ marginTop: 24, background: "#fff", border: `1px solid ${C.line}`, borderRadius: 14, padding: 18 }}>
            <h3 style={{ margin: "0 0 10px", fontSize: 14, fontWeight: 700 }}>Cara check-in</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                "Arahkan kamera ke QR code di e-tiket peserta",
                "QR akan otomatis terdeteksi dan diverifikasi",
                "Jika kamera tidak tersedia, gunakan mode masukkan kode",
                "Setiap kode tiket hanya bisa di-check-in satu kali",
              ].map((text, i) => (
                <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                  <span style={{
                    width: 22, height: 22, borderRadius: 999, background: C.tint, color: C.coralDark,
                    fontSize: 11, fontWeight: 800, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                  }}>{i + 1}</span>
                  <span style={{ fontSize: 13, color: C.muted }}>{text}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ResultCard({ result, onReset }) {
  const isOk = result.ok;
  return (
    <div style={{
      background: "#fff", border: `1px solid ${C.line}`, borderRadius: 16, padding: 28, textAlign: "center",
      borderTop: `4px solid ${isOk ? C.green : C.red}`,
    }}>
      <div style={{
        width: 64, height: 64, borderRadius: 999,
        background: isOk ? C.greenTint : C.redTint,
        display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 14,
      }}>
        {isOk ? <Check size={30} color={C.green} /> : <X size={30} color={C.red} />}
      </div>
      <h2 style={{ margin: "0 0 4px", fontSize: 20, fontWeight: 800, color: isOk ? C.green : C.red }}>
        {isOk ? "Check-in Berhasil!" : "Check-in Gagal"}
      </h2>
      <p style={{ margin: "0 0 20px", fontSize: 14, color: C.muted }}>
        {isOk
          ? `${result.tiket?.pemilik || "Peserta"} — ${result.tiket?.event || ""} (${result.tiket?.jenis || ""})`
          : result.error || "Tiket tidak valid"}
      </p>

      {isOk && result.tiket && (
        <div style={{
          background: C.paper, borderRadius: 12, padding: 16, marginBottom: 20, textAlign: "left",
          border: `1px solid ${C.line}`,
        }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <Mini l="Pemilik" v={result.tiket.pemilik} />
            <Mini l="Event" v={result.tiket.event} />
            <Mini l="Tanggal" v={result.tiket.tanggal} />
            <Mini l="Jenis" v={result.tiket.jenis} />
            <Mini l="Lokasi" v={result.tiket.lokasi} />
            <Mini l="Kode" v={result.tiket.kode} />
          </div>
        </div>
      )}

      <button onClick={onReset}
        style={{ padding: "11px 28px", borderRadius: 10, border: "none", background: C.coral, color: "#fff", fontWeight: 700, fontSize: 13.5, cursor: "pointer" }}>
        Scan lagi
      </button>
    </div>
  );
}

function Mini({ l, v }) {
  return (
    <div>
      <p style={{ margin: 0, fontSize: 10.5, color: C.muted }}>{l}</p>
      <p style={{ margin: 0, fontSize: 13, fontWeight: 700 }}>{v}</p>
    </div>
  );
}
