"use client";

import React, { useState, useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  LayoutDashboard, Calendar, Ticket, Users, CreditCard,
  QrCode, BarChart3, Settings, Bell, Search, Menu, X,
  ChevronLeft, LogOut, Star, Award, Tag
} from "lucide-react";

// ─── Color Constants ───
const C = {
  coral: "#D85A30", coralDark: "#993C1D", coralDeep: "#4A1B0C",
  tint: "#FAECE7", ink: "#231B15", muted: "#8A7C70",
  paper: "#FAF8F5", line: "#EAE3DA",
};

const SIDEBAR_BG = "#1C1612";
const SIDEBAR_HOVER = "#2A221E";
const SIDEBAR_TEXT = "#9E8E82";
const SIDEBAR_TEXT_ACTIVE = "#F5E6DF";
const SIDEBAR_BORDER = "#312822";
const SIDEBAR_WIDTH = 240;

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, path: "/admin" },
  { id: "events", label: "Event", icon: Calendar, path: "/admin?tab=events" },
  { id: "tickets", label: "Tiket", icon: Ticket, path: "/admin?tab=tickets" },
  { id: "peserta", label: "Peserta", icon: Users, path: "/admin?tab=peserta" },
  { id: "pembayaran", label: "Pembayaran", icon: CreditCard, path: "/admin?tab=pembayaran" },
  { id: "checkin", label: "Check-in", icon: QrCode, path: "/admin?tab=checkin" },
  { id: "laporan", label: "Laporan", icon: BarChart3, path: "/admin?tab=laporan" },
  { id: "pengaturan", label: "Pengaturan", icon: Settings, path: "/admin?tab=pengaturan" },
  { id: "ulasan", label: "Ulasan", icon: Star, path: "/admin?tab=ulasan" },
  { id: "sertifikat", label: "Sertifikat", icon: Award, path: "/admin?tab=sertifikat" },
  { id: "notifikasi", label: "Notifikasi", icon: Bell, path: "/admin?tab=notifikasi" },
];

function getActiveTab(pathname, searchParams) {
  if (pathname === "/admin") {
    const tab = searchParams.get("tab");
    if (tab && NAV_ITEMS.find((n) => n.id === tab)) return tab;
    return "dashboard";
  }
  return null;
}

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = getActiveTab(pathname, searchParams);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [notifications] = useState(3); // simulated notification count

  // Close mobile sidebar on route change
  useEffect(() => { setMobileOpen(false); }, [pathname, searchParams]);

  // Don't render sidebar on non-admin sub-routes if needed (like /admin/scan)
  // But for this app, the layout wraps all /admin/* including the main page.

  const navigate = (path) => {
    router.push(path);
  };

  const handleLogout = () => {
    try { localStorage.removeItem("es-admin-auth"); } catch {}
    try { localStorage.removeItem("es-admin-key"); } catch {}
    router.push("/admin");
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#F5F4F2" }}>
      {/* ── Mobile overlay ── */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{
            position: "fixed", inset: 0, zIndex: 90,
            background: "rgba(0,0,0,0.5)", backdropFilter: "blur(2px)",
          }}
        />
      )}

      {/* ═══════════════ SIDEBAR ═══════════════ */}
      <aside
        style={{
          width: collapsed ? 64 : SIDEBAR_WIDTH,
          minHeight: "100vh",
          background: SIDEBAR_BG,
          borderRight: `1px solid ${SIDEBAR_BORDER}`,
          display: "flex", flexDirection: "column",
          position: "fixed", top: 0, bottom: 0, zIndex: 100,
          transform: mobileOpen ? "translateX(0)" : "translateX(-100%)",
          transition: "transform 0.25s cubic-bezier(0.4,0,0.2,1), width 0.25s cubic-bezier(0.4,0,0.2,1)",
          overflow: "hidden",
        }}
        className="admin-sidebar"
      >
        {/* Logo */}
        <div
          style={{
            padding: collapsed ? "18px 0" : "20px 20px 16px",
            borderBottom: `1px solid ${SIDEBAR_BORDER}`,
            textAlign: collapsed ? "center" : "left",
            display: "flex", alignItems: "center",
            justifyContent: collapsed ? "center" : "flex-start",
            gap: collapsed ? 0 : 10,
          }}
        >
          <div
            style={{
              width: 36, height: 36, borderRadius: 10,
              background: `linear-gradient(135deg, ${C.coral}, ${C.coralDark})`,
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0,
              boxShadow: `0 4px 16px rgba(216,90,48,0.3)`,
            }}
          >
            <LayoutDashboard size={18} color="#fff" />
          </div>
          {!collapsed && (
            <div>
              <h1 style={{ margin: 0, fontSize: 18, fontWeight: 800, letterSpacing: "-0.5px" }}>
                <span style={{ color: C.coral }}>event</span>
                <span style={{ color: SIDEBAR_TEXT_ACTIVE }}> space</span>
              </h1>
              <p style={{ margin: "2px 0 0", fontSize: 10.5, color: "#5A4E44", fontWeight: 500 }}>
                Admin Panel
              </p>
            </div>
          )}
        </div>

        {/* Nav Items */}
        <nav
          style={{
            flex: 1, padding: "10px 8px",
            display: "flex", flexDirection: "column", gap: 1,
            overflowY: "auto",
          }}
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { navigate(item.path); setMobileOpen(false); }}
                title={collapsed ? item.label : undefined}
                style={{
                  display: "flex", alignItems: "center", gap: collapsed ? 0 : 11,
                  padding: collapsed ? "11px 0" : "10px 13px",
                  borderRadius: 9,
                  border: "none",
                  background: active ? C.coralDeep : "transparent",
                  color: active ? SIDEBAR_TEXT_ACTIVE : SIDEBAR_TEXT,
                  fontSize: 13, fontWeight: active ? 700 : 500,
                  cursor: "pointer", width: "100%",
                  justifyContent: collapsed ? "center" : "flex-start",
                  transition: "all 0.15s",
                  position: "relative",
                }}
                onMouseEnter={(e) => {
                  if (!active) {
                    e.currentTarget.style.background = SIDEBAR_HOVER;
                    e.currentTarget.style.color = "#D5C5B8";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!active) {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.color = SIDEBAR_TEXT;
                  }
                }}
              >
                <Icon size={collapsed ? 19 : 17} />
                {!collapsed && <span>{item.label}</span>}
                {/* Active indicator bar */}
                {active && !collapsed && (
                  <div style={{
                    position: "absolute", right: 0, top: "50%", transform: "translateY(-50%)",
                    width: 3, height: 22, borderRadius: "2px 0 0 2px",
                    background: C.coral,
                  }} />
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div style={{ padding: "8px", borderTop: `1px solid ${SIDEBAR_BORDER}` }}>
          <button
            onClick={() => setCollapsed(!collapsed)}
            title={collapsed ? "Perluas sidebar" : "Perkecil sidebar"}
            style={{
              display: "flex", alignItems: "center", justifyContent: "center",
              width: "100%", padding: "8px 0", borderRadius: 8,
              background: "transparent", border: "none", color: SIDEBAR_TEXT,
              cursor: "pointer", transition: "color 0.15s",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.color = "#D5C5B8"; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = SIDEBAR_TEXT; }}
          >
            <ChevronLeft
              size={17}
              style={{
                transform: collapsed ? "rotate(180deg)" : "rotate(0deg)",
                transition: "transform 0.25s",
              }}
            />
          </button>
          <button
            onClick={handleLogout}
            title="Keluar"
            style={{
              display: "flex", alignItems: "center", gap: collapsed ? 0 : 10,
              width: "100%", padding: collapsed ? "9px 0" : "9px 13px", borderRadius: 8,
              background: "transparent", border: "none", color: "#7A6050",
              fontSize: 12.5, cursor: "pointer",
              justifyContent: collapsed ? "center" : "flex-start",
              transition: "color 0.15s",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.color = "#E07050"; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = "#7A6050"; }}
          >
            <LogOut size={16} />
            {!collapsed && "Keluar"}
          </button>
        </div>
      </aside>

      {/* ═══════════════ MAIN AREA ═══════════════ */}
      <div
        style={{
          flex: 1,
          marginLeft: collapsed ? 64 : SIDEBAR_WIDTH,
          transition: "margin-left 0.25s cubic-bezier(0.4,0,0.2,1)",
          display: "flex", flexDirection: "column",
          minHeight: "100vh",
        }}
      >
        {/* ── Top Header Bar ── */}
        <header
          style={{
            background: "#fff",
            borderBottom: `1px solid ${C.line}`,
            padding: "12px 24px",
            display: "flex", alignItems: "center", justifyContent: "space-between",
            position: "sticky", top: 0, zIndex: 40,
            gap: 16,
          }}
        >
          {/* Left: Mobile menu + Page title */}
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              onClick={() => setMobileOpen(true)}
              style={{
                display: "flex", background: "none", border: "none",
                cursor: "pointer", color: C.ink, padding: 4,
              }}
              className="md-hidden"
            >
              <Menu size={20} />
            </button>
            <div>
              <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: C.ink }}>
                {NAV_ITEMS.find((n) => n.id === activeTab)?.label || "Admin"}
              </h2>
              <p style={{ margin: 0, fontSize: 11, color: C.muted }}>
                {activeTab === "dashboard" && "Ringkasan performa platform"}
                {activeTab === "events" && "Kelola event dan tiket"}
                {activeTab === "tickets" && "Manajemen tiket per event"}
                {activeTab === "peserta" && "Data peserta dan kehadiran"}
                {activeTab === "pembayaran" && "Pantau semua transaksi"}
                {activeTab === "checkin" && "Check-in peserta event"}
                {activeTab === "laporan" && "Laporan dan analitik"}
                {activeTab === "pengaturan" && "Konfigurasi sistem"}
                {activeTab === "ulasan" && "Ulasan dan rating dari pengguna"}
              </p>
            </div>
          </div>

          {/* Right: Search + Notifications + Avatar */}
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {/* Search */}
            <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
              <Search
                size={15}
                color={C.muted}
                style={{ position: "absolute", left: 12, pointerEvents: "none", zIndex: 1 }}
              />
              <input
                type="text"
                placeholder="Cari..."
                style={{
                  width: 200, padding: "8px 12px 8px 36px",
                  borderRadius: 8, border: `1px solid ${C.line}`,
                  background: C.paper, fontSize: 12.5, outline: "none",
                  color: C.ink, fontFamily: "inherit",
                  transition: "border-color 0.15s",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = C.coral;
                  e.currentTarget.style.width = "260px";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = C.line;
                  e.currentTarget.style.width = "200px";
                }}
              />
            </div>

            {/* Notification Bell */}
            <button
              style={{
                width: 36, height: 36, borderRadius: 9,
                border: `1px solid ${C.line}`, background: "#fff",
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: "pointer", position: "relative", color: C.muted,
                transition: "all 0.15s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = C.coral;
                e.currentTarget.style.color = C.coral;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = C.line;
                e.currentTarget.style.color = C.muted;
              }}
            >
              <Bell size={17} />
              {notifications > 0 && (
                <span
                  style={{
                    position: "absolute", top: -4, right: -4,
                    width: 18, height: 18, borderRadius: 999,
                    background: C.coral, color: "#fff",
                    fontSize: 10, fontWeight: 800,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    boxShadow: "0 2px 6px rgba(216,90,48,0.3)",
                  }}
                >
                  {notifications}
                </span>
              )}
            </button>

            {/* Admin Avatar */}
            <div style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
              <div
                style={{
                  width: 34, height: 34, borderRadius: 10,
                  background: `linear-gradient(135deg, ${C.coral}, ${C.coralDark})`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: `0 2px 8px rgba(216,90,48,0.25)`,
                }}
              >
                <span style={{ color: "#fff", fontSize: 12.5, fontWeight: 800 }}>A</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.2 }}>
                <span style={{ fontSize: 12.5, fontWeight: 700, color: C.ink }}>Admin</span>
                <span style={{ fontSize: 10.5, color: C.muted }}>Super Admin</span>
              </div>
            </div>
          </div>
        </header>

        {/* ── Page Content ── */}
        <main style={{ flex: 1, padding: 24 }}>
          {children}
        </main>
      </div>

      {/* ── Mobile responsive styles ── */}
      <style jsx global>{`
        @media (min-width: 768px) {
          .admin-sidebar {
            transform: translateX(0) !important;
          }
        }
        @media (max-width: 767px) {
          .md-hidden { display: flex !important; }
          /* Content area full width on mobile */
          main { padding: 12px !important; }
          /* Tables scrollable */
          table { font-size: 10px !important; }
          th, td { padding: 6px 4px !important; white-space: nowrap; }
          /* Stat cards stack */
          body [style*="minmax(200px"] { grid-template-columns: 1fr 1fr !important; }
          body [style*="minmax(170px"] { grid-template-columns: 1fr 1fr !important; }
          /* Form grids single column */
          body [style*="minmax(220px"] { grid-template-columns: 1fr !important; }
          /* Sidebar padding */
          .admin-sidebar nav { padding: 6px 4px !important; }
        }
        @media (max-width: 480px) {
          body [style*="minmax(200px"], body [style*="minmax(170px"] { grid-template-columns: 1fr !important; }
          header { padding: 10px 12px !important; }
        }
      `}</style>
    </div>
  );
}
