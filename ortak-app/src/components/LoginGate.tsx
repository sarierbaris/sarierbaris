"use client";
import { useStore } from "@/store/useStore";
import LoginModal from "./LoginModal";

export default function LoginGate() {
  const currentUser = useStore((s) => s.currentUser);
  if (currentUser) return null;
  return <LoginModal />;
}
