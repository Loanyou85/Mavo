/**
 * Fond animé de la marque : des nappes de bleu profond qui se mélangent et
 * dérivent lentement sur un fond presque noir. Décoratif, CSS uniquement.
 *
 * `variant="hero"`   : nappes en diagonale sur toute la largeur.
 * `variant="montee"` : la lumière monte du bas (section « Comment ça marche »).
 */
type Nappe = { pos: string; color: string; anim: string };

// Bleus profonds (cobalt, bleu roi sourd, bleu nuit) : moins « électriques » qu'un bleu pur.
const NAPPES: Record<"hero" | "montee", Nappe[]> = {
  hero: [
    { pos: "left-[-25%] top-[-20%] h-[55%] w-[85%] -rotate-[18deg]", color: "38,86,196", anim: "derive-a 16s" },
    { pos: "right-[-30%] top-[10%] h-[60%] w-[90%] -rotate-[22deg]", color: "44,98,210", anim: "derive-b 19s" },
    { pos: "left-[-10%] bottom-[-25%] h-[55%] w-[80%] -rotate-[20deg]", color: "30,72,172", anim: "derive-c 22s" },
    { pos: "left-[35%] top-[35%] h-[40%] w-[45%]", color: "24,58,145", anim: "derive-a 25s" },
    { pos: "right-[-10%] bottom-[-30%] h-[60%] w-[70%] -rotate-[25deg]", color: "36,84,190", anim: "derive-c 18s" },
    { pos: "left-[15%] top-[-30%] h-[45%] w-[60%] -rotate-[15deg]", color: "28,68,165", anim: "derive-b 21s" },
  ],
  montee: [
    { pos: "left-[-20%] bottom-[-30%] h-[70%] w-[75%] -rotate-[15deg]", color: "40,90,200", anim: "derive-b 17s" },
    { pos: "right-[-20%] bottom-[-25%] h-[70%] w-[75%] rotate-[15deg]", color: "44,98,210", anim: "derive-a 20s" },
    { pos: "left-[20%] bottom-[-15%] h-[55%] w-[60%]", color: "30,72,172", anim: "derive-c 23s" },
    { pos: "left-[-10%] top-[-20%] h-[40%] w-[60%] -rotate-[20deg]", color: "28,66,160", anim: "derive-b 26s" },
    { pos: "right-[-15%] top-[5%] h-[45%] w-[55%] rotate-[20deg]", color: "32,76,178", anim: "derive-c 21s" },
  ],
};

export function Aurora({ variant = "hero", className = "" }: { variant?: keyof typeof NAPPES; className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {NAPPES[variant].map((n, i) => (
        <div key={i} className={`absolute ${n.pos}`}>
          <div
            className="nappe inset-0"
            style={{
              background: `radial-gradient(closest-side, rgba(${n.color},0.9) 0%, rgba(${n.color},0.45) 45%, rgba(${n.color},0) 100%)`,
              filter: "blur(48px)",
              animation: `${n.anim} ease-in-out infinite alternate`,
              animationDelay: `${-i * 4}s`,
            }}
          />
        </div>
      ))}
    </div>
  );
}
