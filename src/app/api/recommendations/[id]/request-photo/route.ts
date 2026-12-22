import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { parseId, requireAdmin } from "@/lib/auth";
import { sendPhotoRequestEmail } from "@/lib/email";

// Admin only: email one recommender asking them to add their photo.
export async function POST(
  req: Request,
  { params }: { params: { id: string } },
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }
  const id = parseId(params.id);
  if (!id) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const rec = await prisma.recommendation.findUnique({ where: { id } });
  if (!rec?.recommender_email) {
    return NextResponse.json({ error: "No email on file" }, { status: 404 });
  }
  if (rec.image_url) {
    return NextResponse.json({ error: "Already has a photo" }, { status: 400 });
  }

  await sendPhotoRequestEmail(
    rec.recommender_email,
    rec.recommender_name ?? "",
    rec.isApproved,
  );
  await prisma.recommendation.update({
    where: { id },
    data: { photo_requested_at: new Date() },
  });
  return NextResponse.json({ success: true });
}
