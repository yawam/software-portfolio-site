import { getServerSession } from "next-auth";
import { authOptions } from "./authOptions";
import { isAdmin } from "./dbCalls";

// Returns the signed-in user's email, or null when there is no session.
export async function getSessionEmail(): Promise<string | null> {
  const session = await getServerSession(authOptions);
  return session?.user?.email ?? null;
}

export async function requireAdmin(): Promise<boolean> {
  return isAdmin(await getSessionEmail());
}

// Images must come from our own Uploadthing storage (and match next.config.mjs),
// otherwise next/image refuses to render them.
const ALLOWED_IMAGE_HOSTS = new Set(["utfs.io", "axl8uyhwd5.ufs.sh"]);

export function isAllowedImageUrl(value: unknown): value is string {
  if (typeof value !== "string" || !value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && ALLOWED_IMAGE_HOSTS.has(url.hostname);
  } catch {
    return false;
  }
}

// Trimmed string with a maximum length, or null if missing/empty/too long.
export function cleanText(value: unknown, maxLength: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > maxLength) return null;
  return trimmed;
}

export function parseId(value: string): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}
