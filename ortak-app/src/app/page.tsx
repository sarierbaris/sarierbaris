"use client";
import { useState } from "react";
import { useStore } from "@/store/useStore";
import RoomCard from "@/components/RoomCard";
import { LotRole } from "@/types";

const ROLES: LotRole[] = ["Yazılımcı", "Tasarımcı", "Pazarlama", "Finans", "Hukuk", "Diğer"];

export default function Home() {
  const rooms = useStore((s) => s.rooms);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("");

  const filtered = rooms.filter((r) => {
    const matchSearch =
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.pitch.toLowerCase().includes(search.toLowerCase()) ||
      r.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()));
    const matchRole =
      !roleFilter ||
      r.lots.some(
        (l) => l.role === roleFilter && (l.status === "open" || l.status === "reopened")
      );
    return matchSearch && matchRole;
  });

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Açık Odalar</h1>
        <p className="text-zinc-400">Bir fikre ortak ol, ya da kendi fikrini başlat.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          className="flex-1 bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition"
          placeholder="Fikir, alan veya etiket ara..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-2.5 text-zinc-300 focus:outline-none focus:border-violet-500 transition"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="">Tüm roller</option>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r} arıyor
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-zinc-500">
          <p className="text-lg mb-2">Hiç oda bulunamadı.</p>
          <p className="text-sm">İlk odayı sen aç!</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((room) => (
            <RoomCard key={room.id} room={room} />
          ))}
        </div>
      )}
    </div>
  );
}
