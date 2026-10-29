import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { isAdmin } from "@/lib/dbCalls";

export async function GET() {
  const session = await getServerSession(authOptions);
  const admin = await isAdmin(session?.user?.email ?? null);
  return NextResponse.json({ isAdmin: admin });
}
