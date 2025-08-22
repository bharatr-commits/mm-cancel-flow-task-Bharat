import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

type Variant = "A" | "B";
const USER_ID = "mock-user-1";

export async function POST(req: Request) {
  try {
    const { reason, variant, accepted } = await req.json();

    if (variant !== "A" && variant !== "B") {
      return NextResponse.json({ error: "Invalid variant" }, { status: 400 });
    }

    const { error } = await supabase.from("cancellations").insert({
      user_id: USER_ID,
      downsell_variant: variant as Variant,
      reason: typeof reason === "string" ? reason.replace(/<[^>]*>/g, "").slice(0, 500) : null,
      accepted_downsell: typeof accepted === "boolean" ? accepted : null,
    });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "failed" }, { status: 500 });
  }
}