import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-server";

// Real number of Makita aku orders placed today (Sarajevo time). Used on the
// product page as honest social proof. Cached for a minute.
export const revalidate = 60;

function sarajevoDayStartISO(now = new Date()) {
  const ymd = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Sarajevo", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(now);
  // Offset of Sarajevo at this moment (+01:00 in winter, +02:00 in summer).
  const tz = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Sarajevo", timeZoneName: "longOffset" })
    .formatToParts(now).find((p) => p.type === "timeZoneName")?.value.replace("GMT", "") || "+01:00";
  return new Date(`${ymd}T00:00:00${tz}`).toISOString();
}

export async function GET() {
  try {
    const { data, error } = await getSupabaseAdmin()
      .from("orders")
      .select("velicine")
      .gte("created_at", sarajevoDayStartISO());
    if (error) throw error;
    const today = (data || []).filter((o) =>
      JSON.stringify(o.velicine || "").includes("Makita Aku Brusilica"),
    ).length;
    return NextResponse.json({ today });
  } catch (e) {
    console.error("makita-today:", e);
    return NextResponse.json({ today: 0 });
  }
}
