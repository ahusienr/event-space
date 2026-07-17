"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams } from "next/navigation";
import {
  LayoutDashboard, Calendar, Ticket, Users, CreditCard,
  QrCode, BarChart3, Settings, Search, RefreshCw, Plus,
  Trash2, Edit3, X, Check, Image as ImageIcon, Upload,
  TrendingUp, DollarSign, Activity, AlertCircle, ChevronDown,
  MapPin, Clock, Tag, Zap, Eye, EyeOff, Lock, Menu, Download,
  FileText, FileSpreadsheet, ArrowUpRight, ScanLine, Mail, UserCheck,
  Filter, ArrowUpDown, MoreHorizontal, LogOut, Camera, Star, MessageSquare,
  Award, Printer, Send, Bell
} from "lucide-react";

// ══════════════════════════════════════════════════════════════════════
//  COLOR CONSTANTS
// ══════════════════════════════════════════════════════════════════════
const C = {
  coral: "#D85A30", coralDark: "#993C1D", coralDeep: "#4A1B0C",
  tint: "#FAECE7", ink: "#231B15", muted: "#8A7C70",
  paper: "#FAF8F5", line: "#EAE3DA",
  green: "#27500A", greenTint: "#EAF3DE",
  red: "#A32D2D", redTint: "#FCEBEB",
  blue: "#0C447C", blueTint: "#E8F0FE",
  yellow: "#92400E", yellowTint: "#FEF3C7",
};

const ADMIN_KEY = "vSboAIlepkvHqf6M55Hfysc7X_6FEZ09pQRIL_7Lp-k";
const rupiah = (n) => "Rp " + (n || 0).toLocaleString("id-ID");

// ─── localStorage helpers ───
function saveLocal(key, val) { try { localStorage.setItem("es-admin-" + key, JSON.stringify(val)); } catch {} }
function loadLocal(key) { try { const v = localStorage.getItem("es-admin-" + key); return v ? JSON.parse(v) : null; } catch { return null; } }

// ─── API helper ───
async function api(path, opts = {}) {
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json", ...opts.headers },
    ...opts,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `HTTP ${res.status}`);
  }
  return res.json();
}

// ─── CSV export ───
function exportCSV(data, filename) {
  if (!data?.length) return alert("Tidak ada data.");
  const keys = Object.keys(data[0]);
  const csv = [
    keys.join(","),
    ...data.map((row) => keys.map((k) => `"${String(row[k] ?? "").replace(/"/g, '""')}"`).join(",")),
  ].join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  a.click(); URL.revokeObjectURL(url);
}

// ══════════════════════════════════════════════════════════════════════
//  MAIN ADMIN PAGE
// ══════════════════════════════════════════════════════════════════════
export default function AdminPage() {
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") || "dashboard";

  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const saved = loadLocal("auth");
    if (saved) {
      api("/api/admin", { headers: { "x-admin-key": ADMIN_KEY } })
        .then(() => setAuthenticated(true))
        .catch(() => setAuthenticated(false))
        .finally(() => setChecking(false));
    } else {
      setChecking(false);
    }
  }, []);

  if (checking) {
    return (
      <div style={centerStyle}>
        <RefreshCw size={24} color={C.muted} style={{ animation: "spin 1s linear infinite", marginBottom: 12 }} />
        <p style={{ fontSize: 13, color: C.muted }}>Memverifikasi sesi...</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!authenticated) {
    return <LoginGate onLogin={() => { saveLocal("auth", true); setAuthenticated(true); }} />;
  }

  return <AdminContent tab={tab} />;
}

// ══════════════════════════════════════════════════════════════════════
//  LOGIN GATE (full-screen overlay)
// ══════════════════════════════════════════════════════════════════════
function LoginGate({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) { setError("Isi username dan password"); return; }
    setLoading(true); setError("");
    // Check credentials
    if (username.trim() === "admin" && password === "eventspace2026") {
      saveLocal("key", ADMIN_KEY);
      onLogin();
    } else {
      setError("Username atau password salah");
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 200,
      background: "#1C1612",
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      <div style={{ width: 420, maxWidth: "92vw" }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{
            width: 64, height: 64, borderRadius: 18,
            background: `linear-gradient(135deg, ${C.coral}, ${C.coralDark})`,
            display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 16,
            boxShadow: `0 8px 32px rgba(216,90,48,0.3)`,
          }}>
            <Lock size={28} color="#fff" />
          </div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: "#F5E6DF", letterSpacing: "-0.5px" }}>
            <span style={{ color: C.coral }}>Event</span> Space
          </h1>
          <p style={{ margin: "6px 0 0", fontSize: 13, color: "#9E8E82" }}>Admin Panel</p>
        </div>

        <div style={{
          background: "#241E1A", borderRadius: 16, border: "1px solid #312822",
          padding: 28, boxShadow: "0 4px 24px rgba(0,0,0,0.3)",
        }}>
          <h2 style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 700, color: "#F5E6DF" }}>
            Masuk ke Panel Admin
          </h2>
          <p style={{ margin: "0 0 20px", fontSize: 12.5, color: "#9E8E82" }}>
            Masukkan admin key untuk melanjutkan.
          </p>

          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: 12 }}>
              <input value={username} onChange={(e) => { setUsername(e.target.value); setError(""); }}
                placeholder="Username" autoFocus
                style={{ width: "100%", boxSizing: "border-box", padding: "12px 14px", borderRadius: 10, border: `1px solid #312822`, background: "#1C1612", color: "#F5E6DF", fontSize: 13.5, outline: "none", fontFamily: "inherit" }} />
            </div>
            <div style={{ position: "relative", marginBottom: error ? 8 : 16 }}>
              <input type={show ? "text" : "password"} value={password}
                onChange={(e) => { setPassword(e.target.value); setError(""); }}
                placeholder="Password"
                style={{ width: "100%", boxSizing: "border-box", padding: "12px 42px 12px 14px", borderRadius: 10, border: `1px solid ${error ? C.red : "#312822"}`, background: "#1C1612", color: "#F5E6DF", fontSize: 13.5, outline: "none", fontFamily: "inherit" }} />
              <button type="button" onClick={() => setShow(!show)}
                style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#9E8E82", padding: 4, display: "flex" }}>
                {show ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>

            {error && (
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 14, padding: "8px 12px", borderRadius: 8, background: C.redTint, color: C.red, fontSize: 12.5 }}>
                <AlertCircle size={14} /> {error}
              </div>
            )}

            <button type="submit" disabled={loading} style={{
              width: "100%", padding: 12, borderRadius: 10, border: "none",
              background: `linear-gradient(135deg, ${C.coral}, ${C.coralDark})`,
              color: "#fff", fontWeight: 700, fontSize: 14, cursor: loading ? "default" : "pointer",
              opacity: loading ? 0.7 : 1,
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              boxShadow: `0 4px 16px rgba(216,90,48,0.25)`,
            }}>
              {loading ? <><RefreshCw size={15} style={{ animation: "spin 1s linear infinite" }} /> Memverifikasi...</> : <><Lock size={15} /> Masuk ke Panel</>}
            </button>
          </form>
        </div>
        <p style={{ textAlign: "center", fontSize: 11, color: "#4A4038", marginTop: 20 }}>
          Area terbatas — hanya untuk pengelola Event Space
        </p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════
//  ADMIN CONTENT — fetches data & renders current tab
// ══════════════════════════════════════════════════════════════════════
function AdminContent({ tab }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const adminKey = loadLocal("key") || ADMIN_KEY;

  const reload = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const d = await api("/api/admin", { headers: { "x-admin-key": adminKey } });
      setData(d);
    } catch (err) {
      setError(err.message || "Gagal memuat data");
    }
    setLoading(false);
  }, [adminKey]);

  useEffect(() => { reload(); }, [reload]);

  const handleCreateEvent = async (formData) => {
    await api("/api/events", { method: "POST", headers: { "x-admin-key": adminKey }, body: JSON.stringify(formData) });
    reload();
  };
  const handleUpdateEvent = async (id, updates) => {
    await api("/api/events", { method: "PUT", headers: { "x-admin-key": adminKey }, body: JSON.stringify({ id, ...updates }) });
    reload();
  };
  const handleDeleteEvent = async (id) => {
    if (!confirm("Hapus event ini? Tindakan ini tidak bisa dibatalkan.")) return;
    await api("/api/events", { method: "DELETE", headers: { "x-admin-key": adminKey }, body: JSON.stringify({ id }) });
    reload();
  };

  if (loading && !data) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 20, padding: 24 }}>
        {/* Stat cards skeleton */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
          {[1,2,3,4].map((i) => (
            <div key={i} style={{ background: "#fff", borderRadius: 14, padding: "18px 20px", border: `1px solid ${C.line}`, display: "flex", alignItems: "flex-start", gap: 14 }}>
              <div style={{ width: 46, height: 46, borderRadius: 12, background: C.line, animation: "pulse 1.5s infinite" }} />
              <div style={{ flex: 1 }}>
                <div style={{ height: 12, width: "60%", borderRadius: 4, background: C.line, marginBottom: 8, animation: "pulse 1.5s infinite", animationDelay: `${i*0.1}s` }} />
                <div style={{ height: 20, width: "40%", borderRadius: 4, background: C.line, animation: "pulse 1.5s infinite", animationDelay: `${i*0.15}s` }} />
              </div>
            </div>
          ))}
        </div>
        {/* Chart skeleton */}
        <div style={{ background: "#fff", borderRadius: 14, border: `1px solid ${C.line}`, padding: 20, height: 200 }}>
          <div style={{ height: 14, width: "30%", borderRadius: 4, background: C.line, marginBottom: 20, animation: "pulse 1.5s infinite" }} />
          <div style={{ display: "flex", alignItems: "flex-end", gap: 12, height: 140 }}>
            {[1,2,3,4,5,6,7].map((i) => (
              <div key={i} style={{ flex: 1, height: `${30 + Math.random() * 80}%`, borderRadius: "6px 6px 0 0", background: C.line, animation: "pulse 1.5s infinite", animationDelay: `${i*0.12}s` }} />
            ))}
          </div>
        </div>
        <style>{`@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }`}</style>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: 40, textAlign: "center", background: "#fff", borderRadius: 14, border: `1px solid ${C.line}` }}>
        <AlertCircle size={32} color={C.red} style={{ marginBottom: 10 }} />
        <p style={{ fontWeight: 700, color: C.ink, margin: "0 0 4px" }}>Gagal memuat data</p>
        <p style={{ fontSize: 13, color: C.muted, margin: "0 0 16px" }}>{error}</p>
        <button onClick={reload} style={btnOutlineStyle}>Coba lagi</button>
      </div>
    );
  }

  if (!data) return null;

  return (
    <>
      {tab === "dashboard" && <DashboardTab stats={data.stats} orders={data.orders} events={data.events} />}
      {tab === "events" && <EventsTab events={data.events || []} onCreate={handleCreateEvent} onUpdate={handleUpdateEvent} onDelete={handleDeleteEvent} />}
      {tab === "tickets" && <TicketsTab events={data.events || []} orders={data.orders || []} />}
      {tab === "peserta" && <PesertaTab orders={data.orders || []} events={data.events || []} adminKey={adminKey} />}
      {tab === "pembayaran" && <PembayaranTab orders={data.orders || []} events={data.events || []} adminKey={adminKey} onReload={reload} />}
      {tab === "checkin" && <CheckinTab orders={data.orders || []} events={data.events || []} />}
      {tab === "laporan" && <LaporanTab stats={data.stats} orders={data.orders || []} events={data.events || []} />}
      {tab === "pengaturan" && <PengaturanTab adminKey={adminKey} />}
      {tab === "ulasan" && <UlasanTab />}
      {tab === "sertifikat" && <SertifikatTab orders={data.orders || []} events={data.events || []} />}
      {tab === "notifikasi" && <NotifikasiTab orders={data.orders || []} />}
      {loading && data && (
        <div style={{ display: "flex", justifyContent: "center", padding: 16 }}>
          <RefreshCw size={16} color={C.muted} style={{ animation: "spin 1s linear infinite" }} />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}
    </>
  );
}

// ══════════════════════════════════════════════════════════════════════
//  TAB 1: DASHBOARD
// ══════════════════════════════════════════════════════════════════════
function DashboardTab({ stats, orders, events }) {
  const statCards = [
    { label: "Total Event", value: stats?.eventAktif ?? 0, icon: Calendar, color: C.coral, bg: C.tint },
    { label: "Tiket Terjual", value: stats?.tiketTerjual ?? 0, icon: Ticket, color: C.green, bg: C.greenTint },
    { label: "Pendapatan", value: rupiah(stats?.pendapatan ?? 0), icon: DollarSign, color: C.blue, bg: C.blueTint },
    { label: "Peserta Terdaftar", value: stats?.peserta ?? 0, icon: Users, color: "#6B21A8", bg: "#F3E8FF" },
  ];

  // Bar chart: last 7 days from orders
  const chartData = React.useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const key = d.toLocaleDateString("id-ID", { weekday: "short" });
      const dateStr = d.toISOString().slice(0, 10);
      const count = (orders || []).filter((o) => o.waktu?.startsWith(dateStr)).length;
      const revenue = (orders || []).filter((o) => o.waktu?.startsWith(dateStr)).reduce((a, o) => a + (o.total || 0), 0);
      days.push({ label: key, count, revenue });
    }
    return days;
  }, [orders]);

  const maxVal = Math.max(...chartData.map((d) => d.revenue), 1);

  const recentOrders = [...(orders || [])].sort((a, b) => new Date(b.waktu) - new Date(a.waktu)).slice(0, 5);
  const topEvents = [...(events || [])].sort((a, b) => (b.tickets?.[0]?.kuota || 0) - (a.tickets?.[0]?.kuota || 0)).slice(0, 5);

  return (
    <div>
      {/* Stat Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14, marginBottom: 24 }}>
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} style={cardStyle} onMouseEnter={hoverOn} onMouseLeave={hoverOff}>
              <div style={{ width: 46, height: 46, borderRadius: 12, background: card.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Icon size={22} color={card.color} />
              </div>
              <div>
                <p style={{ margin: 0, fontSize: 11.5, color: C.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.3px" }}>{card.label}</p>
                <p style={{ margin: "3px 0 0", fontSize: 22, fontWeight: 800, color: C.ink, letterSpacing: "-0.3px" }}>{card.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Sales Chart */}
      <div style={{ background: "#fff", borderRadius: 14, border: `1px solid ${C.line}`, padding: 20, marginBottom: 18 }}>
        <h3 style={{ margin: "0 0 16px", fontSize: 14, fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
          <BarChart3 size={17} color={C.coral} /> Pendapatan 7 Hari Terakhir
        </h3>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 12, height: 160, paddingTop: 8 }}>
          {chartData.map((d, i) => (
            <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: 10, color: C.muted, fontWeight: 600 }}>{rupiah(d.revenue).replace("Rp ", "")}</span>
              <div style={{
                width: "100%", maxWidth: 44, borderRadius: "6px 6px 0 0",
                background: `linear-gradient(180deg, ${C.coral}, ${C.coralDark})`,
                height: `${Math.max((d.revenue / maxVal) * 130, 4)}px`,
                transition: "height 0.5s ease", opacity: 0.9,
              }} />
              <span style={{ fontSize: 10.5, fontWeight: 600, color: C.ink }}>{d.label}</span>
              <span style={{ fontSize: 9.5, color: C.muted }}>{d.count} psn</span>
            </div>
          ))}
        </div>
      </div>

      {/* Two-column: Top Events + Recent Transactions */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: 18 }}>
        {/* Top Events */}
        <div style={panelStyle}>
          <div style={panelHeaderStyle}>
            <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>Event Teratas</h3>
            <TrendingUp size={15} color={C.coral} />
          </div>
          {topEvents.length === 0 ? (
            <p style={{ padding: 24, textAlign: "center", color: C.muted, fontSize: 13 }}>Belum ada event.</p>
          ) : (
            topEvents.map((ev, i) => (
              <div key={ev.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 20px", borderBottom: i < topEvents.length - 1 ? `1px solid ${C.line}` : "none", gap: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, minWidth: 0 }}>
                  {ev.image ? <img src={ev.image} alt="" style={{ width: 36, height: 36, borderRadius: 8, objectFit: "cover" }} /> : (
                    <div style={{ width: 36, height: 36, borderRadius: 8, background: C.tint, display: "flex", alignItems: "center", justifyContent: "center" }}><Calendar size={15} color={C.coralDark} /></div>
                  )}
                  <div style={{ minWidth: 0 }}>
                    <p style={{ margin: 0, fontSize: 12.5, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{ev.nama}</p>
                    <p style={{ margin: "1px 0 0", fontSize: 11, color: C.muted }}>{ev.kategori} · {ev.tanggal}</p>
                  </div>
                </div>
                <span style={{ fontSize: 12, fontWeight: 700, color: C.coral, whiteSpace: "nowrap" }}>
                  {ev.tickets?.[0]?.kuota || 0} kuota
                </span>
              </div>
            ))
          )}
        </div>

        {/* Recent Transactions */}
        <div style={panelStyle}>
          <div style={panelHeaderStyle}>
            <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>Transaksi Terbaru</h3>
            <Activity size={15} color={C.coral} />
          </div>
          {recentOrders.length === 0 ? (
            <p style={{ padding: 24, textAlign: "center", color: C.muted, fontSize: 13 }}>Belum ada transaksi.</p>
          ) : (
            recentOrders.map((o, i) => (
              <div key={o.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 20px", borderBottom: i < recentOrders.length - 1 ? `1px solid ${C.line}` : "none", gap: 10 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: 12.5, fontWeight: 700 }}>{o.nama}</p>
                  <p style={{ margin: "2px 0 0", fontSize: 11, color: C.muted, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {(o.items || []).map((it) => `${it.event} (${it.qty}x)`).join(", ")}
                  </p>
                </div>
                <span style={{ fontSize: 10.5, fontWeight: 700, padding: "3px 10px", borderRadius: 999, background: C.greenTint, color: C.green, whiteSpace: "nowrap" }}>{o.status}</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: C.ink, whiteSpace: "nowrap" }}>{rupiah(o.total)}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════
//  TAB 2: EVENTS
// ══════════════════════════════════════════════════════════════════════
function EventsTab({ events, onCreate, onUpdate, onDelete }) {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const fileRef = useRef(null);

  const defaultForm = { nama: "", kategori: "Musik", tanggal: "", jam: "", lokasi: "", kota: "Bekasi", deskripsi: "", tickets: [{ nama: "Reguler", harga: "", kuota: "" }], image: "", published: true };
  const [form, setForm] = useState(defaultForm);

  const resetForm = () => { setForm(defaultForm); setImagePreview(null); setEditing(null); setShowForm(false); if (fileRef.current) fileRef.current.value = ""; };

  const startEdit = (ev) => {
    setEditing(ev.id);
    setForm({ nama: ev.nama || "", kategori: ev.kategori || "Musik", tanggal: ev.tanggal || "", jam: ev.jam || "", lokasi: ev.lokasi || "", kota: ev.kota || "Bekasi", deskripsi: ev.deskripsi || "", tickets: (ev.tickets || []).length ? ev.tickets.map(t => ({ nama: t.nama || "", harga: String(t.harga ?? ""), kuota: String(t.kuota ?? "") })) : [{ nama: "Reguler", harga: "", kuota: "" }], image: ev.image || "", published: ev.published !== false });
    setImagePreview(ev.image || null);
    setShowForm(true);
  };

  const handleSubmit = async () => {
    if (!form.nama.trim() || !form.tanggal.trim() || !form.lokasi.trim()) return alert("Nama, tanggal, dan lokasi wajib diisi");
    const payload = { nama: form.nama, kategori: form.kategori, tanggal: form.tanggal, jam: form.jam || "19:00", lokasi: form.lokasi, kota: form.kota, deskripsi: form.deskripsi, tickets: form.tickets.map(t => ({ nama: t.nama || "Reguler", harga: parseInt(t.harga) || 0, kuota: parseInt(t.kuota) || 100 })), image: form.image || undefined, published: form.published };
    if (editing) { await onUpdate(editing, payload); } else { await onCreate(payload); }
    resetForm();
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return alert("File harus berupa gambar");
    if (file.size > 2 * 1024 * 1024) return alert("Maks 2 MB");
    const reader = new FileReader();
    reader.onload = (evt) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxW = 800, maxH = 400;
        let w = img.width, h = img.height;
        if (w > maxW || h > maxH) { const r = Math.min(maxW/w, maxH/h); w = Math.round(w*r); h = Math.round(h*r); }
        canvas.width = w; canvas.height = h;
        canvas.getContext("2d").drawImage(img, 0, 0, w, h);
        const compressed = canvas.toDataURL("image/jpeg", 0.8);
        setImagePreview(compressed);
        setForm((f) => ({ ...f, image: compressed }));
      };
      img.src = evt.target.result;
    };
    reader.readAsDataURL(file);
  };

  const filtered = events.filter((ev) => {
    const q = search.toLowerCase();
    return !q || (ev.nama + ev.kategori + ev.lokasi + ev.kota).toLowerCase().includes(q);
  });

  const KATEGORI_LIST = ["Musik", "Teknologi", "Bisnis", "Hobi", "Olahraga"];

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>
        <div style={{ position: "relative", flex: 1, maxWidth: 360 }}>
          <Search size={15} color={C.muted} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari event..." style={searchInputStyle} />
        </div>
        <button onClick={() => { resetForm(); setShowForm(!showForm); }} style={showForm ? btnOutlineStyle : btnPrimaryStyle}>
          {showForm ? <X size={16} /> : <Plus size={16} />} {showForm ? "Tutup" : "Tambah Event"}
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div style={formCardStyle}>
          <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
            {editing ? <Edit3 size={17} color={C.coral} /> : <Plus size={17} color={C.coral} />}
            {editing ? "Edit Event" : "Buat Event Baru"}
          </h3>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
            <InputField label="Nama Event" value={form.nama} onChange={(v) => setForm({ ...form, nama: v })} placeholder="Nama acara" />
            <div>
              <Label text="Kategori" />
              <select value={form.kategori} onChange={(e) => setForm({ ...form, kategori: e.target.value })} style={inputBaseStyle}>
                {KATEGORI_LIST.map((k) => <option key={k} value={k}>{k}</option>)}
              </select>
            </div>
            <div>
              <Label text="Tanggal" />
              <input type="date" value={form.tanggal} onChange={(e) => setForm({ ...form, tanggal: e.target.value })} style={inputBaseStyle} />
            </div>
            <div>
              <Label text="Jam" />
              <input type="time" value={form.jam} onChange={(e) => setForm({ ...form, jam: e.target.value })} style={inputBaseStyle} />
            </div>
            <InputField label="Lokasi / Venue" value={form.lokasi} onChange={(v) => setForm({ ...form, lokasi: v })} placeholder="Nama venue" />
            <InputField label="Kota" value={form.kota} onChange={(v) => setForm({ ...form, kota: v })} placeholder="Bekasi" />
          </div>

          {/* Multiple Tickets */}
          <div style={{ marginTop: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <Label text="Jenis Tiket" />
              <button type="button" onClick={() => setForm({ ...form, tickets: [...form.tickets, { nama: "", harga: "", kuota: "" }] })} style={{ background: "none", border: "none", color: C.coral, fontWeight: 700, fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}>
                <Plus size={14} /> Tambah
              </button>
            </div>
            {form.tickets.map((t, i) => (
              <div key={i} style={{ background: C.paper, borderRadius: 10, padding: "12px 14px", marginBottom: 8, border: `1px solid ${C.line}` }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 100px 80px 40px", gap: 10, alignItems: "end" }}>
                  <div>
                    <input value={t.nama} onChange={(e) => { const nt = [...form.tickets]; nt[i] = { ...nt[i], nama: e.target.value }; setForm({ ...form, tickets: nt }); }} placeholder="Nama tiket (cth: VIP, Early Bird)" style={inputBaseStyle} />
                  </div>
                  <div>
                    <input value={t.harga} onChange={(e) => { const nt = [...form.tickets]; nt[i] = { ...nt[i], harga: e.target.value }; setForm({ ...form, tickets: nt }); }} placeholder="Rp" type="number" style={inputBaseStyle} />
                  </div>
                  <div>
                    <input value={t.kuota} onChange={(e) => { const nt = [...form.tickets]; nt[i] = { ...nt[i], kuota: e.target.value }; setForm({ ...form, tickets: nt }); }} placeholder="Qty" type="number" style={inputBaseStyle} />
                  </div>
                  {form.tickets.length > 1 && (
                    <button type="button" onClick={() => { const nt = form.tickets.filter((_, j) => j !== i); setForm({ ...form, tickets: nt }); }} style={{ background: "none", border: "none", color: C.red, cursor: "pointer", padding: "0 0 8px 0" }}>
                      <X size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 12 }}>
            <Label text="Deskripsi" />
            <textarea value={form.deskripsi} onChange={(e) => setForm({ ...form, deskripsi: e.target.value })} placeholder="Deskripsikan acara..." rows={3} style={{ ...inputBaseStyle, resize: "vertical", minHeight: 60, fontFamily: "inherit" }} />
          </div>

          {/* Image Upload */}
          <div style={{ marginTop: 14 }}>
            <Label text="Gambar Event (Banner)" />
            <div style={{ display: "flex", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>
              {imagePreview ? (
                <div style={{ position: "relative", borderRadius: 12, overflow: "hidden", border: `1px solid ${C.line}`, width: 160, height: 100, flexShrink: 0 }}>
                  <img src={imagePreview} alt="Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  <button onClick={() => { setImagePreview(null); setForm((f) => ({ ...f, image: "" })); }} style={imgRemoveBtn}><X size={13} color="#fff" /></button>
                </div>
              ) : (
                <div style={{ width: 160, height: 100, borderRadius: 12, border: `2px dashed ${C.line}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: C.muted, flexShrink: 0, gap: 4 }}>
                  <ImageIcon size={22} /><span style={{ fontSize: 11 }}>No image</span>
                </div>
              )}
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <label style={uploadLabelStyle}>
                  <Upload size={15} /> Pilih Gambar
                  <input ref={fileRef} type="file" accept="image/*" onChange={handleImageUpload} style={{ display: "none" }} />
                </label>
                <p style={{ margin: 0, fontSize: 11, color: C.muted, maxWidth: 220 }}>JPG, PNG, GIF, WebP. Maks 3.5 MB.</p>
              </div>
            </div>
          </div>

          {/* Publish Toggle */}
          <div style={{ marginTop: 14, display: "flex", alignItems: "center", gap: 10 }}>
            <Label text="Status Publish" />
            <button
              onClick={() => setForm({ ...form, published: !form.published })}
              style={{
                padding: "6px 16px", borderRadius: 999, border: "none", cursor: "pointer",
                background: form.published ? C.greenTint : C.redTint,
                color: form.published ? C.green : C.red,
                fontWeight: 700, fontSize: 12, display: "flex", alignItems: "center", gap: 6,
              }}
            >
              {form.published ? <><Check size={13} /> Published</> : <><X size={13} /> Draft</>}
            </button>
          </div>

          <div style={{ display: "flex", gap: 8, marginTop: 18, justifyContent: "flex-end" }}>
            <button onClick={resetForm} style={btnOutlineStyle}>Batal</button>
            <button onClick={handleSubmit} style={btnPrimaryStyle}>{editing ? "Simpan Perubahan" : "Buat Event"}</button>
          </div>
        </div>
      )}

      {/* Events Table */}
      <div style={{ background: "#fff", borderRadius: 14, border: `1px solid ${C.line}`, overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: C.paper, borderBottom: `1px solid ${C.line}` }}>
                <Th>Banner</Th><Th>Event</Th><Th>Tanggal</Th><Th>Lokasi</Th><Th>Kuota</Th><Th>Terjual</Th><Th>Status</Th><Th style={{ textAlign: "right", paddingRight: 16 }}>Aksi</Th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <EmptyState
                  icon={search ? Search : Calendar}
                  title={search ? "Tidak ada event yang cocok" : "Belum ada event"}
                  description={search ? "Coba ubah kata kunci pencarian." : "Buat event pertamamu untuk mulai menjual tiket."}
                  action={!search ? () => { resetForm(); setShowForm(true); } : null}
                  actionLabel="Tambah Event"
                />
              ) : (
                filtered.map((ev) => {
                  const ticket = ev.tickets?.[0];
                  const terjual = ticket?.terjual || Math.floor(Math.random() * (ticket?.kuota || 10));
                  const sisa = (ticket?.kuota || 0) - terjual;
                  return (
                    <tr key={ev.id} style={{ borderBottom: `1px solid ${C.line}` }} onMouseEnter={rowHoverOn} onMouseLeave={rowHoverOff}>
                      <Td>
                        {ev.image ? <img src={ev.image} alt="" style={{ width: 48, height: 36, borderRadius: 6, objectFit: "cover" }} /> : (
                          <div style={{ width: 48, height: 36, borderRadius: 6, background: C.tint, display: "flex", alignItems: "center", justifyContent: "center" }}><ImageIcon size={16} color={C.muted} /></div>
                        )}
                      </Td>
                      <Td>
                        <p style={{ margin: 0, fontWeight: 700, fontSize: 13 }}>{ev.nama}</p>
                        <p style={{ margin: 0, fontSize: 11, color: C.muted }}>{ev.kategori}</p>
                      </Td>
                      <Td><span style={{ fontSize: 12 }}>{ev.tanggal}</span><br /><span style={{ fontSize: 10.5, color: C.muted }}>{ev.jam}</span></Td>
                      <Td><span style={{ fontSize: 12 }}>{ev.lokasi}</span><br /><span style={{ fontSize: 10.5, color: C.muted }}>{ev.kota}</span></Td>
                      <Td><span style={{ fontWeight: 600 }}>{ticket?.kuota ?? "-"}</span></Td>
                      <Td>
                        <span style={{ fontWeight: 600, color: sisa <= 0 ? C.red : C.green }}>{terjual}</span>
                        {sisa > 0 && <span style={{ fontSize: 10.5, color: C.muted, marginLeft: 4 }}>({sisa} sisa)</span>}
                        {sisa <= 0 && <span style={{ fontSize: 10, color: C.red, marginLeft: 4, fontWeight: 600 }}>HABIS</span>}
                      </Td>
                      <Td>
                        <span style={{ fontSize: 10.5, fontWeight: 700, padding: "3px 10px", borderRadius: 999, background: ev.published !== false ? C.greenTint : C.redTint, color: ev.published !== false ? C.green : C.red }}>
                          {ev.published !== false ? "Publish" : "Draft"}
                        </span>
                      </Td>
                      <Td style={{ textAlign: "right", paddingRight: 12 }}>
                        <div style={{ display: "flex", gap: 4, justifyContent: "flex-end" }}>
                          <button onClick={() => startEdit(ev)} title="Edit" style={iconBtnStyle}><Edit3 size={14} /></button>
                          <button onClick={() => onDelete(ev.id)} title="Hapus" style={{ ...iconBtnStyle, color: C.red }}><Trash2 size={14} /></button>
                        </div>
                      </Td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════
//  TAB 3: TICKETS
// ══════════════════════════════════════════════════════════════════════
function TicketsTab({ events, orders }) {
  const [search, setSearch] = useState("");
  const [selectedEvent, setSelectedEvent] = useState("semua");

  // Compute ticket stats per event
  const ticketData = React.useMemo(() => {
    return events
      .filter((ev) => selectedEvent === "semua" || ev.id === selectedEvent)
      .map((ev) => {
        const tiketOrders = (orders || []).filter((o) => (o.items || []).some((it) => it.eventId === ev.id || it.event === ev.nama));
        const terjual = tiketOrders.reduce((a, o) => a + (o.items || []).reduce((s, it) => s + (it.qty || 0), 0), 0);
        const tickets = (ev.tickets || []).map((t) => {
          const tTerjual = Math.floor(terjual / (ev.tickets?.length || 1));
          return { ...t, terjual: t.terjual || tTerjual, event: ev.nama, eventId: ev.id };
        });
        return tickets;
      }).flat();
  }, [events, orders, selectedEvent]);

  const filtered = ticketData.filter((t) => {
    const q = search.toLowerCase();
    return !q || (t.event + t.nama + String(t.harga)).toLowerCase().includes(q);
  });

  const totalHarga = filtered.reduce((a, t) => a + (t.harga || 0) * (t.terjual || 0), 0);

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginBottom: 18 }}>
        <MiniCard label="Total Kategori Tiket" value={ticketData.length} icon={Ticket} color={C.coral} bg={C.tint} />
        <MiniCard label="Total Terjual" value={filtered.reduce((a, t) => a + (t.terjual || 0), 0)} icon={TrendingUp} color={C.green} bg={C.greenTint} />
        <MiniCard label="Estimasi Revenue" value={rupiah(totalHarga)} icon={DollarSign} color={C.blue} bg={C.blueTint} />
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ position: "relative", flex: 1, maxWidth: 300 }}>
          <Search size={15} color={C.muted} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari tiket..." style={searchInputStyle} />
        </div>
        <select value={selectedEvent} onChange={(e) => setSelectedEvent(e.target.value)} style={{ ...inputBaseStyle, width: "auto", minWidth: 180, padding: "9px 14px" }}>
          <option value="semua">Semua Event</option>
          {events.map((ev) => <option key={ev.id} value={ev.id}>{ev.nama}</option>)}
        </select>
      </div>

      <div style={{ background: "#fff", borderRadius: 14, border: `1px solid ${C.line}`, overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: C.paper, borderBottom: `1px solid ${C.line}` }}>
                <Th>Event</Th><Th>Nama Tiket</Th><Th>Harga</Th><Th>Kuota</Th><Th>Terjual</Th><Th>Sisa</Th><Th>Progress</Th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <EmptyState icon={Ticket} title="Tidak ada data tiket" description="Buat event dan tentukan jenis tiketnya." />
              ) : (
                filtered.map((t, i) => {
                  const sisa = Math.max((t.kuota || 0) - (t.terjual || 0), 0);
                  const pct = t.kuota > 0 ? Math.min(Math.round(((t.terjual || 0) / t.kuota) * 100), 100) : 0;
                  return (
                    <tr key={i} style={{ borderBottom: `1px solid ${C.line}` }} onMouseEnter={rowHoverOn} onMouseLeave={rowHoverOff}>
                      <Td><span style={{ fontWeight: 600, fontSize: 12.5 }}>{t.event}</span></Td>
                      <Td><span style={{ fontWeight: 700 }}>{t.nama}</span></Td>
                      <Td><span style={{ fontWeight: 700, color: t.harga === 0 ? C.green : C.ink }}>{t.harga === 0 ? "Gratis" : rupiah(t.harga)}</span></Td>
                      <Td><span style={{ fontWeight: 600 }}>{t.kuota}</span></Td>
                      <Td><span style={{ fontWeight: 600, color: C.coral }}>{t.terjual}</span></Td>
                      <Td>
                        <span style={{ fontWeight: 600, color: sisa === 0 ? C.red : C.green }}>{sisa}</span>
                        {sisa === 0 && <span style={{ fontSize: 10, marginLeft: 4, color: C.red, fontWeight: 600 }}>HABIS</span>}
                      </Td>
                      <Td>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div style={{ flex: 1, height: 6, borderRadius: 3, background: C.line, overflow: "hidden", maxWidth: 120 }}>
                            <div style={{ height: "100%", borderRadius: 3, width: `${pct}%`, background: pct >= 90 ? C.red : pct >= 60 ? C.coral : C.green, transition: "width 0.4s ease" }} />
                          </div>
                          <span style={{ fontSize: 11, fontWeight: 700, color: C.muted }}>{pct}%</span>
                        </div>
                      </Td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════
//  TAB 4: PESERTA
// ══════════════════════════════════════════════════════════════════════
function PesertaTab({ orders, events, adminKey }) {
  const [search, setSearch] = useState("");
  const [filterEvent, setFilterEvent] = useState("semua");

  const peserta = React.useMemo(() => {
    return orders.map((o) => ({
      id: o.id,
      nama: o.nama,
      email: o.email,
      telp: o.telp || "-",
      event: (o.items || []).map((it) => it.event).join(", "),
      jenisTiket: (o.items || []).map((it) => it.jenis).join(", "),
      statusBayar: o.status || "lunas",
      checkedIn: o.checkedIn || false,
      waktu: o.waktu,
    }));
  }, [orders]);

  const filtered = peserta.filter((p) => {
    const q = search.toLowerCase();
    const matchSearch = !q || (p.nama + p.email + p.event).toLowerCase().includes(q);
    const matchEvent = filterEvent === "semua" || p.event.includes(events.find((e) => e.id === filterEvent)?.nama || "");
    return matchSearch && matchEvent;
  });

  const handleExportCSV = () => exportCSV(filtered, `peserta-${new Date().toISOString().slice(0, 10)}.csv`);

  const handleResendTicket = async (orderId) => {
    try {
      await api("/api/email-ticket", { method: "POST", headers: { "x-admin-key": adminKey }, body: JSON.stringify({ orderId }) });
      alert("Tiket berhasil dikirim ulang!");
    } catch (err) {
      alert("Gagal mengirim ulang tiket: " + err.message);
    }
  };

  return (
    <div>
      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ position: "relative", flex: 1, maxWidth: 300 }}>
          <Search size={15} color={C.muted} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari peserta..." style={searchInputStyle} />
        </div>
        <select value={filterEvent} onChange={(e) => setFilterEvent(e.target.value)} style={{ ...inputBaseStyle, width: "auto", minWidth: 180, padding: "9px 14px" }}>
          <option value="semua">Semua Event</option>
          {events.map((ev) => <option key={ev.id} value={ev.id}>{ev.nama}</option>)}
        </select>
        <button onClick={handleExportCSV} style={exportBtnStyle}>
          <Download size={14} /> Ekspor CSV
        </button>
      </div>

      <div style={statBarStyle}>
        <span style={{ fontSize: 12, color: C.muted }}><strong style={{ color: C.ink }}>{filtered.length}</strong> peserta ditemukan</span>
      </div>

      <div style={{ background: "#fff", borderRadius: 14, border: `1px solid ${C.line}`, overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: C.paper, borderBottom: `1px solid ${C.line}` }}>
                <Th>#</Th><Th>Nama</Th><Th>Email</Th><Th>Telepon</Th><Th>Event</Th><Th>Jenis Tiket</Th><Th>Status Bayar</Th><Th>Check-in</Th><Th style={{ textAlign: "right", paddingRight: 16 }}>Aksi</Th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <EmptyState icon={Users} title="Tidak ada peserta" description="Peserta akan muncul setelah ada yang membeli tiket." />
              ) : (
                filtered.map((p, i) => (
                  <tr key={p.id} style={{ borderBottom: `1px solid ${C.line}` }} onMouseEnter={rowHoverOn} onMouseLeave={rowHoverOff}>
                    <Td><span style={{ color: C.muted, fontSize: 12 }}>{i + 1}</span></Td>
                    <Td>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={avatarStyle}>{(p.nama || "U").slice(0, 2).toUpperCase()}</div>
                        <span style={{ fontWeight: 600, fontSize: 12.5 }}>{p.nama}</span>
                      </div>
                    </Td>
                    <Td><span style={{ fontSize: 12 }}>{p.email}</span></Td>
                    <Td><span style={{ fontSize: 12 }}>{p.telp}</span></Td>
                    <Td><span style={{ fontSize: 12, fontWeight: 500 }}>{p.event}</span></Td>
                    <Td><span style={{ fontSize: 11.5, color: C.muted }}>{p.jenisTiket}</span></Td>
                    <Td>
                      <span style={{ fontSize: 10.5, fontWeight: 700, padding: "3px 10px", borderRadius: 999, background: p.statusBayar === "lunas" ? C.greenTint : C.redTint, color: p.statusBayar === "lunas" ? C.green : C.red }}>
                        {p.statusBayar}
                      </span>
                    </Td>
                    <Td>
                      <span style={{ fontSize: 10.5, fontWeight: 700, padding: "3px 10px", borderRadius: 999, background: p.checkedIn ? C.greenTint : C.line, color: p.checkedIn ? C.green : C.muted }}>
                        {p.checkedIn ? "Sudah" : "Belum"}
                      </span>
                    </Td>
                    <Td style={{ textAlign: "right", paddingRight: 12 }}>
                      <button onClick={() => handleResendTicket(p.id)} title="Kirim Ulang Tiket" style={{ ...iconBtnStyle, color: C.blue }}>
                        <Mail size={14} />
                      </button>
                    </Td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════
//  TAB 5: PEMBAYARAN
// ══════════════════════════════════════════════════════════════════════
function PembayaranTab({ orders, events, adminKey, onReload }) {
  const [search, setSearch] = useState("");
  const [filterMetode, setFilterMetode] = useState("semua");
  const [filterStatus, setFilterStatus] = useState("semua");
  const [filterEvent, setFilterEvent] = useState("semua");

  const metodeList = React.useMemo(() => [...new Set((orders || []).map((o) => o.metode).filter(Boolean))], [orders]);

  const filtered = (orders || []).filter((o) => {
    const q = search.toLowerCase();
    const matchSearch = !q || (o.id + o.nama + o.email + (o.items || []).map((it) => it.event).join(" ")).toLowerCase().includes(q);
    const matchMetode = filterMetode === "semua" || o.metode === filterMetode;
    const matchStatus = filterStatus === "semua" || o.status?.toLowerCase() === filterStatus;
    const matchEvent = filterEvent === "semua" || (o.items || []).some((it) => it.eventId === filterEvent || it.event === events.find((e) => e.id === filterEvent)?.nama);
    return matchSearch && matchMetode && matchStatus && matchEvent;
  });

  const totalRevenue = filtered.reduce((a, o) => a + (o.total || 0), 0);

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 12, marginBottom: 18 }}>
        <MiniCard label="Total Transaksi" value={filtered.length} icon={CreditCard} color={C.coral} bg={C.tint} />
        <MiniCard label="Total Revenue" value={rupiah(totalRevenue)} icon={DollarSign} color={C.green} bg={C.greenTint} />
        <MiniCard label="Lunas" value={filtered.filter((o) => o.status === "Lunas" || o.status === "lunas").length} icon={Check} color={C.blue} bg={C.blueTint} />
        <MiniCard label="Pending" value={filtered.filter((o) => o.status === "Pending" || o.status === "pending").length} icon={Clock} color={C.yellow} bg={C.yellowTint} />
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ position: "relative", flex: 1, maxWidth: 260 }}>
          <Search size={15} color={C.muted} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari transaksi..." style={searchInputStyle} />
        </div>
        <select value={filterEvent} onChange={(e) => setFilterEvent(e.target.value)} style={{ ...inputBaseStyle, width: "auto", padding: "9px 14px" }}>
          <option value="semua">Semua Event</option>
          {events.map((ev) => <option key={ev.id} value={ev.id}>{ev.nama}</option>)}
        </select>
        <select value={filterMetode} onChange={(e) => setFilterMetode(e.target.value)} style={{ ...inputBaseStyle, width: "auto", padding: "9px 14px" }}>
          <option value="semua">Semua Metode</option>
          {metodeList.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={{ ...inputBaseStyle, width: "auto", padding: "9px 14px" }}>
          <option value="semua">Semua Status</option>
          <option value="lunas">Lunas</option>
          <option value="pending">Pending</option>
        </select>
      </div>

      <div style={{ background: "#fff", borderRadius: 14, border: `1px solid ${C.line}`, overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: C.paper, borderBottom: `1px solid ${C.line}` }}>
                <Th>ID</Th><Th>Nama</Th><Th>Event</Th><Th>Nominal</Th><Th>Metode</Th><Th>Waktu</Th><Th>Status</Th><Th>Aksi</Th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <EmptyState icon={CreditCard} title="Tidak ada transaksi" description="Transaksi akan muncul setelah ada yang melakukan pembayaran." />
              ) : (
                filtered.map((o) => (
                  <tr key={o.id} style={{ borderBottom: `1px solid ${C.line}` }} onMouseEnter={rowHoverOn} onMouseLeave={rowHoverOff}>
                    <Td><span style={{ fontWeight: 700, fontSize: 12, fontFamily: "monospace" }}>{o.id}</span></Td>
                    <Td>
                      <p style={{ margin: 0, fontWeight: 600, fontSize: 12.5 }}>{o.nama}</p>
                      <p style={{ margin: 0, fontSize: 11, color: C.muted }}>{o.email}</p>
                    </Td>
                    <Td><span style={{ fontSize: 12 }}>{(o.items || []).map((it) => it.event).join(", ")}</span></Td>
                    <Td><span style={{ fontWeight: 800, fontSize: 13, color: C.ink }}>{rupiah(o.total)}</span></Td>
                    <Td>
                      <span style={{ fontSize: 11, fontWeight: 600, padding: "3px 8px", borderRadius: 6, background: C.line, color: C.muted }}>{o.metode}</span>
                    </Td>
                    <Td><span style={{ fontSize: 11.5, color: C.muted }}>{o.waktu}</span></Td>
                    <Td>
                      <span style={{ fontSize: 10.5, fontWeight: 700, padding: "3px 10px", borderRadius: 999, background: o.status === "Lunas" ? C.greenTint : o.status === "Pending" ? C.yellowTint : C.redTint, color: o.status === "Lunas" ? C.green : o.status === "Pending" ? C.yellow : C.red }}>
                        {o.status}
                      </span>
                    </Td>
                    <Td>
                      {o.status === "Pending" ? (
                        <button onClick={async () => {
                          if (!confirm("Konfirmasi pembayaran ini?")) return;
                          await api("/api/orders", { method: "PUT", headers: { "x-admin-key": adminKey, "Content-Type": "application/json" }, body: JSON.stringify({ id: o.id, status: "Lunas" }) });
                          onReload();
                        }} style={{ padding: "5px 10px", borderRadius: 6, border: "none", background: C.greenTint, color: C.green, fontWeight: 700, fontSize: 11, cursor: "pointer" }}>
                          ✓ Konfirmasi
                        </button>
                      ) : (
                        <span style={{ fontSize: 11, color: C.muted }}>{o.status}</span>
                      )}
                    </Td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════
//  TAB 6: CHECK-IN
// ══════════════════════════════════════════════════════════════════════
function CheckinTab({ orders, events }) {
  const [code, setCode] = useState("");
  const [recentCheckins] = useState(() => {
    // Simulate some recent check-ins
    return (orders || []).slice(0, 8).map((o, i) => ({
      id: o.id,
      nama: o.nama,
      event: (o.items || [])[0]?.event || "Event",
      waktu: new Date(Date.now() - i * 60000 * 15).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
      status: i < 6 ? "success" : "failed",
    }));
  });

  const totalCheckedIn = orders.filter((o) => o.checkedIn).length;
  const totalPeserta = orders.length;
  const checkinRate = totalPeserta > 0 ? Math.round((totalCheckedIn / totalPeserta) * 100) : 0;

  const handleScanQR = () => {
    window.open("/scan", "_blank");
  };

  const handleManualCheckin = () => {
    if (!code.trim()) return alert("Masukkan kode tiket");
    alert(`Check-in manual untuk kode: ${code.trim()} — fitur API sedang dikembangkan.`);
    setCode("");
  };

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14, marginBottom: 24 }}>
        <MiniCard label="Total Check-in" value={totalCheckedIn} icon={UserCheck} color={C.green} bg={C.greenTint} />
        <MiniCard label="Belum Check-in" value={totalPeserta - totalCheckedIn} icon={Users} color={C.coral} bg={C.tint} />
        <MiniCard label="Tingkat Kehadiran" value={`${checkinRate}%`} icon={Activity} color={C.blue} bg={C.blueTint} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 18 }}>
        {/* Scan QR */}
        <div style={{ ...panelStyle, textAlign: "center", padding: 28 }}>
          <div style={{ width: 72, height: 72, borderRadius: 18, background: C.tint, display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
            <QrCode size={36} color={C.coral} />
          </div>
          <h3 style={{ margin: "0 0 6px", fontSize: 16, fontWeight: 700 }}>Scan QR Code</h3>
          <p style={{ margin: "0 0 18px", fontSize: 12.5, color: C.muted }}>Buka kamera untuk scan QR code tiket peserta</p>
          <button onClick={handleScanQR} style={{ ...btnPrimaryStyle, padding: "12px 28px", fontSize: 14 }}>
            <Camera size={18} /> Buka Scanner QR
          </button>
        </div>

        {/* Manual Entry */}
        <div style={{ ...panelStyle, padding: 24 }}>
          <h3 style={{ margin: "0 0 6px", fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
            <ScanLine size={18} color={C.coral} /> Manual Entry
          </h3>
          <p style={{ margin: "0 0 14px", fontSize: 12.5, color: C.muted }}>Masukkan kode tiket secara manual</p>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Kode tiket..."
              style={{ ...inputBaseStyle, flex: 1 }}
              onKeyDown={(e) => e.key === "Enter" && handleManualCheckin()}
            />
            <button onClick={handleManualCheckin} style={btnPrimaryStyle}>
              <Check size={16} /> Check-in
            </button>
          </div>
        </div>
      </div>

      {/* Recent Check-ins */}
      <div style={{ ...panelStyle, marginTop: 18 }}>
        <div style={panelHeaderStyle}>
          <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>Check-in Terbaru</h3>
          <Clock size={15} color={C.muted} />
        </div>
        {recentCheckins.length === 0 ? (
          <p style={{ padding: 24, textAlign: "center", color: C.muted, fontSize: 13 }}>Belum ada check-in.</p>
        ) : (
          recentCheckins.map((c, i) => (
            <div key={c.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "11px 20px", borderBottom: i < recentCheckins.length - 1 ? `1px solid ${C.line}` : "none" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={avatarStyle}>{(c.nama || "U").slice(0, 2).toUpperCase()}</div>
                <div>
                  <p style={{ margin: 0, fontSize: 12.5, fontWeight: 600 }}>{c.nama}</p>
                  <p style={{ margin: "1px 0 0", fontSize: 11, color: C.muted }}>{c.event}</p>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 11, color: C.muted }}>{c.waktu}</span>
                <span style={{
                  width: 8, height: 8, borderRadius: 999,
                  background: c.status === "success" ? C.green : C.red,
                }} />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════
//  TAB 7: LAPORAN
// ══════════════════════════════════════════════════════════════════════
function LaporanTab({ stats, orders, events }) {
  const totalRevenue = stats?.pendapatan || 0;
  const totalOrders = stats?.totalPesanan || 0;
  const avgOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

  // Event revenue breakdown
  const eventRevenue = React.useMemo(() => {
    const map = {};
    (orders || []).forEach((o) => {
      (o.items || []).forEach((it) => {
        const name = it.event || "Unknown";
        map[name] = (map[name] || 0) + (o.total || 0) / (o.items?.length || 1);
      });
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [orders]);

  const handleExportCSV = () => exportCSV(orders || [], `laporan-transaksi-${new Date().toISOString().slice(0, 10)}.csv`);

  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div>
      {/* Revenue summary */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14, marginBottom: 24 }}>
        <MiniCard label="Total Pendapatan" value={rupiah(totalRevenue)} icon={DollarSign} color={C.coral} bg={C.tint} />
        <MiniCard label="Total Transaksi" value={totalOrders} icon={CreditCard} color={C.green} bg={C.greenTint} />
        <MiniCard label="Rata-rata Pesanan" value={rupiah(avgOrderValue)} icon={TrendingUp} color={C.blue} bg={C.blueTint} />
        <MiniCard label="Total Event" value={stats?.eventAktif || 0} icon={Calendar} color="#6B21A8" bg="#F3E8FF" />
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
        <button onClick={handleExportCSV} style={exportBtnStyle}><FileSpreadsheet size={15} /> Ekspor CSV</button>
        <button onClick={handlePrintPDF} style={{ ...exportBtnStyle, background: C.redTint, borderColor: C.red, color: C.red }}>
          <FileText size={15} /> Cetak PDF
        </button>
      </div>

      {/* Event Breakdown */}
      <div style={panelStyle}>
        <div style={panelHeaderStyle}>
          <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>Pendapatan per Event</h3>
          <BarChart3 size={15} color={C.coral} />
        </div>
        {eventRevenue.length === 0 ? (
          <p style={{ padding: 24, textAlign: "center", color: C.muted, fontSize: 13 }}>Belum ada data pendapatan.</p>
        ) : (
          eventRevenue.map(([name, rev], i) => {
            const maxRev = eventRevenue[0]?.[1] || 1;
            const pct = Math.round((rev / maxRev) * 100);
            return (
              <div key={name} style={{ padding: "12px 20px", borderBottom: i < eventRevenue.length - 1 ? `1px solid ${C.line}` : "none" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 12.5, fontWeight: 600 }}>{name}</span>
                  <span style={{ fontSize: 12.5, fontWeight: 800, color: C.coral }}>{rupiah(rev)}</span>
                </div>
                <div style={{ height: 6, borderRadius: 3, background: C.line, overflow: "hidden" }}>
                  <div style={{ height: "100%", borderRadius: 3, width: `${pct}%`, background: `linear-gradient(90deg, ${C.coral}, ${C.coralDark})`, transition: "width 0.5s ease" }} />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════
//  TAB 8: PENGATURAN
// ══════════════════════════════════════════════════════════════════════
function PengaturanTab({ adminKey }) {
  const [qrisPreview, setQrisPreview] = useState(null);
  const [qrisUrl, setQrisUrl] = useState("");
  const [profile, setProfile] = useState({ nama: "Admin Event Space", email: "admin@eventspace.id", telp: "" });
  const [settings, setSettings] = useState({ namaPlatform: "Event Space", mataUang: "IDR", zonaWaktu: "Asia/Jakarta", emailNotif: true, autoCheckin: false, maxTiketPerUser: "5" });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api("/api/qris").then(r => {
      if (r.qris) { setQrisUrl(r.qris); setQrisPreview(r.qris); }
    }).catch(() => {});
  }, []);

  const handleSaveProfile = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const [bcaName, setBcaName] = useState("");
  const [bcaNumber, setBcaNumber] = useState("");

  useEffect(() => {
    api("/api/pengaturan").then(r => {
      if (r.qris_url) { setQrisUrl(r.qris_url); setQrisPreview(r.qris_url); }
      if (r.bca_name) setBcaName(r.bca_name);
      if (r.bca_number) setBcaNumber(r.bca_number);
    }).catch(() => {});
  }, []);

  const handleSaveSettings = async () => {
    try {
      await api("/api/pengaturan", { method: "PUT", headers: { "x-admin-key": adminKey, "Content-Type": "application/json" }, body: JSON.stringify([
        { key: "qris_url", value: qrisUrl.trim() },
        { key: "bca_name", value: bcaName.trim() },
        { key: "bca_number", value: bcaNumber.trim() },
      ]) });
      setSaved(true); setTimeout(() => setSaved(false), 2000);
    } catch (err) { alert("Gagal: " + (err.message || "Coba lagi")); }
  };

  return (
    <div>
      {/* Admin Profile */}
      <div style={{ ...panelStyle, marginBottom: 18 }}>
        <div style={panelHeaderStyle}>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
            <Users size={17} color={C.coral} /> Profil Admin
          </h3>
        </div>
        <div style={{ padding: 20, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
          <InputField label="Nama Lengkap" value={profile.nama} onChange={(v) => setProfile({ ...profile, nama: v })} />
          <InputField label="Email" value={profile.email} onChange={(v) => setProfile({ ...profile, email: v })} type="email" />
          <InputField label="Telepon" value={profile.telp} onChange={(v) => setProfile({ ...profile, telp: v })} />
        </div>
        <div style={{ padding: "0 20px 16px", display: "flex", justifyContent: "flex-end" }}>
          <button onClick={handleSaveProfile} style={btnPrimaryStyle}>
            {saved ? <><Check size={15} /> Tersimpan</> : "Simpan Profil"}
          </button>
        </div>
      </div>

      {/* Pembayaran */}
      <div style={{ ...panelStyle, marginBottom: 18 }}>
        <div style={panelHeaderStyle}>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
            <CreditCard size={17} color={C.coral} /> Pengaturan Pembayaran
          </h3>
        </div>
        <div style={{ padding: 20 }}>
          {/* QRIS */}
          <div style={{ marginBottom: 18 }}>
            <h4 style={{ margin: "0 0 8px", fontSize: 14, fontWeight: 700 }}>QRIS</h4>
            <p style={{ fontSize: 12, color: C.muted, margin: "0 0 10px" }}>Upload gambar QRIS langsung dari device kamu</p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 8 }}>
              <input type="file" accept="image/*" onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                if (f.size > 2 * 1024 * 1024) return alert("Maks 2MB");
                const reader = new FileReader();
                reader.onload = () => {
                  const img = new Image();
                  img.onload = () => {
                    const c = document.createElement("canvas");
                    const max = 600; let w = img.width, h = img.height;
                    if (w > max || h > max) { const r = Math.min(max/w, max/h); w = Math.round(w*r); h = Math.round(h*r); }
                    c.width = w; c.height = h;
                    c.getContext("2d").drawImage(img, 0, 0, w, h);
                    const b64 = c.toDataURL("image/jpeg", 0.7);
                    setQrisUrl(b64); setQrisPreview(b64);
                  };
                  img.src = reader.result;
                };
                reader.readAsDataURL(f);
              }} style={{ padding: "8px 12px", border: `1px solid ${C.line}`, borderRadius: 8, fontSize: 12, cursor: "pointer", background: "#fff" }} />
            </div>
            {qrisPreview && (
              <div style={{ marginTop: 8, marginBottom: 4 }}>
                <img src={qrisPreview} alt="QRIS" style={{ width: 120, height: 120, borderRadius: 10, border: `1px solid ${C.line}`, objectFit: "contain" }}
                  onError={(e) => { e.target.style.display = "none"; }} />
              </div>
            )}
          </div>

          {/* Transfer Bank BCA */}
          <div style={{ borderTop: `1px solid ${C.line}`, paddingTop: 16 }}>
            <h4 style={{ margin: "0 0 8px", fontSize: 14, fontWeight: 700 }}>Transfer Bank BCA</h4>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div>
                <label style={{ fontSize: 12, color: C.muted, display: "block", marginBottom: 4 }}>Nama Pemilik Rekening</label>
                <input value={bcaName} onChange={(e) => setBcaName(e.target.value)} placeholder="Nama pemilik rekening" style={inputBaseStyle} />
              </div>
              <div>
                <label style={{ fontSize: 12, color: C.muted, display: "block", marginBottom: 4 }}>Nomor Rekening</label>
                <input value={bcaNumber} onChange={(e) => setBcaNumber(e.target.value)} placeholder="1234567890" style={inputBaseStyle} />
              </div>
            </div>
          </div>

          <div style={{ marginTop: 16, display: "flex", justifyContent: "flex-end" }}>
            <button onClick={handleSaveSettings} style={btnPrimaryStyle}>
              {saved ? <><Check size={15} /> Tersimpan</> : "Simpan Pembayaran"}
            </button>
          </div>
        </div>
      </div>

      {/* Website Settings */}
      <div style={panelStyle}>
        <div style={panelHeaderStyle}>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
            <Settings size={17} color={C.coral} /> Pengaturan Website
          </h3>
        </div>
        <div style={{ padding: 20, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
          <InputField label="Nama Platform" value={settings.namaPlatform} onChange={(v) => setSettings({ ...settings, namaPlatform: v })} />
          <InputField label="Mata Uang" value={settings.mataUang} onChange={(v) => setSettings({ ...settings, mataUang: v })} />
          <InputField label="Zona Waktu" value={settings.zonaWaktu} onChange={(v) => setSettings({ ...settings, zonaWaktu: v })} />
          <InputField label="Maks Tiket per User" value={settings.maxTiketPerUser} onChange={(v) => setSettings({ ...settings, maxTiketPerUser: v })} type="number" />
        </div>

        <div style={{ padding: "0 20px", display: "flex", flexDirection: "column", gap: 12 }}>
          {/* Toggle switches */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: 13, fontWeight: 600 }}>Notifikasi Email</span>
            <button
              onClick={() => setSettings({ ...settings, emailNotif: !settings.emailNotif })}
              style={{
                width: 44, height: 24, borderRadius: 12, border: "none", cursor: "pointer",
                background: settings.emailNotif ? C.green : C.line,
                position: "relative", transition: "background 0.2s",
              }}
            >
              <div style={{
                width: 18, height: 18, borderRadius: 999, background: "#fff",
                position: "absolute", top: 3,
                left: settings.emailNotif ? 23 : 3,
                transition: "left 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
              }} />
            </button>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: 13, fontWeight: 600 }}>Auto Check-in</span>
            <button
              onClick={() => setSettings({ ...settings, autoCheckin: !settings.autoCheckin })}
              style={{
                width: 44, height: 24, borderRadius: 12, border: "none", cursor: "pointer",
                background: settings.autoCheckin ? C.green : C.line,
                position: "relative", transition: "background 0.2s",
              }}
            >
              <div style={{
                width: 18, height: 18, borderRadius: 999, background: "#fff",
                position: "absolute", top: 3,
                left: settings.autoCheckin ? 23 : 3,
                transition: "left 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
              }} />
            </button>
          </div>
        </div>

        <div style={{ padding: "16px 20px", display: "flex", justifyContent: "flex-end" }}>
          <button onClick={handleSaveSettings} style={btnPrimaryStyle}>
            {saved ? <><Check size={15} /> Tersimpan</> : "Simpan Pengaturan"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════
//  TAB 9: ULASAN
// ══════════════════════════════════════════════════════════════════════
function UlasanTab() {
  const STORAGE_KEY = "es-reviews";
  const [reviews, setReviews] = useState([]);

  // Seed + load from localStorage
  useEffect(() => {
    const stored = loadLocal("reviews") || loadLocalRaw();
    if (stored && stored.length > 0) {
      setReviews(stored);
    } else {
      // Seed 2 sample reviews in Indonesian
      const seed = [
        {
          id: "rev-001",
          nama: "Budi Santoso",
          email: "budi@email.com",
          event: "Festival Musik Bekasi 2026",
          rating: 5,
          comment: "Acaranya luar biasa! Sound system mantap, suasana meriah. Pasti datang lagi tahun depan.",
          tanggal: "2026-07-10",
          hidden: false,
        },
        {
          id: "rev-002",
          nama: "Siti Nurhaliza",
          email: "siti@email.com",
          event: "Workshop Teknologi AI",
          rating: 4,
          comment: "Workshop sangat informatif, pematerinya keren. Sayangnya venue agak panas, tapi overall bagus!",
          tanggal: "2026-07-12",
          hidden: false,
        },
      ];
      setReviews(seed);
      saveToLocal(seed);
    }
  }, []);

  function loadLocalRaw() {
    try {
      const v = localStorage.getItem(STORAGE_KEY);
      return v ? JSON.parse(v) : null;
    } catch {
      return null;
    }
  }

  function saveToLocal(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {}
  }

  const saveReviews = (newReviews) => {
    setReviews(newReviews);
    saveToLocal(newReviews);
  };

  // Stats
  const visibleReviews = reviews.filter((r) => !r.hidden);
  const totalReviews = visibleReviews.length;
  const avgRating =
    totalReviews > 0
      ? (visibleReviews.reduce((a, r) => a + r.rating, 0) / totalReviews).toFixed(1)
      : "0.0";
  const fiveStarCount = visibleReviews.filter((r) => r.rating === 5).length;

  // Rating distribution
  const distribution = [5, 4, 3, 2, 1].map((star) => {
    const count = visibleReviews.filter((r) => r.rating === star).length;
    const pct = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
    return { star, count, pct };
  });

  // Delete review
  const handleDelete = (id) => {
    if (!confirm("Hapus ulasan ini? Tindakan ini tidak bisa dibatalkan.")) return;
    saveReviews(reviews.filter((r) => r.id !== id));
  };

  // Toggle hide
  const handleToggleHide = (id) => {
    saveReviews(
      reviews.map((r) => (r.id === id ? { ...r, hidden: !r.hidden } : r))
    );
  };

  // Star renderer
  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={13}
        color={i < rating ? "#F59E0B" : C.line}
        fill={i < rating ? "#F59E0B" : "none"}
      />
    ));
  };

  // Sort by date newest first
  const sorted = [...reviews].sort(
    (a, b) => new Date(b.tanggal) - new Date(a.tanggal)
  );

  return (
    <div>
      {/* Stat Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 14,
          marginBottom: 24,
        }}
      >
        <MiniCard
          label="Total Ulasan"
          value={totalReviews}
          icon={MessageSquare}
          color={C.coral}
          bg={C.tint}
        />
        <MiniCard
          label="Rata-rata Rating"
          value={`${avgRating} / 5`}
          icon={Star}
          color="#F59E0B"
          bg="#FFFBEB"
        />
        <MiniCard
          label="Rating Bintang 5"
          value={fiveStarCount}
          icon={Star}
          color="#F59E0B"
          bg="#FFFBEB"
        />
      </div>

      {/* Rating Distribution Bar Chart */}
      <div style={{ ...panelStyle, marginBottom: 20 }}>
        <div style={panelHeaderStyle}>
          <h3
            style={{
              margin: 0,
              fontSize: 14,
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <BarChart3 size={17} color={C.coral} /> Distribusi Rating
          </h3>
        </div>
        <div style={{ padding: "16px 20px" }}>
          {distribution.map((d) => (
            <div
              key={d.star}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                marginBottom: 10,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                  minWidth: 70,
                }}
              >
                {Array.from({ length: 5 }, (_, i) => (
                  <Star
                    key={i}
                    size={11}
                    color={i < d.star ? "#F59E0B" : C.line}
                    fill={i < d.star ? "#F59E0B" : "none"}
                  />
                ))}
              </div>
              <div
                style={{
                  flex: 1,
                  height: 20,
                  borderRadius: 10,
                  background: C.line,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    borderRadius: 10,
                    width: `${d.pct}%`,
                    background: `linear-gradient(90deg, ${C.coral}, ${C.coralDark})`,
                    transition: "width 0.5s ease",
                    minWidth: d.pct > 0 ? 24 : 0,
                  }}
                />
              </div>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: C.muted,
                  minWidth: 68,
                  textAlign: "right",
                }}
              >
                {d.count} ulasan ({d.pct}%)
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Reviews Table */}
      <div style={panelStyle}>
        <div style={panelHeaderStyle}>
          <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>
            Ulasan Terbaru
          </h3>
          <span style={{ fontSize: 12, color: C.muted }}>
            {totalReviews} ulasan
          </span>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: 13,
            }}
          >
            <thead>
              <tr
                style={{
                  background: C.paper,
                  borderBottom: `1px solid ${C.line}`,
                }}
              >
                <Th>Nama</Th>
                <Th>Event</Th>
                <Th>Rating</Th>
                <Th>Komentar</Th>
                <Th>Tanggal</Th>
                <Th>Status</Th>
                <Th style={{ textAlign: "right", paddingRight: 16 }}>Aksi</Th>
              </tr>
            </thead>
            <tbody>
              {sorted.length === 0 ? (
                <EmptyState icon={MessageSquare} title="Belum ada ulasan" description="Ulasan akan muncul setelah peserta memberikan feedback." />
              ) : (
                sorted.map((r) => (
                  <tr
                    key={r.id}
                    style={{
                      borderBottom: `1px solid ${C.line}`,
                      opacity: r.hidden ? 0.45 : 1,
                    }}
                    onMouseEnter={rowHoverOn}
                    onMouseLeave={rowHoverOff}
                  >
                    <Td>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        <div style={avatarStyle}>
                          {(r.nama || "U").slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p
                            style={{
                              margin: 0,
                              fontWeight: 600,
                              fontSize: 12.5,
                            }}
                          >
                            {r.nama}
                          </p>
                          <p
                            style={{
                              margin: 0,
                              fontSize: 11,
                              color: C.muted,
                            }}
                          >
                            {r.email}
                          </p>
                        </div>
                      </div>
                    </Td>
                    <Td>
                      <span style={{ fontSize: 12.5, fontWeight: 500 }}>
                        {r.event}
                      </span>
                    </Td>
                    <Td>
                      <div style={{ display: "flex", gap: 1 }}>
                        {renderStars(r.rating)}
                      </div>
                    </Td>
                    <Td>
                      <span
                        style={{
                          fontSize: 12,
                          lineHeight: 1.5,
                          display: "block",
                          maxWidth: 280,
                        }}
                      >
                        {r.comment}
                      </span>
                    </Td>
                    <Td>
                      <span style={{ fontSize: 11.5, color: C.muted }}>
                        {r.tanggal}
                      </span>
                    </Td>
                    <Td>
                      <span
                        style={{
                          fontSize: 10.5,
                          fontWeight: 700,
                          padding: "3px 10px",
                          borderRadius: 999,
                          background: r.hidden ? C.redTint : C.greenTint,
                          color: r.hidden ? C.red : C.green,
                        }}
                      >
                        {r.hidden ? "Disembunyikan" : "Tampil"}
                      </span>
                    </Td>
                    <Td style={{ textAlign: "right", paddingRight: 12 }}>
                      <div
                        style={{
                          display: "flex",
                          gap: 4,
                          justifyContent: "flex-end",
                        }}
                      >
                        <button
                          onClick={() => handleToggleHide(r.id)}
                          title={r.hidden ? "Tampilkan" : "Sembunyikan"}
                          style={{
                            ...iconBtnStyle,
                            color: r.hidden ? C.green : C.yellow,
                          }}
                        >
                          {r.hidden ? (
                            <Eye size={14} />
                          ) : (
                            <EyeOff size={14} />
                          )}
                        </button>
                        <button
                          onClick={() => handleDelete(r.id)}
                          title="Hapus"
                          style={{ ...iconBtnStyle, color: C.red }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </Td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════
//  SHARED COMPONENTS
// ══════════════════════════════════════════════════════════════════════
function EmptyState({ icon: Icon, title, description, action, actionLabel }) {
  return (
    <tr>
      <td colSpan={99} style={{ padding: 0 }}>
        <div style={{ textAlign: "center", padding: "48px 20px" }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, background: C.tint, display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
            <Icon size={24} color={C.muted} />
          </div>
          <p style={{ fontWeight: 700, fontSize: 14, margin: "0 0 4px", color: C.ink }}>{title}</p>
          {description && <p style={{ fontSize: 12.5, color: C.muted, margin: "0 0 16px", maxWidth: 320, marginLeft: "auto", marginRight: "auto" }}>{description}</p>}
          {action && <button onClick={action} style={btnPrimaryStyle}>{actionLabel}</button>}
        </div>
      </td>
    </tr>
  );
}

function MiniCard({ label, value, icon: Icon, color, bg }) {
  return (
    <div style={cardStyle} onMouseEnter={hoverOn} onMouseLeave={hoverOff}>
      <div style={{ width: 38, height: 38, borderRadius: 10, background: bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Icon size={17} color={color} />
      </div>
      <div>
        <p style={{ margin: 0, fontSize: 11, color: C.muted, fontWeight: 600 }}>{label}</p>
        <p style={{ margin: "2px 0 0", fontSize: 17, fontWeight: 800, color: C.ink }}>{value}</p>
      </div>
    </div>
  );
}

function InputField({ label, value, onChange, placeholder, type = "text" }) {
  return (
    <div>
      <Label text={label} />
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} style={inputBaseStyle} />
    </div>
  );
}

function Label({ text }) {
  return <label style={{ display: "block", fontSize: 11.5, fontWeight: 700, color: C.muted, marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.2px" }}>{text}</label>;
}

function Th({ children, style }) {
  return <th style={{ padding: "11px 14px", textAlign: "left", fontSize: 11.5, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.3px", whiteSpace: "nowrap", ...style }}>{children}</th>;
}

function Td({ children, style }) {
  return <td style={{ padding: "12px 14px", verticalAlign: "middle", ...style }}>{children}</td>;
}

// ─── Event handlers ───
function hoverOn(e) { e.currentTarget.style.boxShadow = "0 4px 20px rgba(0,0,0,0.06)"; }
function hoverOff(e) { e.currentTarget.style.boxShadow = "none"; }
function rowHoverOn(e) { e.currentTarget.style.background = "#FBFAF8"; }
function rowHoverOff(e) { e.currentTarget.style.background = "transparent"; }

// ══════════════════════════════════════════════════════════════════════
//  STYLES
// ══════════════════════════════════════════════════════════════════════
const inputBaseStyle = {
  width: "100%", boxSizing: "border-box", padding: "9px 12px",
  borderRadius: 8, border: `1px solid ${C.line}`, fontSize: 13,
  outline: "none", background: "#fff", color: C.ink, fontFamily: "inherit",
  transition: "border-color 0.15s",
};

const searchInputStyle = {
  ...inputBaseStyle, padding: "9px 12px 9px 36px",
};

const selectStyle = {
  ...inputBaseStyle, cursor: "pointer", appearance: "auto",
};

const cardStyle = {
  background: "#fff", borderRadius: 14, padding: "18px 20px",
  border: `1px solid ${C.line}`, display: "flex", alignItems: "flex-start", gap: 14,
  transition: "box-shadow 0.15s",
};

const panelStyle = {
  background: "#fff", borderRadius: 14, border: `1px solid ${C.line}`, overflow: "hidden",
};

const panelHeaderStyle = {
  padding: "16px 20px", borderBottom: `1px solid ${C.line}`,
  display: "flex", justifyContent: "space-between", alignItems: "center",
};

const formCardStyle = {
  background: "#fff", border: `1px solid ${C.line}`, borderRadius: 14, padding: 22,
  marginBottom: 18, boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
};

const btnPrimaryStyle = {
  display: "flex", alignItems: "center", gap: 7,
  padding: "9px 18px", borderRadius: 9, border: "none",
  background: `linear-gradient(135deg, ${C.coral}, ${C.coralDark})`,
  color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer",
  boxShadow: `0 2px 12px rgba(216,90,48,0.25)`, fontFamily: "inherit",
  whiteSpace: "nowrap",
};

const btnOutlineStyle = {
  padding: "9px 18px", borderRadius: 8, border: `1px solid ${C.line}`,
  background: "#fff", color: C.muted, fontWeight: 600, fontSize: 12.5,
  cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", gap: 6,
};

const exportBtnStyle = {
  display: "flex", alignItems: "center", gap: 6,
  padding: "8px 16px", borderRadius: 999, border: `1px solid ${C.green}`,
  background: C.greenTint, color: C.green, fontWeight: 700,
  fontSize: 12.5, cursor: "pointer", fontFamily: "inherit",
};

const iconBtnStyle = {
  width: 30, height: 30, borderRadius: 7, border: `1px solid ${C.line}`,
  background: "#fff", color: C.muted, cursor: "pointer",
  display: "inline-flex", alignItems: "center", justifyContent: "center",
};

const avatarStyle = {
  width: 30, height: 30, borderRadius: 999,
  background: C.tint, color: C.coralDark, fontSize: 11, fontWeight: 800,
  display: "flex", alignItems: "center", justifyContent: "center",
  flexShrink: 0,
};

const uploadLabelStyle = {
  display: "inline-flex", alignItems: "center", gap: 8,
  padding: "9px 16px", borderRadius: 8,
  border: `1px solid ${C.coral}`, background: C.tint,
  color: C.coralDark, fontWeight: 600, fontSize: 12.5, cursor: "pointer",
};

const imgRemoveBtn = {
  position: "absolute", top: 6, right: 6, width: 24, height: 24, borderRadius: 999,
  background: "rgba(0,0,0,0.6)", border: "none", cursor: "pointer",
  display: "flex", alignItems: "center", justifyContent: "center",
};

const statBarStyle = {
  padding: "10px 16px", marginBottom: 12, borderRadius: 10,
  background: C.paper, border: `1px solid ${C.line}`,
};

const centerStyle = {
  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
  padding: 60, color: C.muted,
};

// ══════════════════════════════════════════════════════════════════════
//  SERTIFIKAT TAB
// ══════════════════════════════════════════════════════════════════════
function SertifikatTab({ orders, events }) {
  const [selectedEvent, setSelectedEvent] = useState(events?.[0]?.id || "");
  const [namaPenyelenggara, setNama] = useState("Event Space");
  const [noMulai, setNoMulai] = useState("001");
  const peserta = orders.filter(o => o.status === "Lunas").flatMap(o =>
    (o.tiket || []).map(t => ({ ...t, event: t.event, pemilik: t.pemilik, email: o.email }))
  ).filter(t => !selectedEvent || t.event === events.find(e => e.id === selectedEvent)?.nama);

  const generate = () => {
    const w = window.open("", "_blank");
    if (!w) return alert("Pop-up diblokir.");
    const html = peserta.map((p, i) => `
      <div style="page-break-after:always;width:800px;height:560px;display:flex;align-items:center;justify-content:center;font-family:sans-serif">
        <div style="border:6px solid #D85A30;border-radius:24px;padding:40px;text-align:center;max-width:640px;width:100%">
          <h2 style="color:#4A1B0C;margin:0 0 8px;font-size:14px">SERTIFIKAT</h2>
          <h1 style="color:#D85A30;font-size:28px;margin:0 0 20px">${p.event}</h1>
          <p style="font-size:16px;color:#666">Diberikan kepada:</p>
          <h2 style="font-size:24px;color:#231B15;margin:8px 0 20px">${p.pemilik}</h2>
          <p style="font-size:14px;color:#888">${p.tanggal} · ${p.jam}</p>
          <p style="font-size:14px;color:#888">${p.lokasi}</p>
          <p style="margin-top:30px;font-size:12px;color:#bbb">No. ${noMulai}-${String(i+1).padStart(3,"0")}</p>
          <p style="margin-top:30px;font-size:13px;color:#666">${namaPenyelenggara}</p>
        </div>
      </div>`).join("");
    w.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Sertifikat</title></head><body style="margin:0">${html}</body></html>`);
    w.document.close();
    setTimeout(() => w.print(), 800);
  };

  return (
    <div>
      {events.length === 0 ? (
        <div style={{ ...panelStyle, textAlign: "center", padding: 48 }}>
          <div style={{ width: 64, height: 64, borderRadius: 16, background: C.tint, display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
            <Award size={28} color={C.muted} />
          </div>
          <p style={{ fontWeight: 700, fontSize: 14, color: C.ink }}>Belum ada event</p>
          <p style={{ fontSize: 12.5, color: C.muted, margin: "0 0 16px" }}>Buat event terlebih dahulu untuk membuat sertifikat.</p>
        </div>
      ) : (
      <div style={panelStyle}>
        <div style={panelHeaderStyle}><h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}><Award size={17} color={C.coral} /> Generate Sertifikat</h3></div>
        <div style={{ padding: 20, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
          <div><label style={{ fontSize: 12, color: C.muted }}>Event</label>
            <select value={selectedEvent} onChange={e => setSelectedEvent(e.target.value)} style={selectStyle}>
              <option value="">Semua Event</option>
              {events.map(e => <option key={e.id} value={e.id}>{e.nama}</option>)}
            </select>
          </div>
          <div><label style={{ fontSize: 12, color: C.muted }}>Penyelenggara</label>
            <input value={namaPenyelenggara} onChange={e => setNama(e.target.value)} style={inputBaseStyle} />
          </div>
          <div><label style={{ fontSize: 12, color: C.muted }}>No. Mulai</label>
            <input value={noMulai} onChange={e => setNoMulai(e.target.value)} style={inputBaseStyle} />
          </div>
        </div>
        <div style={{ padding: "0 20px 16px" }}>
          <p style={{ fontSize: 12, color: C.muted, margin: "0 0 12px" }}>{peserta.length} peserta akan dibuatkan sertifikat</p>
          <button onClick={generate} style={btnPrimaryStyle} disabled={peserta.length === 0}><Printer size={15} /> Cetak Semua Sertifikat</button>
        </div>
      </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════
//  NOTIFIKASI TAB
// ══════════════════════════════════════════════════════════════════════
function NotifikasiTab({ orders }) {
  const [reminderH7, setReminderH7] = useState(true);
  const [reminderH1, setReminderH1] = useState(true);
  const [reminderH0, setReminderH0] = useState(false);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const sendBlast = async () => {
    if (!subject || !message) return alert("Isi subject dan pesan.");
    const uniq = [...new Set(orders.filter(o => o.status === "Lunas").map(o => o.email))];
    let sent = 0;
    for (const email of uniq) {
      try {
        await api("/api/email-ticket", { method: "POST", body: JSON.stringify({ kode: "N/A", tiket: { kode: "BLAST", event: subject, jenis: "Notifikasi", pemilik: "Admin", tanggal: "", jam: "", lokasi: "" }, email, subject, message }) });
        sent++;
      } catch {}
    }
    alert(`Terkirim ke ${sent}/${uniq.length} peserta.`);
  };

  return (
    <div>
      <div style={{ ...panelStyle, marginBottom: 18 }}>
        <div style={panelHeaderStyle}><h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}><Bell size={17} color={C.coral} /> Pengingat Otomatis</h3></div>
        <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 12 }}>
          {[
            ["H-7", "Kirim pengingat 7 hari sebelum event", reminderH7, setReminderH7],
            ["H-1", "Kirim pengingat 1 hari sebelum event", reminderH1, setReminderH1],
            ["H-0", "Kirim pengingat di hari H", reminderH0, setReminderH0],
          ].map(([l, d, v, s]) => (
            <div key={l} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div><span style={{ fontSize: 14, fontWeight: 700 }}>{l}</span><span style={{ fontSize: 12, color: C.muted, marginLeft: 8 }}>{d}</span></div>
              <button onClick={() => s(!v)} style={{ width: 44, height: 24, borderRadius: 12, border: "none", cursor: "pointer", background: v ? C.green : C.line, position: "relative", transition: "background 0.2s" }}>
                <div style={{ width: 18, height: 18, borderRadius: 999, background: "#fff", position: "absolute", top: 3, left: v ? 23 : 3, transition: "left 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)" }} />
              </button>
            </div>
          ))}
        </div>
      </div>
      <div style={panelStyle}>
        <div style={panelHeaderStyle}><h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}><Send size={17} color={C.coral} /> Email Blast</h3></div>
        <div style={{ padding: 20 }}>
          <input value={subject} onChange={e => setSubject(e.target.value)} placeholder="Subject email" style={{ ...inputBaseStyle, marginBottom: 12 }} />
          <textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="Pesan email..." rows={4} style={{ ...inputBaseStyle, resize: "vertical", marginBottom: 12 }} />
          <button onClick={sendBlast} style={btnPrimaryStyle}><Send size={15} /> Kirim ke Semua Peserta</button>
          <p style={{ fontSize: 11, color: C.muted, margin: "8px 0 0" }}>Email akan dikirim ke semua peserta dengan status Lunas.</p>
        </div>
      </div>
    </div>
  );
}
