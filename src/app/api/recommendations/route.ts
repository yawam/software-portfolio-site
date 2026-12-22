import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import prisma from "@/lib/prisma";
import { authOptions } from "@/lib/authOptions";
import { cleanText, isAllowedImageUrl } from "@/lib/auth";
import { sendRecommendationSubmittedEmails } from "@/lib/email";

export async function POST(req: Request) {
  // The recommender's email always comes from their Google session, never from
  // the request body, so nobody can submit (or get emails sent) as someone else.
  const session = await getServerSession(authOptions);
  const email = session?.user?.email;
  if (!email) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const recommender_name = cleanText(body?.recommender_name, 100);
  const recommender_title = cleanText(body?.recommender_title, 150);
  const recommendation = cleanText(body?.recommendation, 3000);

  if (!recommender_name || !recommender_title || !recommendation) {
    return NextResponse.json(
      { error: "Please fill in your name, title and recommendation." },
      { status: 400 },
    );
  }
  if (!isAllowedImageUrl(body?.image_url)) {
    return NextResponse.json(
      { error: "Please upload a photo of yourself." },
      { status: 400 },
    );
  }

  const newRecommendation = await prisma.recommendation.create({
    data: {
      recommender_name,
      recommender_title,
      recommendation,
      image_url: body.image_url,
      isApproved: false,
      recommender_email: email,
    },
  });

  await sendRecommendationSubmittedEmails(email, recommender_name);

  return NextResponse.json({ id: newRecommendation.id });
}
