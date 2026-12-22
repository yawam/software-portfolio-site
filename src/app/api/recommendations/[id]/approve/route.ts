import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { parseId, requireAdmin } from "@/lib/auth";
import { sendRecommendationApprovedEmail } from "@/lib/email";

export async function PATCH(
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

  try {
    const rec = await prisma.recommendation.update({
      where: { id },
      data: { isApproved: true },
    });
    if (rec.recommender_email) {
      await sendRecommendationApprovedEmail(
        rec.recommender_email,
        rec.recommender_name ?? "there",
      );
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error approving recommendation:", error);
    return NextResponse.json({ error: "Failed to approve" }, { status: 500 });
  }
}
