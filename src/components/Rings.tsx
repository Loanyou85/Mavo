/**
 * Motif de la marque : les anneaux de la cible du logo Maavo, en traits fins.
 * Décoratif uniquement.
 */
export function Rings({ className = "", stroke = "rgba(255,255,255,0.22)" }: { className?: string; stroke?: string }) {
  const radii = [60, 120, 180, 240, 300, 360];
  return (
    <svg aria-hidden="true" viewBox="0 0 760 760" className={className} fill="none">
      {radii.map((r) => (
        <circle key={r} cx="380" cy="380" r={r} stroke={stroke} strokeWidth="1.25" />
      ))}
    </svg>
  );
}
