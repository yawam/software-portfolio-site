import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  cleanText,
  getSessionEmail,
  isAllowedImageUrl,
  parseId,
} from "@/lib/auth";
import { sendRecommendationEditedEmail } from "@/lib/email";

// Only the person who wrote a recommendation can edit it. Editing sends it
// back to the approval queue. The recommender can also add or replace their photo.
export async function PATCH(
  req: Request,
  { params }: { params: { id: string } },
) {
  const email = await getSessionEmail();
  if (!email) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }
  const id = parseId(params.id);
  if (!id) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const existing = await prisma.recommendation.findUnique({ where: { id } });
  if (!existing || existing.recommender_email !== email) {
    return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const recommendation = cleanText(body?.recommendation, 3000);
  if (!recommendation) {
    return NextResponse.json(
      { error: "Recommendation can't be empty." },
      { status: 400 },
    );
  }

  const data: { recommendation: string; isApproved: boolean; image_url?: string } = {
    recommendation,
    isApproved: false,
  };
  if (body?.image_url) {
    if (!isAllowedImageUrl(body.image_url)) {
      return NextResponse.json({ error: "Invalid image." }, { status: 400 });
    }
    data.image_url = body.image_url;
  }

  try {
    await prisma.recommendation.update({ where: { id }, data });
    await sendRecommendationEditedEmail(
      email,
      existing.recommender_name ?? "there",
      !!data.image_url && data.image_url !== existing.image_url,
    );
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Edit error:", err);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}
