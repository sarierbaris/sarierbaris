"use client";
import Link from "next/link";
import { Room } from "@/types";
import { useStore } from "@/store/useStore";
import Avatar from "./Avatar";

export default function RoomCard({ room }: { room: Room }) {
  const users = useStore((s) => s.users);
  const owner = users.find((u) => u.id === room.ownerId);
  const openLots = room.lots.filter((l) => l.status === "open" || l.status === "reopened");
  const filledLots = room.lots.filter((l) => l.status === "filled");
  const totalPeople = filledLots.length + 1;
  const equityShare = Math.floor(100 / (totalPeople + openLots.length));

  const timeAgo = (iso: string) => {
    const diff = Date.now() - new Date(iso).getTime();
    const days = Math.floor(diff / 86400000);
    if (days === 0) return "bugün";
    if (days === 1) return "1 gün önce";
    return `${days} gün önce`;
  };

  return (
    <Link href={`/room/${room.id}`}>
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 hover:border-violet-600 transition-all hover:shadow-lg hover:shadow-violet-900/20 cursor-pointer group">
        <div className="flex items-start justify-between gap-3 mb-3">
          <h3 className="font-semibold text-white group-hover:text-violet-300 transition text-lg leading-snug">{room.title}</h3>
          <span className="text-xs text-zinc-500 whitespace-nowrap mt-1">{timeAgo(room.createdAt)}</span>
        </div>

        <p className="text-zinc-400 text-sm line-clamp-2 mb-4">{room.pitch}</p>

        {room.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {room.tags.map((t) => (
              <span key={t} className="text-xs bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded-full">{t}</span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {owner && <Avatar initials={owner.avatar} size="sm" />}
            <span className="text-sm text-zinc-400">{owner?.name}</span>
          </div>

          <div className="flex items-center gap-3 text-xs text-zinc-500">
            {openLots.length > 0 && (
              <span className="bg-emerald-900/40 text-emerald-400 border border-emerald-800 px-2 py-0.5 rounded-full font-medium">
                {openLots.length} açık lot
              </span>
            )}
            <span>{totalPeople} kişi · ~%{equityShare} pay</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
