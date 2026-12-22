import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { sendPhotoRequestEmail } from "@/lib/email";

// Admin only: email everyone whose recommendation has no photo and who hasn't
// been emailed yet. (Use the per-card button to nudge someone a second time.)
export async function POST() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const recs = await prisma.recommendation.findMany({
    where: {
      OR: [{ image_url: null }, { image_url: "" }],
      recommender_email: { not: null },
      photo_requested_at: null,
    },
  });

  // One email per address, even if someone left several recommendations
  const seen = new Set<string>();
  let sent = 0;
  for (const rec of recs) {
    const email = rec.recommender_email!;
    if (seen.has(email)) continue;
    seen.add(email);
    await sendPhotoRequestEmail(
      email,
      rec.recommender_name ?? "",
      rec.isApproved,
    );
    // Mark every no-photo recommendation from this address as emailed
    await prisma.recommendation.updateMany({
      where: {
        recommender_email: email,
        OR: [{ image_url: null }, { image_url: "" }],
      },
      data: { photo_requested_at: new Date() },
    });
    sent++;
    // Stay under Resend's rate limit (a couple of requests per second)
    await new Promise((resolve) => setTimeout(resolve, 600));
  }

  return NextResponse.json({ success: true, sent });
}
