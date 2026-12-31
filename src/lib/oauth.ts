import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { db } from "@/lib/supabase/admin";
import { siteUrl } from "@/lib/env";

/**
 * Serveur OAuth 2.1 minimal pour le connecteur MCP (Claude, Lovable, Cursor, Claude Code) :
 * enregistrement dynamique des clients, code d'autorisation + PKCE (S256), jetons d'accès et de
 * renouvellement. Les codes et jetons ne sont jamais stockés en clair (empreinte SHA-256).
 * Les clés personnelles (pour les outils qui demandent une « clé API ») passent par la même table.
 */

export const ACCESS_TTL_S = 7 * 24 * 3600; // 7 jours
export const REFRESH_TTL_S = 365 * 24 * 3600; // 1 an
const CODE_TTL_S = 10 * 60;

export const mcpUrl = () => `${siteUrl}/mcp`;
export const issuer = () => siteUrl;

export function authServerMetadata() {
  const base = siteUrl;
  return {
    issuer: base,
    authorization_endpoint: `${base}/oauth/authorize`,
    token_endpoint: `${base}/api/oauth/token`,
    registration_endpoint: `${base}/api/oauth/register`,
    revocation_endpoint: `${base}/api/oauth/revoke`,
    response_types_supported: ["code"],
    grant_types_supported: ["authorization_code", "refresh_token"],
    code_challenge_methods_supported: ["S256"],
    token_endpoint_auth_methods_supported: ["none", "client_secret_post", "client_secret_basic"],
    revocation_endpoint_auth_methods_supported: ["none"],
    scopes_supported: ["maavo"],
    service_documentation: `${base}/installer`,
  };
}

export function protectedResourceMetadata() {
  return {
    resource: mcpUrl(),
    authorization_servers: [issuer()],
    bearer_methods_supported: ["header"],
    scopes_supported: ["maavo"],
    resource_name: "Maavo",
    resource_documentation: `${siteUrl}/installer`,
  };
}

export const resourceMetadataUrl = () => `${siteUrl}/.well-known/oauth-protected-resource/mcp`;

export const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Authorization, Content-Type, Mcp-Protocol-Version, Mcp-Session-Id",
  "Access-Control-Expose-Headers": "WWW-Authenticate, Mcp-Session-Id",
  "Access-Control-Max-Age": "86400",
};

export const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");
const random = (bytes = 32) => randomBytes(bytes).toString("base64url");

// ---------------------------------------------------------------------------
// Clients (enregistrement dynamique, RFC 7591)
// ---------------------------------------------------------------------------

/** Adresse de retour acceptée : https, http seulement en local, ou schéma d'application (cursor://, vscode://…). */
export function validRedirectUri(raw: unknown): raw is string {
  if (typeof raw !== "string" || raw.length > 2000) return false;
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return false;
  }
  if (u.hash) return false;
  if (u.protocol === "https:") return true;
  if (u.protocol === "http:") return ["localhost", "127.0.0.1", "[::1]"].includes(u.hostname);
  if (["javascript:", "data:", "file:", "blob:", "vbscript:", "about:"].includes(u.protocol)) return false;
  return /^[a-z][a-z0-9+.-]*:$/.test(u.protocol);
}

export async function registerClient(body: { client_name?: unknown; redirect_uris?: unknown }) {
  const uris = Array.isArray(body.redirect_uris) ? body.redirect_uris : [];
  if (!uris.length || uris.length > 10 || !uris.every(validRedirectUri)) {
    return { error: "invalid_redirect_uri" as const };
  }
  const name = typeof body.client_name === "string" ? body.client_name.slice(0, 100) : null;
  const clientId = `mavc_${random(18)}`;
  const { error } = await db().from("oauth_clients").insert({ client_id: clientId, client_name: name, redirect_uris: uris });
  if (error) throw new Error(`Client OAuth : ${error.message}`);
  return { client_id: clientId, client_name: name, redirect_uris: uris as string[] };
}

export async function getClient(clientId: string) {
  if (!clientId || clientId.length > 100) return null;
  const { data } = await db().from("oauth_clients").select("client_id, client_name, redirect_uris").eq("client_id", clientId).maybeSingle();
  return (data as { client_id: string; client_name: string | null; redirect_uris: string[] } | null) ?? null;
}

/** Nom lisible de l'outil qui demande l'accès (d'après le nom envoyé ou l'adresse de retour). */
export function clientLabel(client: { client_name: string | null; redirect_uris: string[] }): string {
  const hay = `${client.client_name ?? ""} ${client.redirect_uris.join(" ")}`.toLowerCase();
  if (hay.includes("claude code")) return "Claude Code";
  if (hay.includes("claude")) return "Claude";
  if (hay.includes("lovable")) return "Lovable";
  if (hay.includes("cursor")) return "Cursor";
  if (hay.includes("vscode") || hay.includes("visual studio")) return "VS Code";
  if (hay.includes("windsurf") || hay.includes("codeium")) return "Windsurf";
  if (hay.includes("chatgpt") || hay.includes("openai")) return "ChatGPT";
  return client.client_name?.trim() || "Ton outil";
}

// ---------------------------------------------------------------------------
// Codes d'autorisation
// ---------------------------------------------------------------------------

export async function createAuthCode(p: { clientId: string; userId: string; redirectUri: string; codeChallenge: string; scope: string | null }) {
  const code = random(32);
  const { error } = await db()
    .from("oauth_codes")
    .insert({
      code_hash: sha256(code),
      client_id: p.clientId,
      user_id: p.userId,
      redirect_uri: p.redirectUri,
      code_challenge: p.codeChallenge,
      scope: p.scope,
      expires_at: new Date(Date.now() + CODE_TTL_S * 1000).toISOString(),
    });
  if (error) throw new Error(`Code OAuth : ${error.message}`);
  return code;
}

function pkceOk(verifier: string, challenge: string): boolean {
  if (!/^[A-Za-z0-9._~-]{43,128}$/.test(verifier)) return false;
  const computed = createHash("sha256").update(verifier).digest("base64url");
  const a = Buffer.from(computed);
  const b = Buffer.from(challenge);
  return a.length === b.length && timingSafeEqual(a, b);
}

type TokenPair = { access_token: string; refresh_token: string; expires_in: number };

async function issueTokens(userId: string, clientId: string, label: string): Promise<TokenPair> {
  const access = `mav_${random(32)}`;
  const refresh = `mavr_${random(32)}`;
  const { error } = await db()
    .from("oauth_tokens")
    .insert({
      user_id: userId,
      client_id: clientId,
      label,
      access_hash: sha256(access),
      access_prefix: access.slice(0, 10),
      access_expires_at: new Date(Date.now() + ACCESS_TTL_S * 1000).toISOString(),
      refresh_hash: sha256(refresh),
      refresh_expires_at: new Date(Date.now() + REFRESH_TTL_S * 1000).toISOString(),
    });
  if (error) throw new Error(`Jeton OAuth : ${error.message}`);
  await markConnected(userId);
  return { access_token: access, refresh_token: refresh, expires_in: ACCESS_TTL_S };
}

export async function markConnected(userId: string) {
  await db().from("profiles").update({ connected_at: new Date().toISOString() }).eq("user_id", userId).is("connected_at", null);
}

export type TokenError = { error: string; error_description?: string };

export async function exchangeCode(p: { code: string; clientId: string; redirectUri: string; verifier: string }): Promise<TokenPair | TokenError> {
  const hash = sha256(p.code);
  // Usage unique : le code n'est consommé qu'une fois, même si deux requêtes arrivent en même temps.
  const { data } = await db()
    .from("oauth_codes")
    .update({ used_at: new Date().toISOString() })
    .eq("code_hash", hash)
    .is("used_at", null)
    .select("client_id, user_id, redirect_uri, code_challenge, expires_at")
    .maybeSingle();
  if (!data) return { error: "invalid_grant", error_description: "Code inconnu ou déjà utilisé." };
  if (new Date(data.expires_at).getTime() < Date.now()) return { error: "invalid_grant", error_description: "Code expiré." };
  if (data.client_id !== p.clientId) return { error: "invalid_grant", error_description: "Client différent." };
  if (data.redirect_uri !== p.redirectUri) return { error: "invalid_grant", error_description: "Adresse de retour différente." };
  if (!pkceOk(p.verifier, data.code_challenge)) return { error: "invalid_grant", error_description: "Vérification PKCE échouée." };

  const client = await getClient(p.clientId);
  return issueTokens(data.user_id, p.clientId, client ? clientLabel(client) : "Ton outil");
}

export async function refreshTokens(p: { refreshToken: string; clientId: string | null }): Promise<TokenPair | TokenError> {
  const { data } = await db()
    .from("oauth_tokens")
    .select("id, user_id, client_id, refresh_expires_at, revoked_at")
    .eq("refresh_hash", sha256(p.refreshToken))
    .maybeSingle();
  if (!data || data.revoked_at) return { error: "invalid_grant", error_description: "Jeton de renouvellement inconnu." };
  if (p.clientId && data.client_id !== p.clientId) return { error: "invalid_grant", error_description: "Client différent." };
  if (data.refresh_expires_at && new Date(data.refresh_expires_at).getTime() < Date.now()) {
    return { error: "invalid_grant", error_description: "Jeton de renouvellement expiré." };
  }
  // Rotation : nouveau couple de jetons sur la même ligne (l'ancien jeton de renouvellement ne sert plus).
  const access = `mav_${random(32)}`;
  const refresh = `mavr_${random(32)}`;
  const { error } = await db()
    .from("oauth_tokens")
    .update({
      access_hash: sha256(access),
      access_prefix: access.slice(0, 10),
      access_expires_at: new Date(Date.now() + ACCESS_TTL_S * 1000).toISOString(),
      refresh_hash: sha256(refresh),
      refresh_expires_at: new Date(Date.now() + REFRESH_TTL_S * 1000).toISOString(),
    })
    .eq("id", data.id);
  if (error) throw new Error(`Renouvellement : ${error.message}`);
  return { access_token: access, refresh_token: refresh, expires_in: ACCESS_TTL_S };
}

export async function revokeToken(token: string) {
  const h = sha256(token);
  const now = new Date().toISOString();
  await db().from("oauth_tokens").update({ revoked_at: now }).eq("access_hash", h).is("revoked_at", null);
  await db().from("oauth_tokens").update({ revoked_at: now }).eq("refresh_hash", h).is("revoked_at", null);
}

// ---------------------------------------------------------------------------
// Vérification d'un jeton (connecteur MCP)
// ---------------------------------------------------------------------------

export type TokenOwner = { userId: string; email: string; tokenId: string; label: string };

export async function verifyAccessToken(token: string): Promise<TokenOwner | null> {
  if (!token || token.length > 200) return null;
  const { data } = await db()
    .from("oauth_tokens")
    .select("id, user_id, label, access_expires_at, revoked_at, last_used_at")
    .eq("access_hash", sha256(token))
    .maybeSingle();
  if (!data || data.revoked_at) return null;
  if (data.access_expires_at && new Date(data.access_expires_at).getTime() < Date.now()) return null;

  const { data: u } = await db().auth.admin.getUserById(data.user_id);
  const email = u?.user?.email?.toLowerCase();
  if (!email) return null;

  // Dernière utilisation, au plus une écriture par minute.
  if (!data.last_used_at || Date.now() - new Date(data.last_used_at).getTime() > 60_000) {
    await db().from("oauth_tokens").update({ last_used_at: new Date().toISOString() }).eq("id", data.id);
    await markConnected(data.user_id);
  }
  return { userId: data.user_id, email, tokenId: data.id, label: data.label };
}

// ---------------------------------------------------------------------------
// Clés personnelles (outils qui demandent une « clé API » ou un « Bearer token »)
// ---------------------------------------------------------------------------

export async function createPersonalKey(userId: string, label = "Clé personnelle"): Promise<string> {
  const key = `mav_${random(32)}`;
  const { error } = await db()
    .from("oauth_tokens")
    .insert({ user_id: userId, client_id: null, label, access_hash: sha256(key), access_prefix: key.slice(0, 10) });
  if (error) throw new Error(`Clé : ${error.message}`);
  return key;
}

export type Connection = {
  id: string;
  label: string;
  created_at: string;
  last_used_at: string | null;
  access_prefix: string | null;
  personal: boolean;
};

export async function listConnections(userId: string): Promise<Connection[]> {
  const { data } = await db()
    .from("oauth_tokens")
    .select("id, label, created_at, last_used_at, access_prefix, client_id, refresh_expires_at, access_expires_at")
    .eq("user_id", userId)
    .is("revoked_at", null)
    .order("created_at", { ascending: false });
  const now = Date.now();
  return (data ?? [])
    .filter((t) => {
      // Masque les connexions mortes (ni jeton d'accès ni renouvellement encore valables).
      if (!t.client_id) return true;
      const exp = Math.max(new Date(t.access_expires_at ?? 0).getTime(), new Date(t.refresh_expires_at ?? 0).getTime());
      return exp > now;
    })
    .map((t) => ({
      id: t.id,
      label: t.label,
      created_at: t.created_at,
      last_used_at: t.last_used_at,
      access_prefix: t.access_prefix,
      personal: !t.client_id,
    }));
}

export async function revokeConnection(userId: string, id: string) {
  await db().from("oauth_tokens").update({ revoked_at: new Date().toISOString() }).eq("id", id).eq("user_id", userId);
}
