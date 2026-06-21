"use client";
import { useState } from "react";
import { useStore } from "@/store/useStore";

export default function LoginModal() {
  const login = useStore((s) => s.login);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [skillInput, setSkillInput] = useState("");
  const [skills, setSkills] = useState<string[]>([]);

  const addSkill = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && skillInput.trim()) {
      setSkills((p) => [...p, skillInput.trim()]);
      setSkillInput("");
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    login(name.trim(), bio.trim(), skills);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-700 rounded-2xl p-8 w-full max-w-md shadow-2xl">
        <h2 className="text-2xl font-bold text-white mb-1">Ortak'a hoş geldin</h2>
        <p className="text-zinc-400 text-sm mb-6">Türkiye'nin yeni nesil startup ortaklık platformu</p>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1">Adın</label>
            <input
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition"
              placeholder="Ahmet Yılmaz"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1">Kısa bio</label>
            <textarea
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition resize-none"
              placeholder="Kim olduğunu, ne yaptığını anlat..."
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1">Yeteneklerin <span className="text-zinc-500">(Enter ile ekle)</span></label>
            <input
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition"
              placeholder="React, Tasarım, Pazarlama..."
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={addSkill}
            />
            {skills.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {skills.map((s) => (
                  <span key={s} className="bg-violet-900/50 text-violet-300 border border-violet-700 text-xs px-2 py-0.5 rounded-full flex items-center gap-1">
                    {s}
                    <button type="button" onClick={() => setSkills((p) => p.filter((x) => x !== s))} className="hover:text-white">×</button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full bg-violet-600 hover:bg-violet-500 text-white font-semibold py-2.5 rounded-lg transition mt-2"
          >
            Giriş yap
          </button>
        </form>
      </div>
    </div>
  );
}
