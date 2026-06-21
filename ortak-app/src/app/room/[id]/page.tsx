"use client";
import { useState, useRef, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/store/useStore";
import Avatar from "@/components/Avatar";
import { LotRole, Lot, Application } from "@/types";

const ROLES: LotRole[] = ["Yazılımcı", "Tasarımcı", "Pazarlama", "Finans", "Hukuk", "Diğer"];

const LOT_STATUS_LABEL: Record<string, string> = {
  open: "Açık",
  pending: "İnceleniyor",
  filled: "Dolu",
  reopened: "Yeniden Açık",
};

const LOT_STATUS_COLOR: Record<string, string> = {
  open: "bg-emerald-900/40 text-emerald-400 border-emerald-800",
  pending: "bg-amber-900/40 text-amber-400 border-amber-800",
  filled: "bg-blue-900/40 text-blue-400 border-blue-800",
  reopened: "bg-orange-900/40 text-orange-400 border-orange-800",
};

const MS_STATUS_COLOR: Record<string, string> = {
  todo: "bg-zinc-800 text-zinc-400",
  in_progress: "bg-amber-900/40 text-amber-400",
  done: "bg-emerald-900/40 text-emerald-400",
};

const MS_STATUS_LABEL: Record<string, string> = {
  todo: "Yapılacak",
  in_progress: "Devam ediyor",
  done: "Tamamlandı",
};

export default function RoomPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { rooms, currentUser, users, openLot, applyToLot, acceptApplication, rejectApplication, reopenLot, sendMessage, addMilestone, updateMilestoneStatus } = useStore();

  const room = rooms.find((r) => r.id === id);
  const [tab, setTab] = useState<"lots" | "chat" | "milestones">("lots");

  const [msgInput, setMsgInput] = useState("");
  const chatRef = useRef<HTMLDivElement>(null);

  const [showLotForm, setShowLotForm] = useState(false);
  const [lotRole, setLotRole] = useState<LotRole>("Yazılımcı");
  const [lotDesc, setLotDesc] = useState("");

  const [applyLotId, setApplyLotId] = useState<string | null>(null);
  const [applyPitch, setApplyPitch] = useState("");

  const [showMsForm, setShowMsForm] = useState(false);
  const [msTitle, setMsTitle] = useState("");
  const [msDesc, setMsDesc] = useState("");
  const [msLotId, setMsLotId] = useState("");

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [room?.messages]);

  if (!room) {
    return (
      <div className="flex items-center justify-center h-64 text-zinc-500">
        Oda bulunamadı.{" "}
        <button onClick={() => router.push("/")} className="ml-2 text-violet-400 hover:underline">
          Ana sayfaya dön
        </button>
      </div>
    );
  }

  const owner = users.find((u) => u.id === room.ownerId);
  const isOwner = currentUser?.id === room.ownerId;
  const myLot = room.lots.find((l) => l.acceptedUserId === currentUser?.id);
  const isMember = isOwner || !!myLot;
  const totalPeople = room.lots.filter((l) => l.status === "filled").length + 1;
  const ownerEquity = Math.floor(100 / (totalPeople + room.lots.filter((l) => l.status === "open" || l.status === "reopened").length));
  const alreadyApplied = (lot: Lot) =>
    lot.applications.some((a) => a.userId === currentUser?.id);

  const submitLot = (e: React.FormEvent) => {
    e.preventDefault();
    openLot(room.id, lotRole, lotDesc.trim());
    setShowLotForm(false);
    setLotDesc("");
  };

  const submitApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyLotId) return;
    applyToLot(room.id, applyLotId, applyPitch.trim());
    setApplyLotId(null);
    setApplyPitch("");
  };

  const submitMsg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgInput.trim()) return;
    sendMessage(room.id, msgInput.trim());
    setMsgInput("");
  };

  const submitMs = (e: React.FormEvent) => {
    e.preventDefault();
    addMilestone(room.id, msTitle.trim(), msDesc.trim(), msLotId || undefined);
    setShowMsForm(false);
    setMsTitle("");
    setMsDesc("");
    setMsLotId("");
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="mb-6">
        <button onClick={() => router.push("/")} className="text-zinc-500 hover:text-zinc-300 text-sm mb-4 flex items-center gap-1">
          ← Geri
        </button>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white mb-1">{room.title}</h1>
            <p className="text-zinc-400 max-w-2xl">{room.pitch}</p>
            {room.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {room.tags.map((t) => (
                  <span key={t} className="text-xs bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded-full">{t}</span>
                ))}
              </div>
            )}
          </div>
          <div className="flex-shrink-0 text-right">
            <div className="flex items-center gap-2 justify-end mb-1">
              {owner && <Avatar initials={owner.avatar} size="sm" />}
              <span className="text-sm text-zinc-400">{owner?.name}</span>
            </div>
            <span className="text-xs text-zinc-600">{isOwner ? "Fikir sahibi (sen)" : "Fikir sahibi"}</span>
          </div>
        </div>

        {/* Equity banner */}
        <div className="mt-4 bg-violet-950/30 border border-violet-800/40 rounded-xl px-4 py-3 flex items-center justify-between">
          <div className="text-sm">
            <span className="text-violet-300 font-medium">Pay dağılımı</span>
            <span className="text-zinc-500 ml-2">· {totalPeople} kişi · eşit bölüşüm</span>
          </div>
          <div className="flex items-center gap-2">
            {[{ label: isOwner ? "Sen (fikir)" : owner?.name?.split(" ")[0] ?? "Fikir sahibi", share: ownerEquity }, ...room.lots.map((l) => {
              const u = users.find((u) => u.id === l.acceptedUserId);
              return { label: u ? u.name.split(" ")[0] : l.role, share: l.equityShare };
            })].map((p, i) => (
              <span key={i} className="text-xs bg-violet-900/50 text-violet-300 border border-violet-700 px-2 py-0.5 rounded-full">
                {p.label}: %{p.share}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-zinc-900 rounded-xl p-1 mb-6 w-fit">
        {(["lots", "chat", "milestones"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${tab === t ? "bg-zinc-700 text-white" : "text-zinc-500 hover:text-zinc-300"}`}
          >
            {t === "lots" ? `Lotlar (${room.lots.length})` : t === "chat" ? `Sohbet (${room.messages.length})` : `Kilometre Taşları (${room.milestones.length})`}
          </button>
        ))}
      </div>

      {/* LOTS TAB */}
      {tab === "lots" && (
        <div className="space-y-4">
          {isOwner && (
            <div className="flex justify-end">
              <button
                onClick={() => setShowLotForm(true)}
                className="bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold px-4 py-2 rounded-lg transition"
              >
                + Lot Aç
              </button>
            </div>
          )}

          {showLotForm && (
            <form onSubmit={submitLot} className="bg-zinc-900 border border-violet-700 rounded-2xl p-5 space-y-4">
              <h3 className="font-semibold text-white">Yeni Lot Aç</h3>
              <div>
                <label className="text-sm text-zinc-400 mb-1 block">Rol</label>
                <select
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-violet-500"
                  value={lotRole}
                  onChange={(e) => setLotRole(e.target.value as LotRole)}
                >
                  {ROLES.map((r) => <option key={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm text-zinc-400 mb-1 block">Açıklama</label>
                <textarea
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 resize-none"
                  placeholder="Bu roldeki kişiden ne bekliyorsunuz?"
                  rows={2}
                  value={lotDesc}
                  onChange={(e) => setLotDesc(e.target.value)}
                  required
                />
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowLotForm(false)} className="px-4 py-2 rounded-lg border border-zinc-700 text-zinc-400 hover:text-white text-sm transition">
                  Vazgeç
                </button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition">
                  Lotu Aç
                </button>
              </div>
            </form>
          )}

          {room.lots.length === 0 && !showLotForm && (
            <div className="text-center py-12 text-zinc-500">
              <p>Henüz lot açılmamış.</p>
              {isOwner && <p className="text-sm mt-1">İhtiyacın olan roller için lot aç.</p>}
            </div>
          )}

          {room.lots.map((lot) => {
            const acceptedUser = users.find((u) => u.id === lot.acceptedUserId);
            const myApp = lot.applications.find((a) => a.userId === currentUser?.id);
            const canApply = !isOwner && (lot.status === "open" || lot.status === "reopened") && !alreadyApplied(lot);

            return (
              <div key={lot.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-white text-lg">{lot.role}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${LOT_STATUS_COLOR[lot.status]}`}>
                        {LOT_STATUS_LABEL[lot.status]}
                      </span>
                    </div>
                    <p className="text-zinc-400 text-sm">{lot.description}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="text-lg font-bold text-violet-400">%{lot.equityShare}</span>
                    <p className="text-xs text-zinc-500">pay</p>
                  </div>
                </div>

                {lot.status === "filled" && acceptedUser && (
                  <div className="flex items-center gap-2 mb-3 bg-zinc-800 rounded-lg px-3 py-2">
                    <Avatar initials={acceptedUser.avatar} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white">{acceptedUser.name}</p>
                      <p className="text-xs text-zinc-500">{acceptedUser.bio}</p>
                    </div>
                    {lot.totalMilestones > 0 && (
                      <span className="text-xs text-zinc-400 whitespace-nowrap">
                        {lot.milestonesCompleted}/{lot.totalMilestones} tamamlandı
                      </span>
                    )}
                    {isOwner && (
                      <button
                        onClick={() => reopenLot(room.id, lot.id)}
                        className="text-xs text-orange-400 hover:text-orange-300 ml-2 whitespace-nowrap"
                      >
                        Lotu yeniden aç
                      </button>
                    )}
                  </div>
                )}

                {myApp && (
                  <div className="mb-3 bg-zinc-800 rounded-lg px-3 py-2 text-sm">
                    <span className="text-zinc-400">Başvurunu: </span>
                    <span className={myApp.status === "accepted" ? "text-emerald-400" : myApp.status === "rejected" ? "text-red-400" : "text-amber-400"}>
                      {myApp.status === "accepted" ? "Kabul edildi" : myApp.status === "rejected" ? "Reddedildi" : "İnceleniyor"}
                    </span>
                  </div>
                )}

                {canApply && (
                  applyLotId === lot.id ? (
                    <form onSubmit={submitApply} className="space-y-2 mt-3">
                      <textarea
                        className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 resize-none text-sm"
                        placeholder="Neden bu projeye katılmak istiyorsun? Ne getirebilirsin?"
                        rows={3}
                        value={applyPitch}
                        onChange={(e) => setApplyPitch(e.target.value)}
                        required
                        autoFocus
                      />
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setApplyLotId(null)} className="px-3 py-1.5 rounded-lg border border-zinc-700 text-zinc-400 hover:text-white text-sm transition">
                          Vazgeç
                        </button>
                        <button type="submit" className="px-4 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition">
                          Başvur
                        </button>
                      </div>
                    </form>
                  ) : (
                    <button
                      onClick={() => setApplyLotId(lot.id)}
                      className="mt-2 w-full bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 hover:text-white text-sm font-medium py-2 rounded-lg transition"
                    >
                      Ortak olmak için başvur
                    </button>
                  )
                )}

                {/* Owner sees applications */}
                {isOwner && lot.applications.filter((a) => a.status === "pending").length > 0 && (
                  <div className="mt-3 space-y-2">
                    <p className="text-xs font-medium text-zinc-500 uppercase tracking-wide">Başvurular</p>
                    {lot.applications.filter((a) => a.status === "pending").map((app) => {
                      const applicant = users.find((u) => u.id === app.userId);
                      return (
                        <div key={app.id} className="bg-zinc-800 rounded-xl p-3">
                          <div className="flex items-center gap-2 mb-2">
                            {applicant && <Avatar initials={applicant.avatar} size="sm" />}
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-white">{applicant?.name}</p>
                              <p className="text-xs text-zinc-500">{applicant?.skills.join(", ")}</p>
                            </div>
                          </div>
                          <p className="text-sm text-zinc-300 mb-2 italic">"{app.pitch}"</p>
                          <div className="flex gap-2">
                            <button
                              onClick={() => acceptApplication(room.id, lot.id, app.id)}
                              className="px-3 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold transition"
                            >
                              Kabul et
                            </button>
                            <button
                              onClick={() => rejectApplication(room.id, lot.id, app.id)}
                              className="px-3 py-1 rounded-lg bg-zinc-700 hover:bg-zinc-600 text-zinc-300 text-xs transition"
                            >
                              Reddet
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* CHAT TAB */}
      {tab === "chat" && (
        <div className="flex flex-col h-[500px]">
          {!isMember && (
            <div className="mb-3 bg-amber-950/30 border border-amber-800/40 rounded-xl px-4 py-2 text-sm text-amber-400">
              Sohbete katılmak için bir lota başvurman ve kabul edilmen gerekiyor.
            </div>
          )}
          <div ref={chatRef} className="flex-1 overflow-y-auto space-y-3 pr-1 mb-4">
            {room.messages.length === 0 && (
              <div className="text-center py-12 text-zinc-500 text-sm">Henüz mesaj yok.</div>
            )}
            {room.messages.map((msg) => {
              const sender = users.find((u) => u.id === msg.userId);
              const isMe = msg.userId === currentUser?.id;
              return (
                <div key={msg.id} className={`flex gap-3 ${isMe ? "flex-row-reverse" : ""}`}>
                  {sender && <Avatar initials={sender.avatar} size="sm" />}
                  <div className={`max-w-xs lg:max-w-md ${isMe ? "items-end" : "items-start"} flex flex-col`}>
                    <span className="text-xs text-zinc-500 mb-1">{isMe ? "Sen" : sender?.name}</span>
                    <div className={`px-3 py-2 rounded-2xl text-sm ${isMe ? "bg-violet-700 text-white rounded-tr-sm" : "bg-zinc-800 text-zinc-200 rounded-tl-sm"}`}>
                      {msg.content}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {isMember && (
            <form onSubmit={submitMsg} className="flex gap-2">
              <input
                className="flex-1 bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition"
                placeholder="Mesajını yaz..."
                value={msgInput}
                onChange={(e) => setMsgInput(e.target.value)}
              />
              <button type="submit" className="bg-violet-600 hover:bg-violet-500 text-white px-4 py-2.5 rounded-xl font-semibold transition">
                Gönder
              </button>
            </form>
          )}
        </div>
      )}

      {/* MILESTONES TAB */}
      {tab === "milestones" && (
        <div className="space-y-4">
          {isMember && (
            <div className="flex justify-end">
              <button
                onClick={() => setShowMsForm(true)}
                className="bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold px-4 py-2 rounded-lg transition"
              >
                + Kilometre Taşı Ekle
              </button>
            </div>
          )}

          {showMsForm && (
            <form onSubmit={submitMs} className="bg-zinc-900 border border-violet-700 rounded-2xl p-5 space-y-4">
              <h3 className="font-semibold text-white">Kilometre Taşı Ekle</h3>
              <input
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500"
                placeholder="Başlık"
                value={msTitle}
                onChange={(e) => setMsTitle(e.target.value)}
                required
              />
              <textarea
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 resize-none"
                placeholder="Ne yapılacak?"
                rows={2}
                value={msDesc}
                onChange={(e) => setMsDesc(e.target.value)}
              />
              <select
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-zinc-300 focus:outline-none focus:border-violet-500"
                value={msLotId}
                onChange={(e) => setMsLotId(e.target.value)}
              >
                <option value="">Lotla ilişkilendir (opsiyonel)</option>
                {room.lots.map((l) => (
                  <option key={l.id} value={l.id}>{l.role}</option>
                ))}
              </select>
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowMsForm(false)} className="px-4 py-2 rounded-lg border border-zinc-700 text-zinc-400 hover:text-white text-sm transition">
                  Vazgeç
                </button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition">
                  Ekle
                </button>
              </div>
            </form>
          )}

          {room.milestones.length === 0 && !showMsForm && (
            <div className="text-center py-12 text-zinc-500">
              <p>Henüz kilometre taşı yok.</p>
              {isMember && <p className="text-sm mt-1">Takım olarak ne yapacağınızı planlayın.</p>}
            </div>
          )}

          {["in_progress", "todo", "done"].map((statusGroup) => {
            const msList = room.milestones.filter((m) => m.status === statusGroup);
            if (msList.length === 0) return null;
            return (
              <div key={statusGroup}>
                <h3 className="text-xs font-medium text-zinc-500 uppercase tracking-wide mb-2">{MS_STATUS_LABEL[statusGroup]}</h3>
                <div className="space-y-2">
                  {msList.map((ms) => {
                    const assignedLot = room.lots.find((l) => l.id === ms.assignedLotId);
                    return (
                      <div key={ms.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex items-start gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-white">{ms.title}</span>
                            <span className={`text-xs px-2 py-0.5 rounded-full ${MS_STATUS_COLOR[ms.status]}`}>{MS_STATUS_LABEL[ms.status]}</span>
                          </div>
                          {ms.description && <p className="text-sm text-zinc-400">{ms.description}</p>}
                          {assignedLot && (
                            <span className="text-xs text-zinc-500 mt-1 block">{assignedLot.role} sorumlu</span>
                          )}
                        </div>
                        {isMember && ms.status !== "done" && (
                          <div className="flex gap-1 flex-shrink-0">
                            {ms.status === "todo" && (
                              <button
                                onClick={() => updateMilestoneStatus(room.id, ms.id, "in_progress")}
                                className="text-xs bg-amber-900/40 text-amber-400 border border-amber-800 px-2 py-1 rounded-lg hover:bg-amber-900/60 transition"
                              >
                                Başla
                              </button>
                            )}
                            {ms.status === "in_progress" && (
                              <button
                                onClick={() => updateMilestoneStatus(room.id, ms.id, "done")}
                                className="text-xs bg-emerald-900/40 text-emerald-400 border border-emerald-800 px-2 py-1 rounded-lg hover:bg-emerald-900/60 transition"
                              >
                                Tamamla
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
