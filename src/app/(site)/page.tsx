import Image from "next/image";
import { UrlForm } from "@/components/UrlForm";
import { FunnelBars } from "@/components/FunnelBars";
import { ReportMockup } from "@/components/ReportMockup";
import { Pricing } from "@/components/Pricing";
import { Faq } from "@/components/Faq";
import { Placeholder } from "@/components/Placeholder";
import { TrackOnMount } from "@/components/TrackOnMount";
import { delaiResultat, site } from "@/content/site";

const TOOLS = ["Lovable", "Cursor", "Bolt", "Claude Code", "Webflow", "Shopify"];

function SectionHead({ id, icon, title, intro }: { id?: string; icon: string; title: string; intro?: string }) {
  return (
    <div className="mb-8 max-w-2xl">
      <span aria-hidden="true" className="text-3xl">
        {icon}
      </span>
      <h2 id={id} className="section-title mt-3">{title}</h2>
      {intro && <p className="mt-3 text-lg text-muted">{intro}</p>}
    </div>
  );
}

export default function HomePage() {
  const apres = site.hormyxApres;
  const fondateur = site.fondateur;

  return (
    <>
      <TrackOnMount name="visite_accueil" />

      {/* Hero */}
      <section className="container-page pb-16 pt-12 sm:pb-24 sm:pt-20">
        <div className="max-w-3xl">
          <h1 className="text-[40px] leading-[1.02] sm:text-[64px]" style={{ letterSpacing: "-0.045em" }}>
            Ton SaaS ne vend pas ? On te dit pourquoi.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-muted sm:text-xl">
            Mavo trouve où tu perds tes clients, te dit quoi corriger en premier, et te donne le prompt pour le faire.
          </p>
          <div className="mt-8 max-w-2xl">
            <UrlForm />
            <p className="mt-3 text-sm text-muted">Gratuit · {delaiResultat} · Sans carte bancaire</p>
          </div>
        </div>
      </section>

      {/* Diagnostique. Corrige. Vends. */}
      <section className="container-page py-12 sm:py-16" aria-labelledby="dcv">
        <h2 id="dcv" className="section-title mb-8">
          Diagnostique. Corrige. Vends.
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { icon: "🔍", title: "Diagnostique", text: "On repère l'endroit exact où tes visiteurs abandonnent." },
            { icon: "🛠️", title: "Corrige", text: "Tu reçois la correction à faire en premier, avec le prompt prêt à coller." },
            { icon: "💸", title: "Vends", text: "Tu corriges ce qui bloque vraiment la vente, pas ce qui fait joli." },
          ].map((b) => (
            <div key={b.title} className="block-soft p-5">
              <span aria-hidden="true" className="text-2xl">
                {b.icon}
              </span>
              <h3 className="mt-3 text-lg">{b.title}</h3>
              <p className="mt-1.5 text-[15px] text-muted">{b.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Cas réel */}
      <section className="container-page py-12 sm:py-16" aria-labelledby="cas">
        <div className="mb-8 max-w-2xl">
          <span aria-hidden="true" className="text-3xl">📉</span>
          <h2 id="cas" className="section-title mt-3">Un cas réel</h2>
          <p className="mt-3 text-lg text-muted">Hormyx, un bilan en ligne. 30 jours de trafic payant.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="card p-5 sm:p-6">
            <h3 className="mb-4 text-base">Avant</h3>
            <FunnelBars
              steps={[
                { label: "Visites", value: 862 },
                { label: "Bilans commencés", value: 29 },
                { label: "Bilans terminés", value: 4 },
                { label: "Ventes", value: 0 },
              ]}
            />
          </div>
          <div className="flex flex-col justify-center gap-4">
            <p className="text-2xl font-semibold leading-snug tracking-tight">
              96 % des visiteuses partaient avant même de commencer. Le problème n&apos;était pas les pubs.
            </p>
            {apres ? (
              <div className="card p-5 sm:p-6">
                <h3 className="mb-4 text-base">Après corrections</h3>
                <FunnelBars
                  steps={[
                    { label: "Visites", value: apres.visites },
                    { label: "Bilans commencés", value: apres.commences },
                    { label: "Bilans terminés", value: apres.termines },
                    { label: "Ventes", value: apres.ventes },
                  ]}
                  caption={apres.texte}
                />
              </div>
            ) : (
              <Placeholder label="chiffres après corrections" />
            )}
          </div>
        </div>
      </section>

      {/* Ce que tu reçois */}
      <section className="container-page py-12 sm:py-16" aria-labelledby="recois">
        <div className="mb-8 max-w-2xl">
          <span aria-hidden="true" className="text-3xl">📄</span>
          <h2 id="recois" className="section-title mt-3">Ce que tu reçois</h2>
          <p className="mt-3 text-lg text-muted">
            Un score sur 100, ton entonnoir, un plan d&apos;action en 3 corrections et le prompt pour chacune.
          </p>
        </div>
        <ReportMockup />
      </section>

      {/* Compatible */}
      <section className="container-page py-12 sm:py-16" aria-labelledby="outils">
        <SectionHead id="outils" icon="🧩" title="Compatible avec ton outil" />
        <ul className="flex flex-wrap gap-2">
          {TOOLS.map((t) => (
            <li key={t} className="rounded-[8px] border border-line bg-white px-4 py-2 text-[15px] font-medium">
              {t}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[15px] text-muted">
          Pour Webflow et Shopify, tu reçois une liste de modifications à faire à la main au lieu d&apos;un prompt.
        </p>
      </section>

      {/* Tarifs */}
      <section id="tarifs" className="container-page scroll-mt-20 py-12 sm:py-16" aria-labelledby="tarifs-titre">
        <div className="mb-10 max-w-2xl">
          <span aria-hidden="true" className="text-3xl">🏷️</span>
          <h2 id="tarifs-titre" className="section-title mt-3">Tarifs</h2>
          <p className="mt-3 text-lg text-muted">Commence gratuitement. Passe à la suite seulement si ça t&apos;aide.</p>
        </div>
        <Pricing />
      </section>

      {/* Qui est derrière Mavo */}
      {fondateur ? (
        <section className="container-page py-12 sm:py-16" aria-labelledby="qui">
          <SectionHead id="qui" icon="👋" title="Qui est derrière Mavo" />
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <Image
              src={fondateur.photo}
              alt={`Photo de ${fondateur.nom}`}
              width={112}
              height={112}
              className="h-28 w-28 rounded-full object-cover"
            />
            <div>
              <p className="text-lg font-semibold">{fondateur.nom}</p>
              {fondateur.lignes.map((l) => (
                <p key={l} className="mt-1 text-[15px] text-muted">
                  {l}
                </p>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <div className="container-page py-6">
          <Placeholder label="section « Qui est derrière Mavo » : photo + 3 lignes" />
        </div>
      )}

      {/* FAQ */}
      <section className="container-page py-12 sm:py-16" aria-labelledby="faq">
        <div className="mb-8">
          <span aria-hidden="true" className="text-3xl">💬</span>
          <h2 id="faq" className="section-title mt-3">Questions fréquentes</h2>
        </div>
        <div className="max-w-3xl">
          <Faq />
        </div>
      </section>

      {/* Dernier appel */}
      <section className="container-page py-12 sm:py-16" aria-labelledby="final">
        <div className="block-soft px-5 py-10 sm:px-10 sm:py-14">
          <h2 id="final" className="section-title max-w-xl">Découvre pourquoi ton site ne vend pas.</h2>
          <p className="mt-3 text-lg text-muted">Colle ton lien. {delaiResultat}.</p>
          <div className="mt-6 max-w-2xl">
            <UrlForm />
          </div>
        </div>
      </section>
    </>
  );
}
