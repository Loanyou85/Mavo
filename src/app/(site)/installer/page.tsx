import type { Metadata } from "next";
import Link from "next/link";
import { InstallGuide } from "@/components/InstallGuide";
import { mcpUrl } from "@/lib/oauth";

export const metadata: Metadata = {
  title: "Installer le connecteur",
  description: "Branche Maavo sur Claude, Lovable, Cursor ou Claude Code en une minute.",
};

export default function InstallerPage() {
  return (
    <section className="glow-top -mt-16 pt-16 sm:-mt-20 sm:pt-20">
      <div className="container-narrow pt-10 pb-24 sm:pt-14">
        <p className="eyebrow">Installation</p>
        <h1 className="title-lg mt-3">
          Branche Maavo <span className="mark">en 1 minute</span>
        </h1>
        <p className="mt-4 text-lg text-muted">
          Il te faut d&apos;abord un compte Maavo.{" "}
          <Link href="/connexion?inscription=1" className="link">
            Créer mon compte
          </Link>
        </p>
        <div className="card mt-10 p-6 sm:p-8">
          <InstallGuide mcpUrl={mcpUrl()} anchors />
        </div>
      </div>
    </section>
  );
}
