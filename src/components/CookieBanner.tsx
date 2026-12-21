"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * Bandeau cookies.
 * - « Tout refuser » est aussi visible que « Tout accepter » (même taille, même style).
 * - Aucun pixel publicitaire n'est chargé avant un consentement explicite.
 * - Les compteurs anonymes du tunnel (sans cookie, sans donnée personnelle) ne dépendent pas du bandeau.
 */

const KEY = "mavo_consent_v1";
const OPEN_EVENT = "mavo:open-cookies";
type Consent = "accepte" | "refuse";

const TIKTOK = process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID;
const META = process.env.NEXT_PUBLIC_META_PIXEL_ID;
/** Sans pixel publicitaire configuré, le site ne dépose aucun cookie soumis à consentement : pas de bandeau. */
const HAS_PIXELS = Boolean((TIKTOK && /^[A-Z0-9]+$/i.test(TIKTOK)) || (META && /^[0-9]+$/.test(META)));

function loadPixels() {
  const w = window as unknown as Record<string, unknown>;
  if (w.__mavoPixels) return;
  w.__mavoPixels = true;

  if (TIKTOK && /^[A-Z0-9]+$/i.test(TIKTOK)) {
    const s = document.createElement("script");
    s.async = true;
    s.text = `!function (w, d, t) {w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};var o=document.createElement("script");o.type="text/javascript",o.async=!0,o.src=r+"?sdkid="+e+"&lib="+t;var a=document.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};ttq.load('${TIKTOK}');ttq.page();}(window, document, 'ttq');`;
    document.head.appendChild(s);
  }

  if (META && /^[0-9]+$/.test(META)) {
    const s = document.createElement("script");
    s.async = true;
    s.text = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window, document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${META}');fbq('track','PageView');`;
    document.head.appendChild(s);
  }
}

export function CookieBanner() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!HAS_PIXELS) return;
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(KEY);
    } catch {}
    if (stored === "accepte") loadPixels();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture du choix enregistré au montage
    if (!stored) setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, reopen);
    return () => window.removeEventListener(OPEN_EVENT, reopen);
  }, []);

  function choose(value: Consent) {
    try {
      localStorage.setItem(KEY, value);
    } catch {}
    setOpen(false);
    if (value === "accepte") loadPixels();
    else if (document.cookie.includes("_fbp") || document.cookie.includes("_ttp")) window.location.reload();
  }

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookies-titre"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-[8px] border border-line bg-white p-4 shadow-[0_8px_30px_rgba(15,15,15,0.12)] sm:inset-x-6 sm:bottom-6 sm:p-5"
    >
      <p id="cookies-titre" className="font-semibold">
        🍪 Cookies
      </p>
      <p className="mt-1.5 text-sm text-muted">
        On aimerait mesurer l&apos;efficacité de nos publicités (TikTok, Meta). Ces cookies ne se chargent que si tu
        acceptes. Le site fonctionne pareil si tu refuses.{" "}
        <Link href="/legal/confidentialite" className="link">
          En savoir plus
        </Link>
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button type="button" className="btn-secondary w-full" onClick={() => choose("refuse")}>
          Tout refuser
        </button>
        <button type="button" className="btn-secondary w-full" onClick={() => choose("accepte")}>
          Tout accepter
        </button>
      </div>
    </div>
  );
}

export function CookieSettingsLink({ className }: { className?: string }) {
  if (!HAS_PIXELS) return null;
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}>
      Gérer les cookies
    </button>
  );
}
