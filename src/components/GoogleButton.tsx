import { GoogleG } from "@/components/icons";

/** « Continuer avec Google » : simple lien vers /auth/google (fonctionne sans JavaScript). */
export function GoogleButton({ next = "/app", size = "lg", className = "" }: { next?: string; size?: "lg" | "md"; className?: string }) {
  return (
    <a
      href={`/auth/google?next=${encodeURIComponent(next)}`}
      className={`btn-dark w-full ${size === "lg" ? "btn-lg gap-3 text-[19px] sm:text-xl" : "gap-2.5"} ${className}`}
    >
      <span className="flex items-center justify-center rounded-full bg-white p-0.5">
        <GoogleG className={size === "lg" ? "h-5 w-5" : "h-4 w-4"} />
      </span>
      Continuer avec Google
    </a>
  );
}
