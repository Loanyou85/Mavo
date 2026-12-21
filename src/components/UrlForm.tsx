"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { normalizeUrl } from "@/lib/validation";

/** Le seul appel à l'action de l'accueil : coller le lien de son site. */
export function UrlForm({ size = "lg" }: { size?: "lg" | "md" }) {
  const router = useRouter();
  const id = useId();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const url = normalizeUrl(value);
    if (!url) {
      setError("Ce lien ne semble pas valide. Exemple : monsaas.com");
      return;
    }
    router.push(`/audit?url=${encodeURIComponent(url)}`);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="w-full">
      <label htmlFor={id} className="sr-only">
        Colle le lien de ton site
      </label>
      <div className={`flex flex-col gap-2 sm:flex-row ${size === "lg" ? "sm:gap-2" : ""}`}>
        <input
          id={id}
          type="url"
          inputMode="url"
          autoComplete="url"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="Colle le lien de ton site"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (error) setError(null);
          }}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-err` : undefined}
          className={`field flex-1 ${size === "lg" ? "min-h-13 text-[17px]" : ""}`}
        />
        <button type="submit" className={`btn-primary shrink-0 ${size === "lg" ? "min-h-13 px-5 text-base" : ""}`}>
          Analyser gratuitement
        </button>
      </div>
      {error && (
        <p id={`${id}-err`} role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
    </form>
  );
}
