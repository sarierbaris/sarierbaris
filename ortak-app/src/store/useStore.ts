import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Room, Lot, User, Message, Application, Milestone, LotRole } from "@/types";

function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function recalcEquity(lots: Lot[]): Lot[] {
  const filledCount = lots.filter((l) => l.status === "filled" || l.status === "pending").length;
  const total = filledCount + 1; // +1 for owner
  const share = Math.floor(100 / total);
  return lots.map((l) => ({ ...l, equityShare: share }));
}

interface StoreState {
  currentUser: User | null;
  users: User[];
  rooms: Room[];

  login: (name: string, bio: string, skills: string[]) => void;
  logout: () => void;

  createRoom: (title: string, pitch: string, tags: string[]) => string;
  openLot: (roomId: string, role: LotRole, description: string) => void;
  applyToLot: (roomId: string, lotId: string, pitch: string) => void;
  acceptApplication: (roomId: string, lotId: string, applicationId: string) => void;
  rejectApplication: (roomId: string, lotId: string, applicationId: string) => void;
  reopenLot: (roomId: string, lotId: string) => void;
  sendMessage: (roomId: string, content: string) => void;
  addMilestone: (roomId: string, title: string, description: string, assignedLotId?: string) => void;
  updateMilestoneStatus: (roomId: string, milestoneId: string, status: Milestone["status"]) => void;
}

const DEMO_USERS: User[] = [
  { id: "u1", name: "Ahmet Yılmaz", avatar: "AY", skills: ["Ürün Yönetimi", "Strateji"], bio: "10 yıl FMCG sektöründe, startup fikri olan biri." },
  { id: "u2", name: "Selin Kaya", avatar: "SK", skills: ["React", "Node.js", "TypeScript"], bio: "Full-stack yazılımcı, anlamlı projeler arıyorum." },
  { id: "u3", name: "Mert Demir", avatar: "MD", skills: ["UI/UX", "Figma", "Branding"], bio: "Ürün tasarımcısı, güzel işler çıkarmak istiyorum." },
];

const DEMO_ROOMS: Room[] = [
  {
    id: "r1",
    title: "Çiftçiler için dijital pazar yeri",
    pitch: "Türkiye'deki küçük çiftçilerin ürünlerini aracısız satabilecekleri bir e-ticaret platformu. Çiftçi ile tüketiciyi doğrudan buluşturuyoruz.",
    ownerId: "u1",
    tags: ["AgriTech", "E-ticaret", "Sosyal etki"],
    createdAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
    lots: [
      {
        id: "l1",
        roomId: "r1",
        role: "Yazılımcı",
        description: "React Native ile mobil uygulama geliştirebilecek birine ihtiyacımız var.",
        status: "open",
        applications: [],
        equityShare: 33,
        milestonesCompleted: 0,
        totalMilestones: 0,
      },
      {
        id: "l2",
        roomId: "r1",
        role: "Tasarımcı",
        description: "Kullanıcı dostu bir arayüz tasarlayacak deneyimli bir UI/UX tasarımcısı.",
        status: "filled",
        acceptedUserId: "u3",
        applications: [],
        equityShare: 33,
        milestonesCompleted: 1,
        totalMilestones: 3,
        vestingStartedAt: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString(),
      },
    ],
    messages: [
      { id: "m1", roomId: "r1", userId: "u1", content: "Herkese merhaba! Projeye hoş geldiniz.", createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString() },
      { id: "m2", roomId: "r1", userId: "u3", content: "İlk wireframe'leri hazırladım, paylaşacağım yakında.", createdAt: new Date(Date.now() - 1 * 3600 * 1000).toISOString() },
    ],
    milestones: [
      { id: "ms1", roomId: "r1", title: "Market araştırması", description: "Hedef kullanıcılarla 20 görüşme yap", status: "done", createdAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(), completedAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString() },
      { id: "ms2", roomId: "r1", title: "MVP wireframe", description: "Ana ekranların wireframe tasarımı", status: "in_progress", assignedLotId: "l2", createdAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString() },
      { id: "ms3", roomId: "r1", title: "Backend API", description: "Ürün listeleme ve sipariş API'si", status: "todo", assignedLotId: "l1", createdAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString() },
    ],
  },
];

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      users: DEMO_USERS,
      rooms: DEMO_ROOMS,

      login: (name, bio, skills) => {
        const existing = get().users.find((u) => u.name === name);
        if (existing) {
          set({ currentUser: existing });
          return;
        }
        const user: User = {
          id: uid(),
          name,
          avatar: name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase(),
          bio,
          skills,
        };
        set((s) => ({ currentUser: user, users: [...s.users, user] }));
      },

      logout: () => set({ currentUser: null }),

      createRoom: (title, pitch, tags) => {
        const user = get().currentUser;
        if (!user) return "";
        const room: Room = {
          id: uid(),
          title,
          pitch,
          ownerId: user.id,
          tags,
          lots: [],
          messages: [],
          milestones: [],
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ rooms: [room, ...s.rooms] }));
        return room.id;
      },

      openLot: (roomId, role, description) => {
        set((s) => ({
          rooms: s.rooms.map((r) => {
            if (r.id !== roomId) return r;
            const lot: Lot = {
              id: uid(),
              roomId,
              role,
              description,
              status: "open",
              applications: [],
              equityShare: 0,
              milestonesCompleted: 0,
              totalMilestones: 0,
            };
            const newLots = recalcEquity([...r.lots, lot]);
            return { ...r, lots: newLots };
          }),
        }));
      },

      applyToLot: (roomId, lotId, pitch) => {
        const user = get().currentUser;
        if (!user) return;
        set((s) => ({
          rooms: s.rooms.map((r) => {
            if (r.id !== roomId) return r;
            return {
              ...r,
              lots: r.lots.map((l) => {
                if (l.id !== lotId) return l;
                const app: Application = {
                  id: uid(),
                  lotId,
                  roomId,
                  userId: user.id,
                  pitch,
                  status: "pending",
                  appliedAt: new Date().toISOString(),
                };
                return { ...l, applications: [...l.applications, app] };
              }),
            };
          }),
        }));
      },

      acceptApplication: (roomId, lotId, applicationId) => {
        set((s) => ({
          rooms: s.rooms.map((r) => {
            if (r.id !== roomId) return r;
            const newLots = r.lots.map((l) => {
              if (l.id !== lotId) return l;
              const acceptedApp = l.applications.find((a) => a.id === applicationId);
              return {
                ...l,
                status: "filled" as const,
                acceptedUserId: acceptedApp?.userId,
                vestingStartedAt: new Date().toISOString(),
                applications: l.applications.map((a) => ({
                  ...a,
                  status: a.id === applicationId ? ("accepted" as const) : ("rejected" as const),
                })),
              };
            });
            return { ...r, lots: recalcEquity(newLots) };
          }),
        }));
      },

      rejectApplication: (roomId, lotId, applicationId) => {
        set((s) => ({
          rooms: s.rooms.map((r) => {
            if (r.id !== roomId) return r;
            return {
              ...r,
              lots: r.lots.map((l) => {
                if (l.id !== lotId) return l;
                return {
                  ...l,
                  applications: l.applications.map((a) =>
                    a.id === applicationId ? { ...a, status: "rejected" as const } : a
                  ),
                };
              }),
            };
          }),
        }));
      },

      reopenLot: (roomId, lotId) => {
        set((s) => ({
          rooms: s.rooms.map((r) => {
            if (r.id !== roomId) return r;
            const newLots = r.lots.map((l) => {
              if (l.id !== lotId) return l;
              return {
                ...l,
                status: "reopened" as const,
                acceptedUserId: undefined,
                vestingStartedAt: undefined,
                applications: [],
              };
            });
            return { ...r, lots: recalcEquity(newLots) };
          }),
        }));
      },

      sendMessage: (roomId, content) => {
        const user = get().currentUser;
        if (!user) return;
        const msg: Message = {
          id: uid(),
          roomId,
          userId: user.id,
          content,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({
          rooms: s.rooms.map((r) =>
            r.id === roomId ? { ...r, messages: [...r.messages, msg] } : r
          ),
        }));
      },

      addMilestone: (roomId, title, description, assignedLotId) => {
        const ms: Milestone = {
          id: uid(),
          roomId,
          title,
          description,
          status: "todo",
          assignedLotId,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({
          rooms: s.rooms.map((r) =>
            r.id === roomId ? { ...r, milestones: [...r.milestones, ms] } : r
          ),
        }));
      },

      updateMilestoneStatus: (roomId, milestoneId, status) => {
        set((s) => ({
          rooms: s.rooms.map((r) => {
            if (r.id !== roomId) return r;
            const milestones = r.milestones.map((m) =>
              m.id === milestoneId
                ? { ...m, status, completedAt: status === "done" ? new Date().toISOString() : undefined }
                : m
            );
            const lots = r.lots.map((l) => {
              const assigned = milestones.filter((m) => m.assignedLotId === l.id);
              return {
                ...l,
                totalMilestones: assigned.length,
                milestonesCompleted: assigned.filter((m) => m.status === "done").length,
              };
            });
            return { ...r, milestones, lots };
          }),
        }));
      },
    }),
    { name: "ortak-store" }
  )
);
