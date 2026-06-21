"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/store/useStore";

export default function CreateRoom() {
  const router = useRouter();
  const createRoom = useStore((s) => s.createRoom);
  const [title, setTitle] = useState("");
  const [pitch, setPitch] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);

  const addTag = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && tagInput.trim()) {
      setTags((p) => [...p, tagInput.trim()]);
      setTagInput("");
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !pitch.trim()) return;
    const id = createRoom(title.trim(), pitch.trim(), tags);
    router.push(`/room/${id}`);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Yeni Oda Aç</h1>
        <p className="text-zinc-400">Fikrinin tanıtımını yap, ortaklarını bul.</p>
      </div>

      <form onSubmit={submit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">Fikrin adı</label>
          <input
            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition text-lg"
            placeholder="Çiftçiler için dijital pazar yeri"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            Pitch <span className="text-zinc-500 font-normal">— Fikrini 2-3 cümleyle anlat</span>
          </label>
          <textarea
            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition resize-none"
            placeholder="Türkiye'deki küçük çiftçilerin ürünlerini aracısız satabilecekleri bir platform. Çiftçi ile tüketiciyi doğrudan buluşturuyoruz, komisyonu ortadan kaldırıyoruz."
            rows={4}
            value={pitch}
            onChange={(e) => setPitch(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            Etiketler <span className="text-zinc-500 font-normal">(Enter ile ekle)</span>
          </label>
          <input
            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition"
            placeholder="AgriTech, E-ticaret, Sosyal etki..."
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={addTag}
          />
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {tags.map((t) => (
                <span
                  key={t}
                  className="bg-zinc-800 text-zinc-300 border border-zinc-700 text-sm px-3 py-1 rounded-full flex items-center gap-1.5"
                >
                  {t}
                  <button
                    type="button"
                    onClick={() => setTags((p) => p.filter((x) => x !== t))}
                    className="text-zinc-500 hover:text-white"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 text-sm text-zinc-400">
          <p className="font-medium text-zinc-300 mb-1">Odayı açtıktan sonra:</p>
          <ul className="space-y-1 list-disc list-inside">
            <li>İhtiyaç duyduğun roller için lot açabilirsin</li>
            <li>Gelen başvuruları değerlendirip kabul edebilirsin</li>
            <li>Takımınla kilometre taşları belirleyebilirsin</li>
            <li>Pay, lot sayısına göre otomatik eşit bölünür</li>
          </ul>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-6 py-3 rounded-xl border border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-600 transition"
          >
            Vazgeç
          </button>
          <button
            type="submit"
            className="flex-1 bg-violet-600 hover:bg-violet-500 text-white font-semibold py-3 rounded-xl transition"
          >
            Odayı Aç
          </button>
        </div>
      </form>
    </div>
  );
}
