import prisma from "./prisma";

// Caps on the AI assistant so nobody can run up the Anthropic bill.
// Rough worst case on Claude Haiku 5.5: well under $1/day at these numbers.
export const PER_USER_DAILY_LIMIT = 20; // messages per signed-in user per day
export const SITE_DAILY_LIMIT = 300; // messages across everyone per day

export type LimitResult =
  | { ok: true; remaining: number }
  | { ok: false; reason: "user" | "site" };

function today() {
  return new Date().toISOString().slice(0, 10); // YYYY-MM-DD in UTC
}

// Counts one message for this user, unless they or the site are over the cap.
export async function consumeChatQuota(email: string): Promise<LimitResult> {
  const day = today();

  const siteTotal = await prisma.chatUsage.aggregate({
    where: { day },
    _sum: { count: true },
  });
  if ((siteTotal._sum.count ?? 0) >= SITE_DAILY_LIMIT) {
    return { ok: false, reason: "site" };
  }

  const usage = await prisma.chatUsage.upsert({
    where: { email_day: { email, day } },
    create: { email, day, count: 1 },
    update: { count: { increment: 1 } },
  });
  if (usage.count > PER_USER_DAILY_LIMIT) {
    return { ok: false, reason: "user" };
  }
  return { ok: true, remaining: PER_USER_DAILY_LIMIT - usage.count };
}
