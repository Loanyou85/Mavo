import "server-only";

/**
 * Envoi d'e-mails transactionnels (facultatif).
 * Si RESEND_API_KEY et EMAIL_FROM sont définis, l'e-mail part via l'API Resend.
 * Sinon, la fonction renvoie false et l'admin copie le lien à la main.
 */
export async function sendEmail(to: string, subject: string, text: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "Maavo <connexion@maavo.io>";
  if (!key) return false;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to, subject, text }),
  });
  return res.ok;
}

/** Le code de connexion part par Resend si une clé est configurée (sinon : e-mail par défaut de Supabase). */
export const canSendEmail = () => Boolean(process.env.RESEND_API_KEY);

export function loginCodeEmail(code: string, link: string) {
  return {
    subject: `${code} est ton code de connexion Maavo`,
    text:
      `Bonjour,\n\nTon code de connexion Maavo : ${code}\n\n` +
      `Entre-le sur la page de connexion. Il est valable 1 heure.\n\n` +
      `Ou clique sur ce lien pour te connecter directement :\n${link}\n\n` +
      `Si tu n'as rien demandé, ignore cet e-mail.\n\n— Maavo`,
  };
}
