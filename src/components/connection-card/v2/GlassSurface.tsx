/**
 * Frosted glass fill for a floating nav button. The light comes from the
 * upper left, and the highlight stays tight to that edge.
 */
const TINT = {
  blue: "bg-[#0b517a33]",
  clear: "bg-white/10",
} as const;

interface GlassSurfaceProps {
  tint: keyof typeof TINT;
}

export function GlassSurface({ tint }: GlassSurfaceProps) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 rounded-full backdrop-blur-[0.8px] backdrop-saturate-[1.2] ${TINT[tint]}`}
      style={{
        backgroundImage:
          "linear-gradient(135deg, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0.08) 18%, transparent 36%)",
      }}
    />
  );
}
