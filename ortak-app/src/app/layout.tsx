import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import LoginGate from "@/components/LoginGate";

export const metadata: Metadata = {
  title: "Ortak — Startup Ortaklık Platformu",
  description: "Fikrin var, ekibin yok. Ortakla.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className="h-full">
      <body className="min-h-full flex flex-col">
        <LoginGate />
        <Navbar />
        <main className="flex-1">{children}</main>
      </body>
    </html>
  );
}
