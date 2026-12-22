import { testDatabaseConnection } from "@/lib/dbCalls";

// Must run on every request (not be cached at build time) so it really touches the
// database; a daily Vercel cron calls it to stop the free Supabase project pausing.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await testDatabaseConnection();
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    console.error("Error testing database connection:", error);
    return new Response(JSON.stringify({ success: false }), {
      status: 500,
    });
  }
}
