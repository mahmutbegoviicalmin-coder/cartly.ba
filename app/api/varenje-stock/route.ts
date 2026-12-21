import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-server";

/** Pieces in the warehouse when sales started. Update it when new stock arrives. */
const START_STOCK = 30;
/** Pieces sold before the website started taking orders (owner's own count). */
const SOLD_BEFORE = 12;

export const dynamic = "force-dynamic";
// Next would otherwise keep the first count in its data cache and never lower it.
export const fetchCache = "force-no-store";

/** Real stock: starting pieces minus website orders (returned and cancelled ones go back). */
export async function GET() {
  const { count, error } = await getSupabaseAdmin()
    .from("orders")
    .select("id", { count: "exact", head: true })
    .like("order_number", "VAR-%")
    .not("status", "in", '("vraćena","otkazana")');
  if (error || count == null) {
    console.error("varenje-stock:", error);
    return NextResponse.json({ left: null });
  }
  return NextResponse.json({ left: Math.max(0, START_STOCK - count), sold: SOLD_BEFORE + count });
}
