import type { ThemeKey } from "@/lib/types";

export const themes: Record<ThemeKey, { label: string; wall: string; ink: string; glass: string }> = {
  strawberry: { label: "Strawberry", wall: "#e7a0b5", ink: "#171516", glass: "rgba(255,245,248,.28)" },
  butter: { label: "Butter", wall: "#e5c86b", ink: "#1d1a10", glass: "rgba(255,252,229,.3)" },
  sky: { label: "Sky", wall: "#8fc5d8", ink: "#102028", glass: "rgba(240,252,255,.28)" },
  mint: { label: "Mint", wall: "#98c9ae", ink: "#102019", glass: "rgba(242,255,247,.28)" },
  lavender: { label: "Lavender", wall: "#b5a4d5", ink: "#1c1726", glass: "rgba(250,246,255,.28)" },
};
