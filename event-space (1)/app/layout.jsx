import "./globals.css";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Event Space — Temukan acara seru di sekitarmu",
  description: "Platform ticketing event Indonesia. Konser, workshop, meetup — gratis maupun berbayar.",
  manifest: "/manifest.json",
  themeColor: "#D85A30",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Event Space" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/icon-192.png" />
        <meta name="mobile-web-app-capable" content="yes" />
      </head>
      <body>{children}</body>
    </html>
  );
}
