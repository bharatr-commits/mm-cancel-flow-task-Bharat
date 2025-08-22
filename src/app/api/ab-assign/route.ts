import { NextResponse } from "next/server";
import { cookies } from "next/headers";

type Variant = "A" | "B";
const ONE_YEAR = 60 * 60 * 24 * 365;

export async function GET() {
  const jar = await cookies(); // ← MUST await in Next 15

  const existing = jar.get("mm_downsell_variant")?.value as Variant | undefined;

  let variant: Variant;
  if (existing === "A" || existing === "B") {
    variant = existing;
  } else {
    variant = Math.random() < 0.5 ? "A" : "B";
    jar.set("mm_downsell_variant", variant, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: ONE_YEAR,
    });
  }

  return NextResponse.json({ variant }, { status: 200 });
}