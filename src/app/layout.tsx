import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kilnhouse — Craft Beer in a Can · Bengaluru",
  description:
    "Six small-batch Bengaluru craft beers. One flying aluminium can. Scroll-driven 3D tasting experience and six-pack builder.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Anybody:wdth,wght@75..150,400..900&family=Big+Shoulders+Display:wght@800;900&family=Fraunces:ital,wght@0,400..700;1,400..700&family=Fredoka:wght@500;600;700&family=Instrument+Serif:ital@0;1&family=Inter+Tight:wght@400;500;600;700&family=Sedgwick+Ave+Display&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
