"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Search, MapPin, Calendar, ShoppingCart, Ticket, Sparkles, X, Plus, Minus,
  Trash2, ArrowLeft, ArrowRight, Lock, Check, QrCode, Building2, Wallet,
  LayoutDashboard, LogOut, Send, Music, Laptop, ChefHat, Users, Dumbbell, Star,
  User as UserIcon, Phone, Mail, Home as HomeIcon, WifiOff, Wifi, RefreshCw, Menu,
  AlertCircle, Info, AlertTriangle, Package, ClipboardList, PartyPopper, Download
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

// ====== TOAST NOTIFICATION SYSTEM ======
const ToastContext = React.createContext({});
let toastId = 0;
function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const toast = useCallback((message, type = "info") => {
    const id = ++toastId;
    setToasts((p) => [...p, { id, message, type }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 4000);
  }, []);
  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", zIndex: 9999, display: "flex", flexDirection: "column-reverse", gap: 8, maxWidth: "90vw", width: 480, pointerEvents: "none" }}>
        {toasts.map((t) => {
          const colors = { success: { bg: C.greenTint, fg: C.green, icon: Check }, error: { bg: C.redTint, fg: C.red, icon: AlertCircle }, info: { bg: C.tint, fg: C.coralDark, icon: Info }, warning: { bg: C.yellowTint, fg: C.yellow, icon: AlertTriangle } };
          const s = colors[t.type] || colors.info;
          const Icon = s.icon;
          return (
            <div key={t.id} style={{ pointerEvents: "auto", display: "flex", alignItems: "center", gap: 10, padding: "12px 18px", borderRadius: 12, background: "#fff", border: `1px solid ${C.line}`, boxShadow: "0 8px 32px rgba(0,0,0,0.14)", animation: "toastIn 0.3s ease", fontSize: 13, fontWeight: 600, color: C.ink }}>
              <div style={{ width: 32, height: 32, borderRadius: 999, background: s.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Icon size={14} color={s.fg} /></div>
              <span style={{ flex: 1 }}>{t.message}</span>
              <button onClick={() => setToasts((p) => p.filter((pt) => pt.id !== t.id))} style={{ background: "none", border: "none", cursor: "pointer", color: C.muted, padding: 2 }}><X size={14} /></button>
            </div>
          );
        })}
      </div>
      <style>{`@keyframes toastIn { from { opacity:0; transform: translateY(20px); } to { opacity:1; transform: translateY(0); } }`}</style>
    </ToastContext.Provider>
  );
}
function useToast() {
  return React.useContext(ToastContext);
}

// ====== CONSTANTS ======
const C = {
  coral: "#D85A30", coralDark: "#993C1D", coralDeep: "#4A1B0C",
  tint: "#FAECE7", ink: "#231B15", muted: "#8A7C70",
  paper: "#FAF8F5", line: "#EAE3DA", green: "#27500A", greenTint: "#EAF3DE",
};
const KATEGORI_ICON = { Musik: Music, Teknologi: Laptop, Hobi: ChefHat, Bisnis: Users, Olahraga: Dumbbell };
const KATEGORI_WARNA = {
  Musik: { bg: "#CECBF6", fg: "#3C3489" }, Teknologi: { bg: "#9FE1CB", fg: "#085041" },
  Hobi: { bg: "#F4C0D1", fg: "#72243E" }, Bisnis: { bg: "#FAC775", fg: "#633806" },
  Olahraga: { bg: "#B5D4F4", fg: "#0C447C" },
};
const PAYMENTS = [
  { id: "qris", nama: "QRIS", grup: "Scan QR", ket: "Semua e-wallet & m-banking", icon: QrCode },
  { id: "bca", nama: "BCA Virtual Account", grup: "Transfer bank", ket: "Cek otomatis", icon: Building2 },
  { id: "mandiri", nama: "Mandiri Virtual Account", grup: "Transfer bank", ket: "Cek otomatis", icon: Building2 },
  { id: "seabank", nama: "SeaBank", grup: "Transfer bank", ket: "Bebas biaya admin", icon: Building2 },
  { id: "dana", nama: "DANA", grup: "E-wallet", ket: "Saldo DANA", icon: Wallet },
  { id: "ovo", nama: "OVO", grup: "E-wallet", ket: "Saldo OVO", icon: Wallet },
  { id: "gopay", nama: "GoPay", grup: "E-wallet", ket: "Saldo GoPay", icon: Wallet },
  { id: "shopeepay", nama: "ShopeePay", grup: "E-wallet", ket: "Saldo ShopeePay", icon: Wallet },
];
const rupiah = (n) => "Rp " + n.toLocaleString("id-ID");

// ====== QR SVG ======
function QRCode({ code, size = 120 }) {
  const url = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(code)}`;
  return <img src={url} alt={`QR ${code}`} width={size} height={size} style={{ display: "block" }} />;
}

// ====== API HELPERS ======
async function api(path, opts = {}) {
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json", ...opts.headers },
    ...opts,
  });
  return res.json();
}

// ====== OFFLINE STORAGE ======
function saveLocal(key, val) { try { localStorage.setItem("es-" + key, JSON.stringify(val)); } catch {} }
function loadLocal(key) { try { const v = localStorage.getItem("es-" + key); return v ? JSON.parse(v) : null; } catch { return null; } }

// ====== MAIN APP ======
export default function EventSpace() {
  return (
    <ToastProvider>
      <EventSpaceInner />
    </ToastProvider>
  );
}
function EventSpaceInner() {
  const [view, setView] = useState({ name: "home" });
  const [events, setEvents] = useState([]);
  const [cart, setCart] = useState([]);
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [online, setOnline] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [kategori, setKategori] = useState("Semua");
  const [cari, setCari] = useState("");
  const toast = useToast();

  // Register service worker
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  // Online/offline detection
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    setOnline(navigator.onLine);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);

  // Supabase Auth — catch session after OAuth redirect
  useEffect(() => {
    const supabase = createClient();
    const saveProfile = async (profile) => {
      setUser(profile);
      saveLocal("user", profile);
      try { await api("/api/users", { method: "POST", body: JSON.stringify(profile) }); } catch {}
    };
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        saveProfile({
          provider: session.user.app_metadata?.provider || "google",
          nama: session.user.user_metadata?.full_name || session.user.user_metadata?.name || "",
          email: session.user.email || "",
          telp: "",
          alamat: "",
        });
      }
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        saveProfile({
          provider: session.user.app_metadata?.provider || "google",
          nama: session.user.user_metadata?.full_name || session.user.user_metadata?.name || "",
          email: session.user.email || "",
          telp: "",
          alamat: "",
        });
      } else {
        setUser(null);
        saveLocal("user", null);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  // Load data: try API first, fallback to localStorage
  const loadData = useCallback(async () => {
    try {
      const ev = await api("/api/events?_=" + Date.now());
      setEvents(ev);
      saveLocal("events", ev);
    } catch {
      const cached = loadLocal("events");
      if (cached) setEvents(cached);
    }
    const cachedCart = loadLocal("cart");
    if (cachedCart) setCart(cachedCart);
    const cachedOrders = loadLocal("orders");
    if (cachedOrders) setOrders(cachedOrders);
    setLoaded(true);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);
  // Reload events when navigating back to home
  useEffect(() => { if (view.name === "home") { loadData(); } }, [view.name]);
  useEffect(() => { if (cart.length >= 0) saveLocal("cart", cart); }, [cart]);

  const cartCount = cart.reduce((a, c) => a + c.qty, 0);
  const cartDetail = cart.map((c) => {
    const ev = events.find((e) => e.id === c.eventId);
    const t = ev?.tickets?.find((tk) => tk.id === c.ticketId);
    return ev && t ? { ...c, ev, t, sub: t.harga * c.qty } : null;
  }).filter(Boolean);
  const cartTotal = cartDetail.reduce((a, c) => a + c.sub, 0);
  const biayaLayanan = cartTotal > 0 ? 5000 * cartCount : 0;

  const tambahKeranjang = (eventId, ticketId, qty) => {
    if (qty <= 0) return;
    setCart((prev) => {
      const i = prev.findIndex((c) => c.eventId === eventId && c.ticketId === ticketId);
      if (i >= 0) { const n = [...prev]; n[i] = { ...n[i], qty: n[i].qty + qty }; return n; }
      return [...prev, { eventId, ticketId, qty }];
    });
  };
  const ubahQty = (i, d) => setCart((prev) => prev.map((c, j) => j === i ? { ...c, qty: Math.max(1, c.qty + d) } : c));
  const hapusItem = (i) => setCart((prev) => prev.filter((_, j) => j !== i));

  const buatOrder = async (nama, email, metode) => {
    const items = cartDetail.map((it) => ({ eventId: it.eventId, ticketId: it.ticketId, qty: it.qty }));
    try {
      const order = await api("/api/orders", {
        method: "POST",
        body: JSON.stringify({ nama, email, metode, items }),
      });
      if (order.error) { toast(order.error, "error"); return; }
      setOrders((prev) => { const n = [order, ...prev]; saveLocal("orders", n); return n; });
      setCart([]);
      // refresh events (kuota berkurang)
      try { const ev = await api("/api/events"); setEvents(ev); saveLocal("events", ev); } catch {}
      setView({ name: "sukses", order });
      toast("Pesanan berhasil dibuat!", "success");
    } catch {
      toast("Gagal memproses pesanan. Cek koneksi internet dan coba lagi.", "error");
    }
  };

  const simpanUser = async (u) => {
    if (!u) {
      setUser(null); saveLocal("user", null);
      const sb = createClient();
      await sb.auth.signOut().catch(() => {});
      return;
    }
    setUser(u); saveLocal("user", u);
    try { await api("/api/users", { method: "POST", body: JSON.stringify(u) }); } catch {}
  };

  if (!loaded) return (
    <div style={{ minHeight: "100vh", background: C.paper }}>
      <div style={{ background: "#fff", borderBottom: `1px solid ${C.line}`, padding: "14px 24px", display: "flex", alignItems: "center" }}>
        <div style={{ width: 130, height: 28, borderRadius: 8, background: C.line, animation: "pulse 1.5s infinite" }} />
      </div>
      <div style={{ maxWidth: 1000, margin: "0 auto", padding: 24 }}>
        <div style={{ width: "100%", height: 280, borderRadius: 20, background: C.line, marginBottom: 24, animation: "pulse 1.5s infinite" }} />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: 16 }}>
          {[1,2,3,4,5,6].map((i) => (
            <div key={i} style={{ background: "#fff", borderRadius: 16, overflow: "hidden", border: `1px solid ${C.line}` }}>
              <div style={{ height: 160, background: C.line, animation: "pulse 1.5s infinite", animationDelay: `${i*0.1}s` }} />
              <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ height: 16, width: "70%", borderRadius: 4, background: C.line, animation: "pulse 1.5s infinite", animationDelay: `${i*0.12}s` }} />
                <div style={{ height: 12, width: "45%", borderRadius: 4, background: C.line, animation: "pulse 1.5s infinite", animationDelay: `${i*0.14}s` }} />
                <div style={{ height: 12, width: "35%", borderRadius: 4, background: C.line, animation: "pulse 1.5s infinite", animationDelay: `${i*0.16}s` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <style>{`@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }`}</style>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: C.paper, color: C.ink }}>
      {!online && <div className="offline-bar"><WifiOff size={12} style={{ verticalAlign: "middle", marginRight: 4 }} /> Kamu sedang offline — beberapa fitur mungkin terbatas</div>}
      <Navbar {...{ setView, cartCount, user, online }} />
      {view.name === "home" && <Home {...{ events, kategori, setKategori, cari, setCari, setView }} />}
      {view.name === "detail" && <Detail ev={events.find((e) => e.id === view.id)} onBack={() => setView({ name: "home" })} tambah={tambahKeranjang} setView={setView} />}
      {view.name === "cart" && <Cart {...{ cartDetail, cartTotal, biayaLayanan, ubahQty, hapusItem, setView }} />}
      {view.name === "checkout" && <Checkout {...{ cartDetail, cartTotal, biayaLayanan, buatOrder, setView, user }} />}
      {view.name === "sukses" && <Sukses order={view.order} setView={setView} />}
      {view.name === "tiket" && <TiketSaya orders={orders} setView={setView} />}
      {view.name === "login" && <Login onLogin={(u) => { simpanUser(u); setView({ name: "akun" }); }} />}
      {view.name === "akun" && (user
        ? <Akun user={user} simpan={simpanUser} keluar={() => { simpanUser(null); setView({ name: "home" }); }} />
        : <Login onLogin={(u) => { simpanUser(u); setView({ name: "akun" }); }} />)}
      {view.name === "admin" && <AdminRedirect setView={setView} />}
      <AiAssistant open={aiOpen} setOpen={setAiOpen} />
      <footer style={{ borderTop: `1px solid ${C.line}`, padding: "40px 24px 24px", marginTop: 64, background: C.ink, color: "#aaa" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 32, marginBottom: 28 }}>
          <div>
            <h3 style={{ color: "#fff", fontSize: 18, fontWeight: 800, margin: "0 0 8px" }}><span style={{ color: C.coral }}>event</span> space</h3>
            <p style={{ fontSize: 13, lineHeight: 1.7, margin: 0 }}>Platform ticketing event Indonesia. Temukan dan buat acara di sekitarmu — konser, workshop, meetup, dan banyak lagi.</p>
          </div>
          <div>
            <h4 style={{ color: "#fff", fontSize: 13, fontWeight: 700, margin: "0 0 10px", textTransform: "uppercase", letterSpacing: "0.5px" }}>Navigasi</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13 }}>
              <button onClick={() => setView({ name: "home" })} style={{ background: "none", border: "none", color: "#aaa", cursor: "pointer", textAlign: "left", padding: 0 }}>Beranda</button>
              <button onClick={() => setView({ name: "tiket" })} style={{ background: "none", border: "none", color: "#aaa", cursor: "pointer", textAlign: "left", padding: 0 }}>Tiket Saya</button>
              <button onClick={() => setView({ name: "login" })} style={{ background: "none", border: "none", color: "#aaa", cursor: "pointer", textAlign: "left", padding: 0 }}>Masuk / Daftar</button>
            </div>
          </div>
          <div>
            <h4 style={{ color: "#fff", fontSize: 13, fontWeight: 700, margin: "0 0 10px", textTransform: "uppercase", letterSpacing: "0.5px" }}>Kontak</h4>
            <p style={{ fontSize: 13, margin: 0, lineHeight: 1.8 }}>📧 hello@eventspace.id<br/>📱 +62 896-5797-6282<br/>📍 Bekasi, Indonesia</p>
          </div>
          <div>
            <h4 style={{ color: "#fff", fontSize: 13, fontWeight: 700, margin: "0 0 10px", textTransform: "uppercase", letterSpacing: "0.5px" }}>Sosial Media</h4>
            <div style={{ display: "flex", gap: 12, fontSize: 13 }}>
              <span>📸 Instagram</span>
              <span>🎵 TikTok</span>
            </div>
          </div>
        </div>
        <div style={{ maxWidth: 1000, margin: "0 auto", borderTop: `1px solid #333`, paddingTop: 16, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, fontSize: 12 }}>
          <span>© 2026 Event Space. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}

// ====== NAVBAR ======
function Navbar({ setView, cartCount, user, online }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <nav style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 24px", borderBottom: `1px solid ${C.line}`, background: "#fff", position: "sticky", top: online ? 0 : 28, zIndex: 30, flexWrap: "wrap" }}>
      <button onClick={() => setView({ name: "home" })} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 20, fontWeight: 800, letterSpacing: "-0.5px" }}>
        <span style={{ color: C.coral }}>event</span><span style={{ color: C.ink }}> space</span>
      </button>
      {/* Hamburger for mobile */}
      <button onClick={() => setMenuOpen(!menuOpen)} className="hamburger-btn" style={{ display: "none", background: "none", border: "none", cursor: "pointer", padding: 4 }}>
        {menuOpen ? <X size={22} color={C.ink} /> : <Menu size={22} color={C.ink} />}
      </button>
      <div className={menuOpen ? "nav-items-desktop nav-open" : "nav-items-desktop"} style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <NavBtn onClick={() => { setView({ name: "tiket" }); setMenuOpen(false); }}><Ticket size={16} /> Tiket saya</NavBtn>
        {user
          ? <NavBtn onClick={() => { setView({ name: "akun" }); setMenuOpen(false); }}>
              <span style={{ width: 20, height: 20, borderRadius: 999, background: C.tint, color: C.coralDark, fontSize: 10, fontWeight: 800, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{(user.nama || user.email || "U").slice(0, 2).toUpperCase()}</span> Akun
            </NavBtn>
          : <NavBtn onClick={() => { setView({ name: "login" }); setMenuOpen(false); }}><UserIcon size={16} /> Masuk</NavBtn>}
        <button onClick={() => { setView({ name: "cart" }); setMenuOpen(false); }} style={{ position: "relative", display: "flex", alignItems: "center", gap: 8, padding: "9px 16px", borderRadius: 999, border: "none", background: C.coral, color: "#fff", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
          <ShoppingCart size={16} /> Keranjang
          {cartCount > 0 && <span style={{ background: "#fff", color: C.coral, borderRadius: 999, fontSize: 11, fontWeight: 800, padding: "1px 7px" }}>{cartCount}</span>}
        </button>
      </div>
    </nav>
  );
}
const NavBtn = ({ children, onClick }) => (
  <button onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 6, padding: "9px 14px", borderRadius: 999, border: `1px solid ${C.line}`, background: "#fff", color: C.ink, fontSize: 13, fontWeight: 500, cursor: "pointer" }}>{children}</button>
);

// ====== HOME ======
function Home({ events, kategori, setKategori, cari, setCari, setView }) {
  const kategoriList = ["Semua", "Musik", "Teknologi", "Bisnis", "Hobi", "Olahraga", "Gratis"];
  const hasil = events.filter((e) =>
    (kategori === "Semua" || (kategori === "Gratis" ? e.gratis : e.kategori === kategori)) &&
    (cari === "" || (e.nama + e.lokasi + e.kota + e.kategori + e.deskripsi).toLowerCase().includes(cari.toLowerCase()))
  );
  return (<>
    {/* Hero */}
    <section style={{ background: `linear-gradient(160deg, ${C.coralDeep} 0%, ${C.coralDark} 40%, ${C.coral} 70%, #E8704A 100%)`, padding: "100px 24px 120px", textAlign: "center", position: "relative", overflow: "hidden" }}>
      {/* Decorative background elements */}
      <div style={{ position: "absolute", inset: 0, opacity: 0.06, background: "radial-gradient(circle at 10% 20%, #fff 0%, transparent 45%), radial-gradient(circle at 90% 80%, #fff 0%, transparent 45%), radial-gradient(circle at 50% 50%, #fff 0%, transparent 60%)" }} />
      <div style={{ position: "absolute", top: -60, right: -40, width: 280, height: 280, borderRadius: "50%", border: "2px solid rgba(255,255,255,0.06)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", bottom: -80, left: -60, width: 340, height: 340, borderRadius: "50%", border: "2px solid rgba(255,255,255,0.05)", pointerEvents: "none" }} />
      {/* Decorative dots */}
      <div style={{ position: "absolute", top: 40, right: 80, display: "grid", gridTemplateColumns: "repeat(3, 6px)", gap: 8, opacity: 0.15 }}>
        {[...Array(9)].map((_, i) => <span key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "#fff" }} />)}
      </div>
      <div style={{ position: "relative", maxWidth: 680, margin: "0 auto" }}>
        <span style={{ display: "inline-block", padding: "5px 14px", borderRadius: 999, background: "rgba(255,255,255,0.12)", color: "#FED7AA", fontSize: 12, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", marginBottom: 18 }}>🎟️ Platform Ticketing #1 di Indonesia</span>
        <h1 style={{ margin: "0 0 16px", fontSize: 52, fontWeight: 900, color: "#fff", letterSpacing: "-2px", lineHeight: 1.1 }}>
          Temukan Acara<br /><span style={{ color: "#FED7AA" }}>Terbaik</span> di Sekitarmu
        </h1>
        <p style={{ margin: "0 0 34px", color: "rgba(255,255,255,0.82)", fontSize: 17, lineHeight: 1.7, maxWidth: 520, marginLeft: "auto", marginRight: "auto" }}>Konser, workshop, meetup komunitas — dari yang gratis sampai VIP. Satu platform, semua acara.</p>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 0, background: "#fff", borderRadius: 16, padding: "5px 5px 5px 22px", width: 560, maxWidth: "100%", boxShadow: "0 12px 60px rgba(0,0,0,0.2), 0 2px 8px rgba(0,0,0,0.08)" }}>
          <Search size={18} color={C.muted} />
          <input value={cari} onChange={(e) => setCari(e.target.value)} placeholder="Cari acara, lokasi, kota…"
            style={{ flex: 1, border: "none", outline: "none", fontSize: 15, background: "transparent", color: C.ink, padding: "4px 0" }} />
          <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: C.muted, borderLeft: `1px solid ${C.line}`, paddingLeft: 14, marginRight: 4 }}><MapPin size={14} /> Indonesia</span>
          <span style={{ width: 44, height: 44, borderRadius: 12, background: C.coral, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "background .15s" }}><ArrowRight size={18} color="#fff" /></span>
        </div>
      </div>
    </section>

    {/* Stats */}
    <section style={{ maxWidth: 1000, margin: "-30px auto 0", padding: "0 24px", position: "relative", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 14 }}>
      {[{v: events.length, l: "Acara Aktif", icon: "🎪"}, {v: events.filter(e=>e.gratis).length, l: "Acara Gratis", icon: "🎁"}, {v: Object.keys(KATEGORI_ICON).length, l: "Kategori", icon: "🏷️"}].map((s,i) => (
        <div key={i} style={{ background: "#fff", borderRadius: 16, padding: "20px 18px", textAlign: "center", border: `1px solid ${C.line}`, boxShadow: "0 4px 20px rgba(0,0,0,0.05)", transition: "transform .2s, box-shadow .2s" }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 12px 32px rgba(0,0,0,0.1)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 4px 20px rgba(0,0,0,0.05)"; }}>
          <span style={{ fontSize: 26, display: "block", marginBottom: 6 }}>{s.icon}</span>
          <p style={{ margin: 0, fontSize: 26, fontWeight: 900, color: C.coral, lineHeight: 1 }}>{s.v}</p>
          <p style={{ margin: "4px 0 0", fontSize: 12, color: C.muted, fontWeight: 600 }}>{s.l}</p>
        </div>
      ))}
    </section>
    <section style={{ maxWidth: 1000, margin: "0 auto", padding: "32px 24px" }}>
      <div style={{ marginBottom: 8 }}>
        <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: C.coral, textTransform: "uppercase", letterSpacing: "1.5px" }}>Telusuri Kategori</p>
        <h2 style={{ fontSize: 24, fontWeight: 800, margin: "4px 0 18px", letterSpacing: "-0.3px" }}>Temukan acara yang kamu suka</h2>
      </div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 28 }}>
        {kategoriList.map((k) => {
          const active = kategori === k;
          return (
          <button key={k} onClick={() => setKategori(k)} style={{
            padding: "10px 20px", borderRadius: 12, fontSize: 13.5, fontWeight: 700, cursor: "pointer",
            border: active ? "none" : `1.5px solid ${C.line}`,
            background: active ? C.coral : "#fff",
            color: active ? "#fff" : C.muted,
            boxShadow: active ? "0 4px 14px rgba(216,90,48,0.3)" : "none",
            transition: "all 0.2s",
          }}>{k}</button>
        )})}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, margin: 0, letterSpacing: "-0.3px" }}>Acara Mendatang</h2>
        <span style={{ fontSize: 13, color: C.muted, fontWeight: 600 }}>{hasil.length} acara ditemukan</span>
      </div>
      {hasil.length === 0 && (
        <div style={{ textAlign: "center", padding: "48px 24px", background: "#fff", border: `1px solid ${C.line}`, borderRadius: 16 }}>
          <div style={{ width: 64, height: 64, borderRadius: 999, background: C.tint, display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
            <Package size={28} color={C.muted} />
          </div>
          <p style={{ fontWeight: 700, fontSize: 15, margin: "0 0 4px" }}>Belum ada acara yang cocok</p>
          <p style={{ color: C.muted, fontSize: 13, margin: "0 0 16px" }}>Coba kata kunci atau kategori lain untuk menemukan acara.</p>
          {kategori !== "Semua" && (
            <button onClick={() => setKategori("Semua")} style={{ padding: "10px 20px", borderRadius: 999, border: `1px solid ${C.line}`, background: "#fff", color: C.muted, fontWeight: 600, fontSize: 12.5, cursor: "pointer" }}>Tampilkan semua kategori</button>
          )}
        </div>
      )}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: 16 }}>
        {hasil.map((ev) => <KartuEvent key={ev.id} ev={ev} onClick={() => setView({ name: "detail", id: ev.id })} />)}
      </div>
    </section>
  </>);
}

function KartuEvent({ ev, onClick }) {
  const Ikon = KATEGORI_ICON[ev.kategori] || Star;
  const w = KATEGORI_WARNA[ev.kategori] || { bg: C.tint, fg: C.coralDark };
  const avail = (ev.tickets || []).filter((t) => t.kuota > 0);
  const mulai = avail.length ? Math.min(...avail.map((t) => t.harga)) : Infinity;
  const gratis = avail.every(t => t.harga === 0);
  const termurah = avail.length ? avail.reduce((a, b) => a.harga < b.harga ? a : b) : null;
  return (
    <button onClick={onClick} style={{ textAlign: "left", background: "#fff", border: `1px solid ${C.line}`, borderRadius: 16, overflow: "hidden", cursor: "pointer", padding: 0, transition: "transform .2s, box-shadow .2s", display: "block", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}
      onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-6px)"; e.currentTarget.style.boxShadow = "0 16px 40px rgba(0,0,0,0.12)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.04)"; }}>
      {/* Image section */}
      <div style={{ position: "relative", height: 160, overflow: "hidden" }}>
        {ev.image ? (
          <img src={ev.image} alt={ev.nama} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <div style={{ height: "100%", background: `linear-gradient(135deg, ${w.bg}, ${w.bg}cc)`, display: "flex", alignItems: "center", justifyContent: "center" }}><Ikon size={36} color={w.fg} /></div>
        )}
        {/* Gradient overlay */}
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 60, background: "linear-gradient(to top, rgba(0,0,0,0.5), transparent)" }} />
        {/* Category badge on image */}
        <span style={{ position: "absolute", top: 10, left: 10, fontSize: 10.5, fontWeight: 800, padding: "4px 10px", borderRadius: 7, background: "rgba(255,255,255,0.95)", color: w.fg, boxShadow: "0 2px 6px rgba(0,0,0,0.1)", backdropFilter: "blur(4px)", letterSpacing: "0.3px" }}>{ev.kategori}</span>
        {/* Price badge */}
        {!gratis && termurah && (
          <span style={{ position: "absolute", bottom: 10, right: 10, fontSize: 12, fontWeight: 800, padding: "4px 12px", borderRadius: 7, background: C.coral, color: "#fff", boxShadow: "0 2px 10px rgba(216,90,48,0.4)" }}>
            Mulai {rupiah(termurah.harga)}
          </span>
        )}
        {gratis && (
          <span style={{ position: "absolute", bottom: 10, right: 10, fontSize: 11.5, fontWeight: 800, padding: "4px 12px", borderRadius: 7, background: C.greenTint, color: C.green, boxShadow: "0 2px 8px rgba(39,80,10,0.2)" }}>GRATIS</span>
        )}
      </div>
      <div style={{ padding: "14px 16px 16px" }}>
        <p style={{ margin: "0 0 6px", fontSize: 15, fontWeight: 800, lineHeight: 1.3, color: C.ink }}>{ev.nama}</p>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
          <Calendar size={12} color={C.muted} />
          <p style={{ margin: 0, fontSize: 12, color: C.coralDark, fontWeight: 600 }}>{ev.tanggal} · {ev.jam}</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <MapPin size={12} color={C.muted} />
          <p style={{ margin: 0, fontSize: 12, color: C.muted, fontWeight: 500 }}>{ev.lokasi}, {ev.kota}</p>
        </div>
      </div>
    </button>
  );
}

// ====== DETAIL EVENT ======
function Detail({ ev, onBack, tambah, setView }) {
  const [qty, setQty] = useState({});
  const [dipilih, setDipilih] = useState(null);
  if (!ev) return null;
  const Ikon = KATEGORI_ICON[ev.kategori] || Star;
  const w = KATEGORI_WARNA[ev.kategori] || { bg: C.tint, fg: C.coralDark };
  const totalPilih = (ev.tickets||[]).reduce((a, t) => a + (qty[t.id] || 0) * t.harga, 0);
  const jumlahPilih = (ev.tickets||[]).reduce((a, t) => a + (qty[t.id] || 0), 0);
  const masukkan = (lanjut) => {
    (ev.tickets||[]).forEach((t) => { if (qty[t.id]) tambah(ev.id, t.id, qty[t.id]); });
    setQty({}); setDipilih(null);
    if (lanjut) setView({ name: "cart" });
  };
  const pilihTiket = (t) => {
    setDipilih(t.id);
    setQty({ [t.id]: 1 });
  };
  const tiketTerpilih = dipilih ? (ev.tickets||[]).find(t => t.id === dipilih) : null;

  return (
    <div style={{ minHeight: "100vh", background: C.paper }}>
      {/* Full-width Banner */}
      <div style={{ position: "relative", height: 320, overflow: "hidden" }}>
        {ev.image ? (
          <img src={ev.image} alt={ev.nama} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <div style={{ height: "100%", background: `linear-gradient(160deg, ${C.coralDeep}, ${C.coralDark} 50%, ${C.coral})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Ikon size={64} color="rgba(255,255,255,0.25)" />
          </div>
        )}
        {/* Gradient overlay */}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.2) 50%, rgba(0,0,0,0.1) 100%)" }} />
        {/* Back button */}
        <button onClick={onBack} style={{
          position: "absolute", top: 16, left: 16, zIndex: 10,
          display: "flex", alignItems: "center", gap: 6,
          background: "rgba(0,0,0,0.45)", backdropFilter: "blur(8px)",
          border: "1px solid rgba(255,255,255,0.15)", borderRadius: 10,
          color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer",
          padding: "9px 16px",
        }}><ArrowLeft size={16} /> Kembali</button>
        {/* Category badge */}
        <span style={{ position: "absolute", top: 16, right: 16, zIndex: 10, fontSize: 11.5, fontWeight: 800, padding: "6px 14px", borderRadius: 8, background: "rgba(255,255,255,0.95)", color: w.fg, letterSpacing: "0.3px" }}>{ev.kategori}</span>
        {/* Event title overlay */}
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "28px 24px 24px" }}>
          <h1 style={{ margin: 0, fontSize: 32, fontWeight: 900, color: "#fff", letterSpacing: "-0.8px", lineHeight: 1.2 }}>{ev.nama}</h1>
        </div>
      </div>

      <div style={{ maxWidth: 1000, margin: "0 auto", padding: "0 24px 120px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.6fr) minmax(300px,1fr)", gap: 28, marginTop: 24 }}>
          {/* Left column - Event info */}
          <div>
            {/* Info cards */}
            <div style={{ background: "#fff", border: `1px solid ${C.line}`, borderRadius: 16, padding: "20px 22px", boxShadow: "0 2px 12px rgba(0,0,0,0.04)", marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 14, marginBottom: 16 }}>
                <div style={{ width: 42, height: 42, borderRadius: 12, background: C.tint, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Calendar size={18} color={C.coralDark} />
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.5px" }}>Tanggal & Waktu</p>
                  <p style={{ margin: "3px 0 0", fontSize: 14.5, fontWeight: 700 }}>{ev.tanggal} · {ev.jam}</p>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
                <div style={{ width: 42, height: 42, borderRadius: 12, background: C.tint, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <MapPin size={18} color={C.coralDark} />
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.5px" }}>Lokasi</p>
                  <p style={{ margin: "3px 0 0", fontSize: 14.5, fontWeight: 700 }}>{ev.lokasi}, {ev.kota}</p>
                </div>
              </div>
              {/* Google Maps */}
              <div style={{ marginTop: 8, borderRadius: 12, overflow: "hidden", border: `1px solid ${C.line}` }}>
                <iframe title="Lokasi acara" width="100%" height="200" style={{ border: 0, display: "block" }}
                  src={`https://www.google.com/maps?q=${encodeURIComponent(ev.lokasi + ", " + ev.kota)}&output=embed`}
                  allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              </div>
            </div>

            {/* Deskripsi */}
            <div style={{ background: "#fff", border: `1px solid ${C.line}`, borderRadius: 16, padding: "22px", boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
              <h3 style={{ margin: "0 0 12px", fontSize: 17, fontWeight: 800 }}>Tentang Acara Ini</h3>
              <p style={{ margin: 0, fontSize: 14, color: C.muted, lineHeight: 1.8 }}>{ev.deskripsi}</p>
            </div>
          </div>

          {/* Right column - Ticket selector */}
          <div style={{ background: "#fff", border: `1px solid ${C.line}`, borderRadius: 16, padding: "22px 20px", boxShadow: "0 4px 20px rgba(0,0,0,0.06)", alignSelf: "start", position: "sticky", top: 80 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>Pilih Tiket</h3>
              {jumlahPilih > 0 && <span style={{ fontSize: 12, color: C.muted, fontWeight: 600 }}>{jumlahPilih} tiket dipilih</span>}
            </div>

            {/* Ticket type cards */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 18 }}>
              {(ev.tickets||[]).map((t) => {
                const terpilih = dipilih === t.id;
                const habis = t.kuota === 0;
                const sisaSedikit = t.kuota > 0 && t.kuota <= 30;
                return (
                  <button
                    key={t.id}
                    onClick={() => habis ? null : pilihTiket(t)}
                    disabled={habis}
                    style={{
                      display: "flex", alignItems: "center", gap: 14, textAlign: "left",
                      width: "100%", padding: "16px 16px", borderRadius: 14,
                      cursor: habis ? "default" : "pointer",
                      border: terpilih ? `2px solid ${C.coral}` : `1.5px solid ${C.line}`,
                      background: terpilih ? C.tint : "#fff",
                      opacity: habis ? 0.5 : 1,
                      transition: "all 0.2s",
                      position: "relative",
                    }}
                    onMouseEnter={(e) => { if (!habis && !terpilih) { e.currentTarget.style.borderColor = C.muted; e.currentTarget.style.boxShadow = "0 2px 12px rgba(0,0,0,0.06)"; }}}
                    onMouseLeave={(e) => { if (!terpilih) { e.currentTarget.style.borderColor = C.line; e.currentTarget.style.boxShadow = "none"; }}}
                  >
                    {/* Checkmark circle */}
                    <div style={{
                      width: 24, height: 24, borderRadius: "50%", flexShrink: 0,
                      border: terpilih ? `2px solid ${C.coral}` : `2px solid ${C.line}`,
                      background: terpilih ? C.coral : "#fff",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      transition: "all 0.2s",
                    }}>
                      {terpilih && <Check size={14} color="#fff" strokeWidth={3} />}
                    </div>
                    {/* Ticket info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <p style={{ margin: 0, fontSize: 14.5, fontWeight: 700, color: habis ? C.muted : C.ink }}>{t.nama}</p>
                        {sisaSedikit && !habis && (
                          <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 4, background: "#FEF3C7", color: "#92400E" }}>Sisa {t.kuota}</span>
                        )}
                      </div>
                      <p style={{ margin: "2px 0 0", fontSize: 12, color: C.muted }}>{t.deskripsi || ""}</p>
                    </div>
                    {/* Price + Qty */}
                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                      <p style={{ margin: 0, fontSize: 15, fontWeight: 800, color: habis ? C.muted : C.coralDark }}>
                        {t.harga === 0 ? "Gratis" : rupiah(t.harga)}
                      </p>
                      {habis && <span style={{ fontSize: 10, fontWeight: 700, color: "#A32D2D" }}>Habis</span>}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Qty selector — dropdown */}
            {tiketTerpilih && (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: C.paper, borderRadius: 12, padding: "12px 16px", marginBottom: 16, border: `1px solid ${C.line}` }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: C.muted }}>Jumlah</span>
                <select value={qty[tiketTerpilih.id] || 1}
                  onChange={(e) => setQty((q) => ({ ...q, [tiketTerpilih.id]: parseInt(e.target.value) }))}
                  style={{ padding: "8px 14px", borderRadius: 10, border: `1.5px solid ${C.line}`, background: "#fff", fontSize: 14, fontWeight: 700, color: C.ink, cursor: "pointer", outline: "none", fontFamily: "inherit", minWidth: 70, textAlign: "center" }}>
                  {Array.from({ length: Math.min(tiketTerpilih.kuota, 10) }, (_, i) => (
                    <option key={i + 1} value={i + 1}>{i + 1}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Total */}
            {jumlahPilih > 0 && (
              <div style={{ borderTop: `1px dashed ${C.line}`, paddingTop: 14, marginBottom: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 13, color: C.muted }}>Total</span>
                  <span style={{ fontSize: 20, fontWeight: 900, color: C.coral }}>{rupiah(totalPilih)}</span>
                </div>
              </div>
            )}

            {/* Action buttons */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <button disabled={!jumlahPilih} onClick={() => masukkan(true)} style={{
                width: "100%", padding: "14px", borderRadius: 12, border: "none",
                background: jumlahPilih ? C.coral : C.line,
                color: jumlahPilih ? "#fff" : C.muted,
                fontWeight: 700, fontSize: 15, cursor: jumlahPilih ? "pointer" : "default",
                transition: "all 0.2s",
                boxShadow: jumlahPilih ? "0 4px 16px rgba(216,90,48,0.35)" : "none",
              }}>Beli Sekarang</button>
              <button disabled={!jumlahPilih} onClick={() => masukkan(false)} style={{
                width: "100%", padding: "13px", borderRadius: 12,
                border: `1.5px solid ${jumlahPilih ? C.coral : C.line}`,
                background: "#fff",
                color: jumlahPilih ? C.coral : C.muted,
                fontWeight: 700, fontSize: 14, cursor: jumlahPilih ? "pointer" : "default",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                transition: "all 0.2s",
              }}><ShoppingCart size={16} /> Tambah ke Keranjang</button>
            </div>
          </div>
        </div>

        {/* Mobile sticky bottom bar */}
        <div className="mobile-sticky-bar" style={{
          display: "none",
          position: "fixed", bottom: 0, left: 0, right: 0,
          background: "#fff", borderTop: `1px solid ${C.line}`,
          padding: "14px 20px", zIndex: 50,
          boxShadow: "0 -4px 24px rgba(0,0,0,0.1)",
          alignItems: "center", gap: 14,
        }}>
          <div style={{ flex: 1 }}>
            {jumlahPilih > 0 ? (
              <div>
                <span style={{ fontSize: 16, fontWeight: 900, color: C.coral }}>{rupiah(totalPilih)}</span>
                <span style={{ fontSize: 12, color: C.muted, marginLeft: 6 }}>· {jumlahPilih} tiket</span>
              </div>
            ) : (
              <span style={{ fontSize: 13, color: C.muted }}>Pilih tiket terlebih dahulu</span>
            )}
          </div>
          <button disabled={!jumlahPilih} onClick={() => masukkan(true)} style={{
            padding: "13px 28px", borderRadius: 12, border: "none",
            background: jumlahPilih ? C.coral : C.line,
            color: jumlahPilih ? "#fff" : C.muted,
            fontWeight: 700, fontSize: 14, cursor: jumlahPilih ? "pointer" : "default",
            whiteSpace: "nowrap",
            boxShadow: jumlahPilih ? "0 4px 14px rgba(216,90,48,0.35)" : "none",
          }}>Beli Sekarang</button>
        </div>
      </div>
    </div>
  );
}
const QtyBtn = ({ children, onClick }) => (
  <button onClick={onClick} style={{ width: 26, height: 26, borderRadius: 7, border: `1px solid ${C.line}`, background: "#fff", color: C.muted, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</button>
);

// ====== CART ======
function Cart({ cartDetail, cartTotal, biayaLayanan, ubahQty, hapusItem, setView }) {
  return (
    <div style={{ maxWidth: 760, margin: "0 auto", padding: 24 }}>
      <h1 style={{ fontSize: 22, fontWeight: 800, margin: "0 0 18px" }}>Keranjang</h1>
      {cartDetail.length === 0 ? (
        <div style={{ textAlign: "center", padding: "64px 0", background: "#fff", border: `1px solid ${C.line}`, borderRadius: 16 }}>
          <div style={{ width: 72, height: 72, borderRadius: 999, background: C.tint, display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
            <ShoppingCart size={32} color={C.muted} />
          </div>
          <p style={{ fontWeight: 800, fontSize: 17, margin: "0 0 4px" }}>Keranjangmu masih kosong</p>
          <p style={{ color: C.muted, fontSize: 13, margin: "0 0 18px" }}>Jelajahi acara dan tambahkan tiket favoritmu.</p>
          <button onClick={() => setView({ name: "home" })} style={{ padding: "11px 24px", borderRadius: 999, border: "none", background: C.coral, color: "#fff", fontWeight: 700, fontSize: 13.5, cursor: "pointer", boxShadow: "0 4px 14px rgba(216,90,48,0.3)" }}>Cari acara</button>
        </div>
      ) : (<>
        {cartDetail.map((it, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, background: "#fff", border: `1px solid ${C.line}`, borderRadius: 14, padding: "14px 16px", marginBottom: 10 }}>
            <div style={{ width: 46, height: 46, borderRadius: 10, background: (KATEGORI_WARNA[it.ev.kategori]||{}).bg||C.tint, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Ticket size={20} color={(KATEGORI_WARNA[it.ev.kategori]||{}).fg||C.coralDark} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>{it.ev.nama}</p>
              <p style={{ margin: 0, fontSize: 12, color: C.muted }}>{it.t.nama} · {it.t.harga === 0 ? "Gratis" : rupiah(it.t.harga)} / tiket</p>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <QtyBtn onClick={() => ubahQty(i, -1)}><Minus size={13} /></QtyBtn>
              <span style={{ fontSize: 14, fontWeight: 700 }}>{it.qty}</span>
              <QtyBtn onClick={() => ubahQty(i, 1)}><Plus size={13} /></QtyBtn>
            </div>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 700, width: 110, textAlign: "right" }}>{rupiah(it.sub)}</p>
            <button onClick={() => hapusItem(i)} aria-label="Hapus" style={{ background: "none", border: "none", cursor: "pointer", color: C.muted }}><Trash2 size={17} /></button>
          </div>
        ))}
        <div style={{ background: "#fff", border: `1px solid ${C.line}`, borderRadius: 14, padding: "16px 18px", marginTop: 16 }}>
          <Row l="Subtotal" r={rupiah(cartTotal)} /><Row l="Biaya layanan" r={rupiah(biayaLayanan)} />
          <div style={{ borderTop: `1px dashed ${C.line}`, marginTop: 8, paddingTop: 10, display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontWeight: 800, fontSize: 15 }}>Total</span><span style={{ fontWeight: 800, fontSize: 15 }}>{rupiah(cartTotal + biayaLayanan)}</span>
          </div>
          <button onClick={() => setView({ name: "checkout" })} style={{ width: "100%", marginTop: 14, padding: 13, borderRadius: 10, border: "none", background: C.coral, color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>Lanjut ke pembayaran</button>
        </div>
      </>)}
    </div>
  );
}
const Row = ({ l, r }) => <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: C.muted, marginBottom: 6 }}><span>{l}</span><span style={{ color: C.ink, fontWeight: 600 }}>{r}</span></div>;

// ====== CHECKOUT ======
function Checkout({ cartDetail, cartTotal, biayaLayanan, buatOrder, setView, user }) {
  const [nama, setNama] = useState(user?.nama || ""); const [email, setEmail] = useState(user?.email || "");
  const [loading, setLoading] = useState(false); const [step, setStep] = useState(1);
  const total = cartTotal + biayaLayanan;
  const [qris, setQris] = useState(null);
  const [metode, setMetode] = useState("QRIS");
  const [bca, setBca] = useState({ name: "", number: "" });
  useEffect(() => {
    api("/api/pengaturan").then(r => {
      if (r.qris_url) setQris(r.qris_url);
      if (r.bca_name || r.bca_number) setBca({ name: r.bca_name || "", number: r.bca_number || "" });
    }).catch(() => {});
  }, []);
  if (cartDetail.length === 0) return (
    <div style={{ maxWidth: 640, margin: "0 auto", padding: 24 }}>
      <div style={{ textAlign: "center", padding: "64px 0", background: "#fff", border: `1px solid ${C.line}`, borderRadius: 16 }}>
        <div style={{ width: 64, height: 64, borderRadius: 999, background: C.tint, display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
          <ClipboardList size={28} color={C.muted} />
        </div>
        <p style={{ fontWeight: 800, fontSize: 17, margin: "0 0 4px" }}>Keranjang kosong</p>
        <p style={{ color: C.muted, fontSize: 13, margin: "0 0 18px" }}>Tambahkan tiket dari halaman acara dulu ya.</p>
        <button onClick={() => setView({ name: "home" })} style={{ padding: "11px 24px", borderRadius: 999, border: "none", background: C.coral, color: "#fff", fontWeight: 700, fontSize: 13.5, cursor: "pointer", boxShadow: "0 4px 14px rgba(216,90,48,0.3)" }}>Lihat acara</button>
      </div>
    </div>
  );

  const handleBayar = async () => {
    setLoading(true);
    await buatOrder(nama, email, metode);
    setLoading(false);
  };

  return (
    <div style={{ maxWidth: 480, margin: "0 auto", padding: 24 }}>
      <button onClick={() => step === 1 ? setView({ name: "cart" }) : setStep(1)} style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", color: C.muted, fontSize: 13, cursor: "pointer", marginBottom: 12, padding: 0 }}><ArrowLeft size={15} /> Kembali</button>
      <h1 style={{ fontSize: 22, fontWeight: 800, margin: "0 0 16px" }}>{step === 1 ? "Checkout" : "Pembayaran QRIS"}</h1>

      {step === 1 ? (<>
        <div style={{ background: "#fff", border: `1px solid ${C.line}`, borderRadius: 14, padding: 18, marginBottom: 14 }}>
          <p style={{ margin: "0 0 10px", fontWeight: 700, fontSize: 14 }}>Data pemesan</p>
          <input value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Nama lengkap" style={inputStyle} />
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" style={{ ...inputStyle, marginBottom: 0 }} />
          <div style={{ marginTop: 12 }}>
            <label style={{ fontSize: 12, color: C.muted, display: "block", marginBottom: 6 }}>Metode pembayaran</label>
            <select value={metode} onChange={(e) => setMetode(e.target.value)} style={{ ...inputStyle, cursor: "pointer" }}>
              <option value="QRIS">QRIS (GoPay, OVO, DANA, ShopeePay, m-banking)</option>
              <option value="Transfer Bank">Transfer Bank</option>
              <option value="Tunai">Tunai / Bayar di Tempat</option>
            </select>
          </div>
        </div>

        <div style={{ background: "#fff", border: `1px solid ${C.line}`, borderRadius: 14, padding: 18 }}>
          {cartDetail.map((it, i) => <Row key={i} l={`${it.ev.nama} — ${it.t.nama} × ${it.qty}`} r={rupiah(it.sub)} />)}
          <Row l="Biaya layanan" r={rupiah(biayaLayanan)} />
          <div style={{ borderTop: `1px dashed ${C.line}`, paddingTop: 10, display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
            <span style={{ fontWeight: 800, fontSize: 15 }}>Total</span><span style={{ fontWeight: 800, fontSize: 15 }}>{rupiah(total)}</span>
          </div>
          <button disabled={!nama || !email || loading} onClick={() => setStep(2)}
            style={{ width: "100%", padding: 14, borderRadius: 10, border: "none", fontWeight: 700, fontSize: 15, cursor: nama && email && !loading ? "pointer" : "default", background: nama && email && !loading ? C.coral : C.line, color: nama && email && !loading ? "#fff" : C.muted }}>
            Lanjut ke pembayaran
          </button>
        </div>
      </>) : (
        <div style={{ background: "#fff", border: `1px solid ${C.line}`, borderRadius: 14, padding: 22, textAlign: "center" }}>
          {metode === "QRIS" && (<>
            <p style={{ margin: "0 0 4px", fontSize: 13, color: C.muted }}>Scan QRIS untuk membayar</p>
            <p style={{ margin: "0 0 16px", fontSize: 24, fontWeight: 800 }}>{rupiah(total)}</p>
            {qris ? (
            <>
            <img src={qris} alt="QRIS Bayar" style={{ maxWidth: 240, maxHeight: 240, width: "auto", height: "auto", borderRadius: 12, border: `1px solid ${C.line}`, marginBottom: 8, objectFit: "contain" }} />
            <div style={{ marginBottom: 12 }}>
              <a href={qris} download="QRIS-EventSpace.jpg" style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 16px", borderRadius: 10, border: `1px solid ${C.coral}`, background: "#fff", color: C.coral, fontWeight: 700, fontSize: 12.5, textDecoration: "none", cursor: "pointer", transition: "all 0.2s" }}
                onMouseEnter={(e) => { e.currentTarget.style.background = C.tint; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "#fff"; }}>
                <Download size={14} /> Download QRIS
              </a>
            </div>
            </>
            ) : (
            <div style={{ width: 200, height: 200, margin: "0 auto 12px", background: C.paper, borderRadius: 12, border: `1px dashed ${C.line}`, display: "flex", alignItems: "center", justifyContent: "center", color: C.muted, fontSize: 12, flexDirection: "column" }}>
              <p style={{ margin: 0 }}>QRIS belum tersedia</p>
            </div>
            )}
            <p style={{ fontSize: 12, color: C.muted, margin: "0 0 6px" }}>Gunakan aplikasi e-wallet / m-banking favoritmu</p>
            <ul style={{ textAlign: "left", fontSize: 12, color: C.muted, margin: "0 auto 14px", maxWidth: 280, paddingLeft: 18 }}>
              <li>Buka GoPay, OVO, DANA, ShopeePay, atau m-banking</li>
              <li>Scan QR code di atas</li>
              <li>Masukkan nominal <b style={{ color: C.ink }}>{rupiah(total)}</b></li>
              <li>Konfirmasi pembayaran</li>
            </ul>
          </>)}
          {metode === "Transfer Bank" && (<>
            <p style={{ margin: "0 0 4px", fontSize: 13, color: C.muted }}>Transfer ke rekening berikut</p>
            <p style={{ margin: "0 0 16px", fontSize: 24, fontWeight: 800 }}>{rupiah(total)}</p>
            <div style={{ background: C.paper, borderRadius: 12, padding: 20, marginBottom: 16, textAlign: "left", border: `1px solid ${C.line}` }}>
              <p style={{ margin: "0 0 4px", fontSize: 12, color: C.muted }}>Bank</p>
              <p style={{ margin: "0 0 12px", fontSize: 16, fontWeight: 800 }}>BCA</p>
              <p style={{ margin: "0 0 4px", fontSize: 12, color: C.muted }}>Nomor Rekening</p>
              <p style={{ margin: "0 0 12px", fontSize: 16, fontWeight: 800, fontFamily: "monospace" }}>{bca.number || "—"}</p>
              <p style={{ margin: "0 0 4px", fontSize: 12, color: C.muted }}>Atas Nama</p>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>{bca.name || "—"}</p>
            </div>
            <p style={{ fontSize: 12, color: C.muted, marginBottom: 8 }}>Jumlah yang harus ditransfer: <b>{rupiah(total)}</b></p>
          </>)}
          <button disabled={loading} onClick={handleBayar}
            style={{ width: "100%", padding: 13, borderRadius: 10, border: "none", background: loading ? C.line : C.coral, color: loading ? C.muted : "#fff", fontWeight: 700, fontSize: 14, cursor: loading ? "default" : "pointer", transition: "all 0.2s", boxShadow: loading ? "none" : "0 4px 14px rgba(216,90,48,0.35)" }}>
            {loading ? <><RefreshCw size={14} style={{ animation: "spin 1s linear infinite", marginRight: 6 }} /> Memproses...</> : "Saya sudah bayar"}
          </button>
          {loading && <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>}
          <p style={{ fontSize: 11, color: C.muted, margin: "8px 0 0" }}>Admin akan memverifikasi pembayaran kamu</p>
        </div>
      )}
    </div>
  );
}
const inputStyle = { width: "100%", boxSizing: "border-box", padding: "11px 13px", borderRadius: 10, border: `1px solid ${C.line}`, fontSize: 13.5, marginBottom: 10, outline: "none", background: "#fff", color: C.ink };

// ====== SUKSES + TIKET ======
function Sukses({ order, setView }) {
  return (
    <div style={{ maxWidth: 560, margin: "0 auto", padding: 24, textAlign: "center" }}>
      <div style={{ width: 56, height: 56, borderRadius: 999, background: C.greenTint, display: "inline-flex", alignItems: "center", justifyContent: "center", margin: "16px 0 10px" }}><Check size={26} color={C.green} /></div>
      <h1 style={{ fontSize: 22, fontWeight: 800, margin: "0 0 4px" }}>Pembayaran berhasil</h1>
      <p style={{ color: C.muted, fontSize: 13.5, margin: "0 0 22px" }}>Order {order.id} · e-ticket dikirim ke {order.email}</p>
      {(order.tiket||[]).map((t) => <KartuTiket key={t.kode} t={t} />)}
      <button onClick={() => setView({ name: "home" })} style={{ marginTop: 8, padding: "11px 26px", borderRadius: 999, border: `1px solid ${C.line}`, background: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Kembali ke beranda</button>
    </div>
  );
}

function KartuTiket({ t }) {
  const handleDownloadPDF = () => {
    const w = window.open("", "_blank");
    if (!w) { alert("Pop-up diblokir. Izinkan pop-up untuk mengunduh tiket."); return; }
    const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Tiket ${t.kode}</title>
<style>body{font-family:'Plus Jakarta Sans',system-ui,sans-serif;margin:40px;color:#1a1a1a;background:#f5f0eb}*{box-sizing:border-box}
.tiket{max-width:560px;margin:0 auto;border-radius:20px;overflow:hidden;box-shadow:0 8px 40px rgba(0,0,0,.12);background:#fff}
.top{background:linear-gradient(135deg,#4A1B0C,#993C1D,#D85A30);padding:22px 24px;color:#fff;display:flex;justify-content:space-between;align-items:center}
.top h2{font-size:20px;font-weight:900;margin:0;line-height:1.2}
.top .sub{font-size:12px;color:#FED7AA;margin:4px 0 0}
.top .icon{width:48px;height:48px;background:rgba(255,255,255,.15);border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:24px}
.body{padding:22px 24px;display:flex;gap:22px;align-items:center}
.qr-box{flex-shrink:0;border:2px solid #EAE3DA;border-radius:14px;padding:8px;background:#fff}
.info{flex:1;min-width:0}
.info .label{font-size:10px;text-transform:uppercase;letter-spacing:1px;color:#999;font-weight:700;margin:0}
.info .code{font-size:18px;font-weight:900;letter-spacing:1.5px;margin:2px 0 8px;font-family:monospace;color:#D85A30}
.info .hint{font-size:12px;color:#888;margin:0}
.dashed{border-top:2px dashed #EAE3DA}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:18px 24px}
.grid .lbl{font-size:10px;color:#999;text-transform:uppercase;letter-spacing:.5px;font-weight:700;margin:0}
.grid .val{font-size:14px;font-weight:700;margin:2px 0 0;color:#333}
.foot{padding:14px 24px;background:#faf8f5;display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#bbb}
.foot .barcode{font-family:'Libre Barcode 39',monospace;font-size:28px;letter-spacing:2px}
</style></head><body><div class="tiket">
<div class="top"><div><h2>${t.event}</h2><p class="sub">${t.jenis} · ${t.pemilik}</p></div><div class="icon">🎟</div></div>
<div class="body"><div class="qr-box"><svg width="120" height="120"><rect width="120" height="120" fill="#fff"/>${(()=>{let h=0;for(const ch of t.kode)h=(h*31+ch.charCodeAt(0))>>>0;const n=17;let cells=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++){if((x<5&&y<5)||(x>n-6&&y<5)||(x<5&&y>n-6))continue;h=(h*1103515245+12345)>>>0;if((h>>16)%2)cells.push([x,y])}const s=120/n;return cells.map(([x,y])=>`<rect x="${x*s}" y="${y*s}" width="${s}" height="${s}" fill="#231B15"/>`).join("");})()}</svg></div><div class="info"><p class="label">Kode Tiket</p><p class="code">${t.kode}</p><p class="hint">Tunjukkan QR ini di pintu masuk untuk check-in.</p></div></div>
<div class="dashed"></div>
<div class="grid"><div><p class="lbl">Tanggal</p><p class="val">${t.tanggal}</p></div><div><p class="lbl">Jam</p><p class="val">${t.jam}</p></div><div><p class="lbl">Lokasi</p><p class="val">${t.lokasi}</p></div><div><p class="lbl">Jenis Tiket</p><p class="val">${t.jenis}</p></div></div>
<div class="foot"><span>EVENT SPACE</span><span class="barcode">${t.kode.replace(/-/g,"")}</span></div>
</div></body></html>`;
    w.document.write(html);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 500);
  };

  const handleKirimEmail = async () => {
    try {
      const res = await api("/api/email-ticket", { method: "POST", body: JSON.stringify({ kode: t.kode, tiket: t }) });
      if (res.error) { alert("Gagal: " + res.error); return; }
      alert("Tiket berhasil dikirim ke email kamu.");
    } catch { alert("Gagal mengirim email. Coba lagi nanti."); }
  };

  return (
    <div style={{ background: "#fff", borderRadius: 18, overflow: "hidden", marginBottom: 16, boxShadow: "0 4px 24px rgba(0,0,0,0.06)", border: `1px solid ${C.line}` }}>
      <div style={{ background: `linear-gradient(135deg, ${C.coralDeep}, ${C.coralDark}, ${C.coral})`, padding: "20px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <p style={{ margin: 0, fontSize: 17, fontWeight: 900, color: "#fff", lineHeight: 1.2 }}>{t.event}</p>
          <p style={{ margin: "3px 0 0", fontSize: 11.5, color: "#FED7AA", fontWeight: 600 }}>{t.jenis} · {t.pemilik}</p>
        </div>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>🎟️</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "20px 22px" }}>
        <div style={{ flexShrink: 0, border: `2px solid ${C.line}`, borderRadius: 14, padding: 6, background: "#fff" }}>
          <QRCode code={t.kode} size={110} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ margin: 0, fontSize: 10, textTransform: "uppercase", letterSpacing: 1, color: C.muted, fontWeight: 700 }}>Kode Tiket</p>
          <p style={{ margin: "2px 0 6px", fontSize: 17, fontWeight: 900, letterSpacing: 1.5, fontFamily: "monospace", color: C.coral }}>{t.kode}</p>
          <p style={{ margin: 0, fontSize: 11.5, color: C.muted }}>Tunjukkan QR ini di pintu masuk</p>
        </div>
      </div>
      <div style={{ borderTop: `2px dashed ${C.line}`, margin: "0 22px" }} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, padding: "16px 22px" }}>
        <TiketInfo2 l="Tanggal" v={t.tanggal} />
        <TiketInfo2 l="Jam" v={t.jam} />
        <TiketInfo2 l="Lokasi" v={t.lokasi} />
        <TiketInfo2 l="Jenis Tiket" v={t.jenis} />
      </div>
      <div style={{ background: C.paper, padding: "10px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 11, color: "#ccc", fontWeight: 700, letterSpacing: 0.5 }}>EVENT SPACE</span>
        <span style={{ fontSize: 10, color: "#ddd", fontFamily: "monospace", letterSpacing: 3 }}>{t.kode.replace(/-/g, "").slice(0, 12)}</span>
      </div>
      <div style={{ display: "flex", gap: 8, padding: "10px 18px 14px" }}>
        <button onClick={handleDownloadPDF} style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "10px 12px", borderRadius: 10, border: `1px solid ${C.coral}`, background: C.tint, color: C.coralDark, fontWeight: 700, fontSize: 12.5, cursor: "pointer" }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          Download PDF
        </button>
        <button onClick={handleKirimEmail} style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "10px 12px", borderRadius: 10, border: "none", background: C.coral, color: "#fff", fontWeight: 700, fontSize: 12.5, cursor: "pointer" }}>
          <Mail size={14} />
          Kirim ke Email
        </button>
      </div>
    </div>
  );
}
const TiketInfo2 = ({ l, v }) => <div><p style={{ margin: 0, fontSize: 10, color: "#999", textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 700 }}>{l}</p><p style={{ margin: "2px 0 0", fontSize: 13.5, fontWeight: 700, color: C.ink }}>{v}</p></div>;
const TiketInfo = TiketInfo2;

function TiketSaya({ orders, setView }) {
  const semua = orders.flatMap((o) => o.tiket || []);
  return (
    <div style={{ maxWidth: 560, margin: "0 auto", padding: 24 }}>
      <h1 style={{ fontSize: 22, fontWeight: 800, margin: "0 0 16px" }}>Tiket saya</h1>
      {semua.length === 0 ? (
        <div style={{ textAlign: "center", padding: "64px 0", background: "#fff", border: `1px solid ${C.line}`, borderRadius: 16 }}>
          <div style={{ width: 72, height: 72, borderRadius: 999, background: C.tint, display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
            <Ticket size={32} color={C.muted} />
          </div>
          <p style={{ fontWeight: 800, fontSize: 17, margin: "0 0 4px" }}>Belum ada tiket</p>
          <p style={{ color: C.muted, fontSize: 13, margin: "0 0 18px" }}>Tiket yang kamu beli akan muncul di sini.</p>
          <button onClick={() => setView({ name: "home" })} style={{ padding: "11px 24px", borderRadius: 999, border: "none", background: C.coral, color: "#fff", fontWeight: 700, fontSize: 13.5, cursor: "pointer", boxShadow: "0 4px 14px rgba(216,90,48,0.3)" }}>Cari acara</button>
        </div>
      ) : semua.map((t) => <KartuTiket key={t.kode} t={t} />)}
    </div>
  );
}

// ====== LOGIN (Supabase Auth — Email/Password + Google OAuth) ======
function Login({ onLogin }) {
  const [tab, setTab] = useState("masuk");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nama, setNama] = useState("");
  const [konfirmasi, setKonfirmasi] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState("");
  const [city, setCity] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [agreePrivacy, setAgreePrivacy] = useState(false);
  const [recaptchaChecked, setRecaptchaChecked] = useState(false);
  const [showOptional, setShowOptional] = useState(false);
  const [loading, setLoading] = useState(null);
  const [error, setError] = useState("");
  const [sukses, setSukses] = useState("");
  const [showPass, setShowPass] = useState(false);
  const supabase = createClient();

  const reset = () => {
    setEmail(""); setPassword(""); setNama(""); setKonfirmasi("");
    setWhatsapp(""); setBirthDate(""); setGender(""); setCity("");
    setAgreeTerms(false); setAgreePrivacy(false); setRecaptchaChecked(false);
    setShowOptional(false); setError(""); setSukses("");
  };
  const gantiTab = (t) => { setTab(t); reset(); };

  // OAuth redirect listener
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        const u = session.user;
        onLogin({
          provider: u.app_metadata?.provider || "google",
          nama: u.user_metadata?.full_name || u.user_metadata?.name || "",
          email: u.email || "",
          telp: u.user_metadata?.telp || "",
          alamat: u.user_metadata?.city || "",
          whatsapp: u.user_metadata?.whatsapp || "",
          birthDate: u.user_metadata?.birthDate || "",
          gender: u.user_metadata?.gender || "",
          city: u.user_metadata?.city || "",
        });
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  const validate = (isDaftar) => {
    if (isDaftar) {
      if (!nama.trim()) return "Nama lengkap wajib diisi.";
      if (!email.trim()) return "Email wajib diisi.";
      if (!/\S+@\S+\.\S+/.test(email)) return "Format email tidak valid.";
      if (!password) return "Password wajib diisi.";
      if (password.length < 6) return "Password minimal 6 karakter.";
      if (password !== konfirmasi) return "Konfirmasi password tidak cocok.";
      if (!agreeTerms) return "Anda harus menyetujui Syarat & Ketentuan.";
      if (!agreePrivacy) return "Anda harus menyetujui Kebijakan Privasi.";
      if (!recaptchaChecked) return "Centang verifikasi reCAPTCHA.";
      if (whatsapp && !/^\+62\d{8,13}$/.test(whatsapp.trim())) return "Format WhatsApp tidak valid. Gunakan +62xxxxxxxxxx.";
    } else {
      if (!email.trim()) return "Email wajib diisi.";
      if (!/\S+@\S+\.\S+/.test(email)) return "Format email tidak valid.";
      if (!password) return "Password wajib diisi.";
    }
    return null;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(""); setSukses("");
    const errMsg = validate(false);
    if (errMsg) { setError(errMsg); return; }
    setLoading("email");
    const { data, error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (err) {
      setError(err.message === "Invalid login credentials" ? "Email atau password salah." : "Gagal masuk: " + err.message);
      setLoading(null);
      return;
    }
    if (data?.user) {
      const u = data.user;
      onLogin({
        provider: "email",
        nama: u.user_metadata?.full_name || u.user_metadata?.name || "",
        email: u.email || "",
        telp: u.user_metadata?.telp || "",
        alamat: u.user_metadata?.city || "",
        whatsapp: u.user_metadata?.whatsapp || "",
        birthDate: u.user_metadata?.birthDate || "",
        gender: u.user_metadata?.gender || "",
        city: u.user_metadata?.city || "",
      });
    }
  };

  const handleDaftar = async (e) => {
    e.preventDefault();
    setError(""); setSukses("");
    const errMsg = validate(true);
    if (errMsg) { setError(errMsg); return; }
    setLoading("email");
    const { data, error: err } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: nama.trim(),
          whatsapp: whatsapp.trim() || "",
          birthDate: birthDate || "",
          gender: gender || "",
          city: city.trim() || "",
        },
      },
    });
    if (err) { setError("Gagal mendaftar: " + err.message); setLoading(null); return; }
    if (data?.user && !data.session) {
      setSukses("Cek email kamu untuk verifikasi. Setelah verifikasi, silakan login.");
      setLoading(null);
    } else if (data?.user) {
      const u = data.user;
      onLogin({
        provider: "email",
        nama: u.user_metadata?.full_name || nama.trim(),
        email: u.email || "",
        telp: u.user_metadata?.telp || "",
        alamat: u.user_metadata?.city || "",
        whatsapp: whatsapp.trim() || "",
        birthDate: birthDate || "",
        gender: gender || "",
        city: city.trim() || "",
      });
    }
  };

  const handleGoogle = async () => {
    setError(""); setLoading("google");
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (err) { setError("Gagal login: " + err.message); setLoading(null); }
  };

  const handleLupaPassword = async () => {
    if (!email.trim()) { setError("Masukkan email terlebih dahulu."); return; }
    if (!/\S+@\S+\.\S+/.test(email)) { setError("Format email tidak valid."); return; }
    setError(""); setSukses(""); setLoading("email");
    const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/callback`,
    });
    setLoading(null);
    if (err) { setError("Gagal mengirim reset: " + err.message); }
    else { setSukses("Link reset password telah dikirim ke email kamu. Cek inbox dan folder spam."); }
  };

  const isDaftar = tab === "daftar";

  // Shared input style
  const regInputStyle = {
    ...inputStyle,
    marginBottom: 10,
    fontSize: 13,
    padding: "11px 13px",
  };

  return (
    <div style={{ maxWidth: 480, margin: "40px auto", padding: 24 }}>
      <div
        style={{
          background: "#fff",
          border: `1px solid ${C.line}`,
          borderRadius: 20,
          padding: "28px 24px 24px",
          boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
          maxHeight: isDaftar ? "84vh" : "auto",
          overflowY: isDaftar ? "auto" : "visible",
        }}
      >
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 999,
              background: C.tint,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 12,
            }}
          >
            <UserIcon size={22} color={C.coralDark} />
          </div>
          <h1 style={{ fontSize: 18, fontWeight: 800, margin: "0 0 4px" }}>
            {isDaftar ? "Daftar ke Event Space" : "Masuk ke Event Space"}
          </h1>
          <p style={{ fontSize: 12.5, color: C.muted, margin: 0 }}>
            {isDaftar
              ? "Buat akun untuk mulai beli tiket acara favoritmu."
              : "Masuk untuk menyimpan tiket dan data kamu."}
          </p>
        </div>

        {/* Tab switch */}
        <div
          style={{
            display: "flex",
            background: C.paper,
            borderRadius: 10,
            padding: 4,
            marginBottom: 20,
          }}
        >
          <button
            onClick={() => gantiTab("masuk")}
            style={{
              flex: 1,
              padding: "9px 0",
              borderRadius: 8,
              border: "none",
              cursor: "pointer",
              background: tab === "masuk" ? C.coral : "transparent",
              color: tab === "masuk" ? "#fff" : C.muted,
              fontWeight: 700,
              fontSize: 13.5,
              transition: "all 0.2s",
            }}
          >
            Masuk
          </button>
          <button
            onClick={() => gantiTab("daftar")}
            style={{
              flex: 1,
              padding: "9px 0",
              borderRadius: 8,
              border: "none",
              cursor: "pointer",
              background: tab === "daftar" ? C.coral : "transparent",
              color: tab === "daftar" ? "#fff" : C.muted,
              fontWeight: 700,
              fontSize: 13.5,
              transition: "all 0.2s",
            }}
          >
            Daftar
          </button>
        </div>

        {/* Success */}
        {sukses && (
          <div
            style={{
              padding: "10px 14px",
              borderRadius: 10,
              background: C.greenTint,
              color: C.green,
              fontSize: 12.5,
              fontWeight: 600,
              marginBottom: 14,
              textAlign: "center",
            }}
          >
            {sukses}
          </div>
        )}

        {/* Error */}
        {error && (
          <div
            style={{
              padding: "10px 14px",
              borderRadius: 10,
              background: "#FEF2F2",
              color: "#991B1B",
              fontSize: 12.5,
              fontWeight: 600,
              marginBottom: 14,
              textAlign: "center",
            }}
          >
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={isDaftar ? handleDaftar : handleLogin}>
          {/* Nama Lengkap (daftar only) */}
          {isDaftar && (
            <input
              type="text"
              value={nama}
              placeholder="Nama lengkap *"
              onChange={(e) => {
                setNama(e.target.value);
                setError("");
              }}
              style={regInputStyle}
              autoComplete="name"
            />
          )}

          {/* Email */}
          <input
            type="email"
            value={email}
            placeholder={isDaftar ? "Email *" : "Email"}
            onChange={(e) => {
              setEmail(e.target.value);
              setError("");
            }}
            style={regInputStyle}
            autoComplete="email"
          />

          {/* Password */}
          <div style={{ position: "relative", marginBottom: 10 }}>
            <input
              type={showPass ? "text" : "password"}
              value={password}
              placeholder={isDaftar ? "Password * (min. 6 karakter)" : "Password"}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              style={{ ...regInputStyle, marginBottom: 0, paddingRight: 42 }}
              autoComplete={isDaftar ? "new-password" : "current-password"}
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              tabIndex={-1}
              aria-label={showPass ? "Sembunyikan" : "Tampilkan"}
              style={{
                position: "absolute",
                right: 8,
                top: "50%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                cursor: "pointer",
                color: C.muted,
                fontSize: 12,
                padding: 4,
              }}
            >
              {showPass ? "🙈" : "👁"}
            </button>
          </div>

          {/* Konfirmasi Password (daftar only) */}
          {isDaftar && (
            <div style={{ position: "relative", marginBottom: 4 }}>
              <input
                type={showPass ? "text" : "password"}
                value={konfirmasi}
                placeholder="Konfirmasi password *"
                onChange={(e) => {
                  setKonfirmasi(e.target.value);
                  setError("");
                }}
                style={{ ...regInputStyle, paddingRight: 42 }}
                autoComplete="new-password"
              />
            </div>
          )}

          {/* Collapsible Optional Fields (daftar only) */}
          {isDaftar && (
            <>
              {/* Toggle button */}
              <button
                type="button"
                onClick={() => setShowOptional(!showOptional)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "8px 0",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: C.coralDark,
                  fontSize: 12.5,
                  fontWeight: 600,
                  marginBottom: 8,
                }}
              >
                <span
                  style={{
                    display: "inline-flex",
                    transition: "transform 0.2s",
                    transform: showOptional ? "rotate(45deg)" : "rotate(0deg)",
                    fontSize: 16,
                  }}
                >
                  +
                </span>
                Informasi Tambahan (opsional)
              </button>

              {showOptional && (
                <div
                  style={{
                    padding: "4px 0 8px",
                    borderBottom: `1px solid ${C.line}`,
                    marginBottom: 12,
                  }}
                >
                  {/* WhatsApp */}
                  <input
                    type="tel"
                    value={whatsapp}
                    placeholder="WhatsApp (+62xxxxxxxxxxx)"
                    onChange={(e) => {
                      setWhatsapp(e.target.value);
                      setError("");
                    }}
                    style={regInputStyle}
                    autoComplete="tel"
                  />

                  {/* Birth Date */}
                  <div style={{ marginBottom: 10 }}>
                    <label
                      style={{
                        display: "block",
                        fontSize: 12,
                        fontWeight: 600,
                        color: C.muted,
                        marginBottom: 4,
                      }}
                    >
                      Tanggal Lahir
                    </label>
                    <input
                      type="date"
                      value={birthDate}
                      onChange={(e) => {
                        setBirthDate(e.target.value);
                        setError("");
                      }}
                      style={{
                        ...regInputStyle,
                        color: birthDate ? C.ink : C.muted,
                        marginBottom: 0,
                      }}
                    />
                  </div>

                  {/* Gender */}
                  <div style={{ marginBottom: 10 }}>
                    <label
                      style={{
                        display: "block",
                        fontSize: 12,
                        fontWeight: 600,
                        color: C.muted,
                        marginBottom: 4,
                      }}
                    >
                      Jenis Kelamin
                    </label>
                    <select
                      value={gender}
                      onChange={(e) => {
                        setGender(e.target.value);
                        setError("");
                      }}
                      style={{
                        ...regInputStyle,
                        marginBottom: 0,
                        color: gender ? C.ink : C.muted,
                      }}
                    >
                      <option value="">Pilih jenis kelamin</option>
                      <option value="Laki-laki">Laki-laki</option>
                      <option value="Perempuan">Perempuan</option>
                    </select>
                  </div>

                  {/* City */}
                  <input
                    type="text"
                    value={city}
                    placeholder="Kota domisili"
                    onChange={(e) => {
                      setCity(e.target.value);
                      setError("");
                    }}
                    style={{ ...regInputStyle, marginBottom: 0 }}
                    autoComplete="address-level2"
                  />
                </div>
              )}
            </>
          )}

          {/* Terms Checkboxes + reCAPTCHA (daftar only) */}
          {isDaftar && (
            <div style={{ marginBottom: 14 }}>
              {/* Syarat & Ketentuan */}
              <label
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 8,
                  marginBottom: 10,
                  cursor: "pointer",
                  fontSize: 12,
                  color: C.ink,
                }}
              >
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => {
                    setAgreeTerms(e.target.checked);
                    setError("");
                  }}
                  style={{
                    marginTop: 2,
                    accentColor: C.coral,
                    width: 16,
                    height: 16,
                    cursor: "pointer",
                  }}
                />
                <span>
                  Saya menyetujui{" "}
                  <span style={{ color: C.coral, fontWeight: 600, textDecoration: "underline", cursor: "pointer" }}>
                    Syarat & Ketentuan
                  </span>
                </span>
              </label>

              {/* Kebijakan Privasi */}
              <label
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 8,
                  marginBottom: 14,
                  cursor: "pointer",
                  fontSize: 12,
                  color: C.ink,
                }}
              >
                <input
                  type="checkbox"
                  checked={agreePrivacy}
                  onChange={(e) => {
                    setAgreePrivacy(e.target.checked);
                    setError("");
                  }}
                  style={{
                    marginTop: 2,
                    accentColor: C.coral,
                    width: 16,
                    height: 16,
                    cursor: "pointer",
                  }}
                />
                <span>
                  Saya menyetujui{" "}
                  <span style={{ color: C.coral, fontWeight: 600, textDecoration: "underline", cursor: "pointer" }}>
                    Kebijakan Privasi
                  </span>
                </span>
              </label>

              {/* reCAPTCHA Placeholder */}
              <div
                style={{
                  border: `1px solid ${recaptchaChecked ? C.green : C.line}`,
                  borderRadius: 8,
                  padding: "12px 14px",
                  background: recaptchaChecked ? C.greenTint : C.paper,
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  transition: "all 0.2s",
                }}
              >
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    cursor: "pointer",
                    flex: 1,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={recaptchaChecked}
                    onChange={(e) => {
                      setRecaptchaChecked(e.target.checked);
                      setError("");
                    }}
                    style={{
                      accentColor: C.coral,
                      width: 20,
                      height: 20,
                      cursor: "pointer",
                      flexShrink: 0,
                    }}
                  />
                  <span style={{ fontSize: 12, fontWeight: 600, color: recaptchaChecked ? C.green : C.muted }}>
                    {recaptchaChecked ? "✓ Terverifikasi" : "reCAPTCHA — centang untuk verifikasi"}
                  </span>
                </label>
                <span
                  style={{
                    fontSize: 10,
                    color: C.muted,
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                  }}
                >
                  <span style={{ color: C.coral, fontWeight: 700 }}>reCAPTCHA</span>
                </span>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading !== null}
            style={{
              width: "100%",
              padding: "12px",
              borderRadius: 10,
              border: "none",
              background: `linear-gradient(135deg, ${C.coral}, ${C.coralDark})`,
              color: "#fff",
              fontWeight: 700,
              fontSize: 14,
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.75 : 1,
              marginBottom: 8,
              transition: "all 0.2s",
              boxShadow: `0 4px 16px rgba(216,90,48,0.25)`,
            }}
          >
            {loading === "email"
              ? isDaftar
                ? "Mendaftar…"
                : "Masuk…"
              : isDaftar
              ? "Daftar"
              : "Masuk"}
          </button>

          {/* Lupa Password (masuk only) */}
          {!isDaftar && (
            <p style={{ textAlign: "center", margin: "0 0 14px" }}>
              <button
                type="button"
                onClick={handleLupaPassword}
                disabled={loading !== null}
                style={{
                  background: "none",
                  border: "none",
                  color: C.coralDark,
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: "pointer",
                  textDecoration: "underline",
                  padding: 0,
                }}
              >
                Lupa password?
              </button>
            </p>
          )}
        </form>

        {/* Divider */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            marginBottom: 14,
          }}
        >
          <div style={{ flex: 1, height: 1, background: C.line }} />
          <span style={{ fontSize: 12, color: C.muted, fontWeight: 600 }}>
            atau
          </span>
          <div style={{ flex: 1, height: 1, background: C.line }} />
        </div>

        {/* Google OAuth */}
        <button
          onClick={handleGoogle}
          disabled={loading !== null}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            padding: "12px 16px",
            borderRadius: 10,
            border: `1px solid ${C.line}`,
            background: "#fff",
            cursor: loading ? "not-allowed" : "pointer",
            fontSize: 13.5,
            fontWeight: 600,
            color: C.ink,
            opacity: loading === "email" ? 0.5 : 1,
            transition: "all 0.2s",
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          {loading === "google" ? "Menghubungkan…" : "Lanjutkan dengan Google"}
        </button>

        {/* Footer */}
        <p
          style={{
            fontSize: 11,
            color: C.muted,
            marginTop: 14,
            textAlign: "center",
          }}
        >
          {process.env.NEXT_PUBLIC_SUPABASE_URL
            ? "Data kamu aman, tidak dibagikan ke pihak lain."
            : "⚠ Supabase belum dikonfigurasi — login belum aktif."}
        </p>
      </div>
    </div>
  );
}

// ====== AKUN ======
const AkunField = ({ ikon: Ikon, label, value, onChange, placeholder }) => (
  <div style={{ marginBottom: 12 }}>
    <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 5 }}><Ikon size={13} /> {label}</label>
    <input value={value} onChange={onChange} placeholder={placeholder} style={{ ...inputStyle, marginBottom: 0 }} />
  </div>
);
function Akun({ user, simpan, keluar }) {
  const [f, setF] = useState({ nama: user.nama||"", email: user.email||"", telp: user.telp||"", alamat: user.alamat||"" });
  const [saved, setSaved] = useState(false);
  const ubah = (k) => (e) => { setF((prev) => ({ ...prev, [k]: e.target.value })); setSaved(false); };
  return (
    <div style={{ maxWidth: 480, margin: "0 auto", padding: 24 }}>
      <h1 style={{ fontSize: 22, fontWeight: 800, margin: "0 0 6px" }}>Akun saya</h1>
      <p style={{ fontSize: 12.5, color: C.muted, margin: "0 0 16px" }}>Masuk via <b style={{ color: C.ink }}>{user.provider}</b>. Data ini otomatis mengisi checkout.</p>
      <div style={{ background: "#fff", border: `1px solid ${C.line}`, borderRadius: 16, padding: 20 }}>
        <AkunField ikon={UserIcon} label="Nama lengkap" value={f.nama} onChange={ubah("nama")} placeholder="Nama sesuai identitas" />
        <AkunField ikon={Mail} label="Email" value={f.email} onChange={ubah("email")} placeholder="nama@email.com" />
        <AkunField ikon={Phone} label="Nomor telepon" value={f.telp} onChange={ubah("telp")} placeholder="08xxxxxxxxxx" />
        <AkunField ikon={HomeIcon} label="Alamat" value={f.alamat} onChange={ubah("alamat")} placeholder="Jalan, kelurahan, kecamatan, kota" />
        <button onClick={() => { simpan({ ...user, ...f }); setSaved(true); }} style={{ width: "100%", padding: 12, borderRadius: 10, border: "none", background: C.coral, color: "#fff", fontWeight: 700, fontSize: 13.5, cursor: "pointer", marginTop: 4 }}>
          {saved ? "Tersimpan ✓" : "Simpan perubahan"}
        </button>
        <button onClick={keluar} style={{ width: "100%", padding: 11, borderRadius: 10, border: `1px solid ${C.line}`, background: "#fff", color: C.muted, fontWeight: 600, fontSize: 13, cursor: "pointer", marginTop: 8, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}><LogOut size={14} /> Keluar dari akun</button>
      </div>
    </div>
  );
}

// ====== ADMIN ======
function AdminLogin({ onOk }) {
  const [user, setUser] = useState(""); const [pass, setPass] = useState("");
  const [err, setErr] = useState(false); const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);
  const tryLogin = () => {
    if (user.trim() === "admin" && pass === "eventspace2026") {
      saveLocal("admin-key", "vSboAIlepkvHqf6M55Hfysc7X_6FEZ09pQRIL_7Lp-k");
      onOk();
    } else {
      setErr(true);
    }
  };
  return (
    <div style={{ maxWidth: 380, margin: "60px auto", padding: 24 }}>
      <div style={{ background: "#fff", border: `1px solid ${C.line}`, borderRadius: 16, padding: 26, textAlign: "center" }}>
        <div style={{ width: 48, height: 48, borderRadius: 999, background: C.tint, display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}><Lock size={22} color={C.coralDark} /></div>
        <h1 style={{ fontSize: 18, fontWeight: 800, margin: "0 0 4px" }}>Area pengelola</h1>
        <p style={{ fontSize: 12.5, color: C.muted, margin: "0 0 18px" }}>Masuk dengan akun admin.</p>
        <input type="text" value={user} onChange={(e) => { setUser(e.target.value); setErr(false); }} placeholder="Username" style={inputStyle} />
        <div style={{ position: "relative" }}>
          <input type={show ? "text" : "password"} value={pass} onChange={(e) => { setPass(e.target.value); setErr(false); }} placeholder="Password" style={{ ...inputStyle, paddingRight: 42 }}
            onKeyDown={(e) => e.key === "Enter" && tryLogin()} />
          <button type="button" onClick={() => setShow(!show)} tabIndex={-1}
            style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: C.muted, fontSize: 12, padding: 4 }}>
            {show ? "🙈" : "👁"}
          </button>
        </div>
        {err && <p style={{ fontSize: 12, color: "#A32D2D", margin: "0 0 10px" }}>Username atau password salah.</p>}
        <button onClick={tryLogin} disabled={loading} style={{ width: "100%", padding: 12, borderRadius: 10, border: "none", background: C.coral, color: "#fff", fontWeight: 700, fontSize: 13.5, cursor: "pointer" }}>
          Masuk
        </button>
      </div>
    </div>
  );
}

function Admin({ keluar }) {
  const [tab, setTab] = useState("dashboard");
  const [data, setData] = useState(null); const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ nama:"", kategori:"Musik", tanggal:"", jam:"", lokasi:"", kota:"Bekasi", deskripsi:"", tiketNama:"Reguler", tiketHarga:"", tiketKuota:"" });
  const adminKey = typeof window !== "undefined" ? loadLocal("admin-key") : "";

  const reload = async () => {
    setLoading(true);
    try {
      const key = loadLocal("admin-key") || "";
      const d = await api("/api/admin", { headers: { "x-admin-key": key } });
      setData(d);
    } catch {}
    setLoading(false);
  };
  useEffect(() => { reload(); }, []);

  const tambahEvent = async () => {
    if (!form.nama || !form.tanggal || !form.lokasi) return;
    const key = loadLocal("admin-key") || "";
    await api("/api/events", { method: "POST", headers: { "x-admin-key": key }, body: JSON.stringify(form) });
    setForm({ nama:"", kategori:"Musik", tanggal:"", jam:"", lokasi:"", kota:"Bekasi", deskripsi:"", tiketNama:"Reguler", tiketHarga:"", tiketKuota:"" });
    reload();
  };
  const hapusEvent = async (id) => {
    const key = loadLocal("admin-key") || "";
    await api("/api/events", { method: "DELETE", headers: { "x-admin-key": key }, body: JSON.stringify({ id }) });
    reload();
  };

  if (loading) return <div style={{ maxWidth: 900, margin: "40px auto", padding: 24, color: C.muted }}>Memuat dashboard…</div>;
  if (!data?.stats) return <div style={{ maxWidth: 900, margin: "40px auto", padding: 24, color: C.muted }}>Gagal memuat. Cek API key.</div>;

  const { stats, events, orders, users } = data;
  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0, display: "flex", alignItems: "center", gap: 10 }}><LayoutDashboard size={22} color={C.coralDark} /> Panel pengelola</h1>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={reload} style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 999, border: `1px solid ${C.line}`, background: "#fff", fontSize: 12.5, cursor: "pointer", color: C.muted }}><RefreshCw size={14} /> Refresh</button>
          <button onClick={keluar} style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 999, border: `1px solid ${C.line}`, background: "#fff", fontSize: 12.5, cursor: "pointer", color: C.muted }}><LogOut size={14} /> Keluar</button>
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
        {[["dashboard","Ringkasan"],["events","Kelola event"],["orders","Pesanan"],["users","Pengguna"]].map(([k,l]) => (
          <button key={k} onClick={() => setTab(k)} style={{ padding: "8px 18px", borderRadius: 999, fontSize: 13, fontWeight: 600, cursor: "pointer",
            border: tab===k ? "none" : `1px solid ${C.line}`, background: tab===k ? C.coralDeep : "#fff", color: tab===k ? "#fff" : C.muted }}>{l}</button>
        ))}
      </div>
      {tab === "dashboard" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12 }}>
          <StatCard l="Total pendapatan" v={rupiah(stats.pendapatan)} />
          <StatCard l="Tiket terjual" v={stats.tiketTerjual} />
          <StatCard l="Jumlah pesanan" v={stats.totalPesanan} />
          <StatCard l="Event aktif" v={stats.eventAktif} />
          <StatCard l="Pengguna terdaftar" v={stats.totalUser} />
        </div>
      )}
      {tab === "events" && (<>
        <div style={{ background: "#fff", border: `1px solid ${C.line}`, borderRadius: 14, padding: 18, marginBottom: 16 }}>
          <p style={{ margin: "0 0 10px", fontWeight: 700, fontSize: 14 }}>Buat event baru</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10 }}>
            <input value={form.nama} onChange={(e) => setForm({...form, nama: e.target.value})} placeholder="Nama event" style={{ ...inputStyle, marginBottom: 0 }} />
            <select value={form.kategori} onChange={(e) => setForm({...form, kategori: e.target.value})} style={{ ...inputStyle, marginBottom: 0 }}>
              {Object.keys(KATEGORI_ICON).map((k) => <option key={k}>{k}</option>)}</select>
            <input value={form.tanggal} onChange={(e) => setForm({...form, tanggal: e.target.value})} placeholder="Tanggal (Sab, 10 Okt 2026)" style={{ ...inputStyle, marginBottom: 0 }} />
            <input value={form.jam} onChange={(e) => setForm({...form, jam: e.target.value})} placeholder="Jam (19.00 WIB)" style={{ ...inputStyle, marginBottom: 0 }} />
            <input value={form.lokasi} onChange={(e) => setForm({...form, lokasi: e.target.value})} placeholder="Lokasi / venue" style={{ ...inputStyle, marginBottom: 0 }} />
            <input value={form.kota} onChange={(e) => setForm({...form, kota: e.target.value})} placeholder="Kota" style={{ ...inputStyle, marginBottom: 0 }} />
            <input value={form.tiketNama} onChange={(e) => setForm({...form, tiketNama: e.target.value})} placeholder="Nama tiket" style={{ ...inputStyle, marginBottom: 0 }} />
            <input value={form.tiketHarga} onChange={(e) => setForm({...form, tiketHarga: e.target.value})} placeholder="Harga (0 = gratis)" style={{ ...inputStyle, marginBottom: 0 }} />
            <input value={form.tiketKuota} onChange={(e) => setForm({...form, tiketKuota: e.target.value})} placeholder="Kuota tiket" style={{ ...inputStyle, marginBottom: 0 }} />
          </div>
          <textarea value={form.deskripsi} onChange={(e) => setForm({...form, deskripsi: e.target.value})} placeholder="Deskripsi singkat" rows={2} style={{ ...inputStyle, marginTop: 10, resize: "vertical" }} />
          <button onClick={tambahEvent} style={{ padding: "11px 22px", borderRadius: 10, border: "none", background: C.coral, color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Simpan event</button>
        </div>
        {events.map((ev) => (
          <div key={ev.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#fff", border: `1px solid ${C.line}`, borderRadius: 12, padding: "12px 16px", marginBottom: 8 }}>
            <div><p style={{ margin: 0, fontSize: 13.5, fontWeight: 700 }}>{ev.nama}</p><p style={{ margin: 0, fontSize: 12, color: C.muted }}>{ev.kategori} · {ev.tanggal} · {ev.lokasi}</p></div>
            <button onClick={() => hapusEvent(ev.id)} aria-label="Hapus" style={{ background: "none", border: "none", cursor: "pointer", color: C.muted }}><Trash2 size={16} /></button>
          </div>
        ))}
      </>)}
      {tab === "orders" && (
        orders.length === 0 ? <p style={{ color: C.muted }}>Belum ada pesanan.</p>
        : orders.map((o) => (
          <div key={o.id} style={{ background: "#fff", border: `1px solid ${C.line}`, borderRadius: 12, padding: "13px 16px", marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <div><p style={{ margin: 0, fontSize: 13.5, fontWeight: 700 }}>{o.id} — {o.nama}</p><p style={{ margin: 0, fontSize: 12, color: C.muted }}>{(o.items||[]).map((i) => `${i.event} (${i.jenis} ×${i.qty})`).join(", ")} · {o.metode} · {o.waktu}</p></div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 11.5, fontWeight: 700, padding: "4px 12px", borderRadius: 999, background: C.greenTint, color: C.green }}>{o.status}</span>
              <span style={{ fontSize: 14, fontWeight: 800 }}>{rupiah(o.total)}</span>
            </div>
          </div>
        ))
      )}
      {tab === "users" && (
        (users||[]).length === 0 ? <p style={{ color: C.muted }}>Belum ada pengguna terdaftar.</p>
        : (users||[]).map((u, i) => (
          <div key={i} style={{ background: "#fff", border: `1px solid ${C.line}`, borderRadius: 12, padding: "12px 16px", marginBottom: 8 }}>
            <p style={{ margin: 0, fontSize: 13.5, fontWeight: 700 }}>{u.nama || "(belum diisi)"}</p>
            <p style={{ margin: 0, fontSize: 12, color: C.muted }}>{u.email} · {u.telp || "-"} · via {u.provider}</p>
          </div>
        ))
      )}
    </div>
  );
}
const StatCard = ({ l, v }) => (
  <div style={{ background: "#fff", border: `1px solid ${C.line}`, borderRadius: 14, padding: "16px 18px" }}>
    <p style={{ margin: 0, fontSize: 12, color: C.muted }}>{l}</p><p style={{ margin: "4px 0 0", fontSize: 21, fontWeight: 800 }}>{v}</p>
  </div>
);

// ====== ADMIN REDIRECT ======
function AdminRedirect({ setView }) {
  useEffect(() => {
    window.location.href = "/admin";
  }, []);
  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: C.paper }}>
      <p style={{ color: C.muted, fontSize: 14 }}>Mengarahkan ke panel admin…</p>
    </div>
  );
}

// ====== AI ASSISTANT ======
function AiAssistant({ open, setOpen }) {
  const [msgs, setMsgs] = useState([{ role: "assistant", content: "Halo! Aku asisten Event Space. Tanyakan apa saja — acara akhir pekan, event gratis, cara beli tiket, atau rekomendasi sesuai minatmu." }]);
  const [input, setInput] = useState(""); const [busy, setBusy] = useState(false);
  const boxRef = useRef(null);
  useEffect(() => { boxRef.current?.scrollTo(0, boxRef.current.scrollHeight); }, [msgs, open]);
  const kirim = async () => {
    if (!input.trim() || busy) return;
    const baru = [...msgs, { role: "user", content: input.trim() }];
    setMsgs(baru); setInput(""); setBusy(true);
    try {
      const data = await api("/api/chat", {
        method: "POST",
        body: JSON.stringify({ messages: baru.map((m) => ({ role: m.role, content: m.content })) }),
      });
      const teks = (data.content || []).filter((c) => c.type === "text").map((c) => c.text).join("\n") || "Maaf, coba lagi nanti.";
      setMsgs((p) => [...p, { role: "assistant", content: teks }]);
    } catch { setMsgs((p) => [...p, { role: "assistant", content: "Koneksi gagal. Coba lagi." }]); }
    setBusy(false);
  };
  return (<>
    <button onClick={() => setOpen(!open)} aria-label="Asisten AI" style={{ position: "fixed", bottom: 22, right: 22, zIndex: 50, width: 54, height: 54, borderRadius: 999, border: "none", background: C.coralDeep, color: "#FAECE7", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 16px rgba(74,27,12,0.3)" }}>
      {open ? <X size={22} /> : <Sparkles size={22} />}
    </button>
    {open && (
      <div style={{ position: "fixed", bottom: 88, right: 22, zIndex: 50, width: 340, maxWidth: "calc(100vw - 44px)", background: "#fff", border: `1px solid ${C.line}`, borderRadius: 18, boxShadow: "0 8px 32px rgba(35,27,21,0.16)", display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div style={{ background: C.coralDeep, padding: "13px 16px", display: "flex", alignItems: "center", gap: 8 }}>
          <Sparkles size={16} color="#F0997B" /><span style={{ fontSize: 13.5, fontWeight: 700, color: "#FAECE7" }}>Tanya Event Space</span>
        </div>
        <div ref={boxRef} style={{ height: 300, overflowY: "auto", padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
          {msgs.map((m, i) => (
            <div key={i} style={{ alignSelf: m.role === "user" ? "flex-end" : "flex-start", maxWidth: "85%", padding: "9px 13px", borderRadius: 14, fontSize: 13, lineHeight: 1.55, whiteSpace: "pre-wrap",
              background: m.role === "user" ? C.coral : C.paper, color: m.role === "user" ? "#fff" : C.ink,
              borderBottomRightRadius: m.role === "user" ? 4 : 14, borderBottomLeftRadius: m.role === "user" ? 14 : 4 }}>{m.content}</div>
          ))}
          {busy && <div style={{ alignSelf: "flex-start", padding: "9px 13px", borderRadius: 14, background: C.paper, fontSize: 13, color: C.muted }}>Mengetik…</div>}
        </div>
        <div style={{ display: "flex", gap: 8, padding: 12, borderTop: `1px solid ${C.line}` }}>
          <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && kirim()} placeholder="Tanya soal event…"
            style={{ flex: 1, padding: "10px 13px", borderRadius: 999, border: `1px solid ${C.line}`, fontSize: 13, outline: "none", background: C.paper, color: C.ink }} />
          <button onClick={kirim} disabled={busy} aria-label="Kirim" style={{ width: 40, height: 40, borderRadius: 999, border: "none", background: C.coral, color: "#fff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><Send size={16} /></button>
        </div>
      </div>
    )}
  </>);
}
