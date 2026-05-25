"use client";

import dynamic from "next/dynamic";

const NestMateChat = dynamic(
  () => import("@/components/ai/NestMateChat").then((mod) => ({ default: mod.NestMateChat })),
  { ssr: false },
);

export function ChatWrapper() {
  return <NestMateChat />;
}
