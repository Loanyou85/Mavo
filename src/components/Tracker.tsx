"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Compte les pages vues, sans cookie : un identifiant aléatoire par onglet (sessionStorage),
 * et la première provenance (lien d'arrivée, utm_source) gardée sur l'appareil pour savoir
 * d'où vient un compte au moment de l'inscription. Aucune donnée personnelle n'est envoyée.
 */
const SID = "maavo_sid";
export const FIRST_TOUCH = "maavo_origine";
/** Posé sur les appareils de l'admin : ses propres visites ne sont pas comptées. */
export const EXCLUDE = "maavo_exclu";

function sessionId(): string {
  try {
    let sid = sessionStorage.getItem(SID);
    if (!sid) {
      sid = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("");
      sessionStorage.setItem(SID, sid);
    }
    return sid;
  } catch {
    return "";
  }
}

export function Tracker() {
  const path = usePathname();

  useEffect(() => {
    if (!path || /^\/(admin|api|mcp|oauth|auth)(\/|$)/.test(path)) return;
    try {
      if (localStorage.getItem(EXCLUDE) === "1") return;
    } catch {}
    const sid = sessionId();
    if (!sid) return;
    const q = new URLSearchParams(window.location.search);
    const ref = document.referrer && !document.referrer.startsWith(window.location.origin) ? document.referrer : "";
    const payload = {
      sid,
      path,
      ref,
      utm_source: q.get("utm_source") ?? q.get("ref") ?? "",
      utm_campaign: q.get("utm_campaign") ?? "",
    };
    try {
      if (!localStorage.getItem(FIRST_TOUCH) && (payload.ref || payload.utm_source)) {
        localStorage.setItem(FIRST_TOUCH, JSON.stringify({ ref: payload.ref, utm_source: payload.utm_source }));
      }
    } catch {}
    const body = JSON.stringify(payload);
    if (!navigator.sendBeacon?.("/api/suivi", new Blob([body], { type: "application/json" }))) {
      fetch("/api/suivi", { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {});
    }
  }, [path]);

  return null;
}

/** À afficher seulement pour l'admin : marque cet appareil pour ne plus compter ses visites. */
export function ExcludeMe() {
  useEffect(() => {
    try {
      localStorage.setItem(EXCLUDE, "1");
    } catch {}
  }, []);
  return null;
}
