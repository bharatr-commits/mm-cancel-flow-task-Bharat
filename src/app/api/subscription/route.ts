import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

const USER_ID = "mock-user-1";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const nextStatus =
      body?.status === "active" || body?.status === "pending_cancellation"
        ? body.status
        : "pending_cancellation";

    const { data, error } = await supabaseAdmin
      .from("subscriptions")
      .upsert({ user_id: USER_ID, status: nextStatus })
      .select();

    if (error) {
      console.error("[/api/subscription] upsert error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, status: nextStatus, data }, { status: 200 });
  } catch (e: any) {
    console.error("[/api/subscription] exception:", e);
    return NextResponse.json({ error: e?.message ?? "failed" }, { status: 500 });
  }
}