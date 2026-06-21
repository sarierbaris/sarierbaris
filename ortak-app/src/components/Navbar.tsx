"use client";
import Link from "next/link";
import { useStore } from "@/store/useStore";
import Avatar from "./Avatar";

export default function Navbar() {
  const { currentUser, logout } = useStore();

  return (
    <nav className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur sticky top-0 z-40">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="font-bold text-xl text-white tracking-tight">
          ortak<span className="text-violet-500">.</span>
        </Link>

        {currentUser && (
          <div className="flex items-center gap-4">
            <Link href="/create" className="bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold px-4 py-1.5 rounded-lg transition">
              + Oda Aç
            </Link>
            <div className="flex items-center gap-2 group relative cursor-pointer" onClick={logout}>
              <Avatar initials={currentUser.avatar} size="sm" />
              <span className="text-sm text-zinc-300 hidden sm:block">{currentUser.name}</span>
              <span className="text-zinc-600 text-xs hidden group-hover:block absolute right-0 top-full mt-1 bg-zinc-800 px-2 py-1 rounded whitespace-nowrap">Çıkış yap</span>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
