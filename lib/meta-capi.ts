/**
 * Meta Conversions API (CAPI) — server-side event sending
 * Docs: https://developers.facebook.com/docs/marketing-api/conversions-api
 */
import crypto from "crypto";
import { NextRequest } from "next/server";
import { normalizeBaPhone } from "@/lib/ba-phone";

// ─── Hashing ─────────────────────────────────────────────────────────────────

function sha256(value: string): string {
  return crypto.createHash("sha256").update(value.trim().toLowerCase()).digest("hex");
}

/**
 * Normalize a Bosnian phone number and hash it.
 * Rules: strip non-digits → prefix 387 → SHA-256
 */
function hashPhone(raw: string): string {
  // Same normalizer as the order guard: handles "+387 061…", "00387…", two numbers in one field.
  const national = normalizeBaPhone(raw);
  if (national) return sha256("387" + national.slice(1));
  const digits = raw.replace(/\D/g, "");
  let normalized: string;
  if (digits.startsWith("387")) {
    normalized = digits;
  } else if (digits.startsWith("0")) {
    normalized = "387" + digits.slice(1);
  } else {
    normalized = "387" + digits;
  }
  return sha256(normalized);
}

function hashEmail(raw: string): string {
  return sha256(raw.toLowerCase());
}

// ─── Request helpers ──────────────────────────────────────────────────────────

export function getClientIP(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    ""
  );
}

export function getClientUA(req: NextRequest): string {
  return req.headers.get("user-agent") ?? "";
}

export function getFbc(req: NextRequest): string {
  return req.cookies.get("_fbc")?.value ?? "";
}

export function getFbp(req: NextRequest): string {
  return req.cookies.get("_fbp")?.value ?? "";
}

// ─── CAPI payload ─────────────────────────────────────────────────────────────

export interface CAPIOptions {
  /** Unique ID — use orderNumber so browser & server events deduplicate */
  eventId:     string;
  eventName:   string;
  value:       number;
  currency:    string;
  contentName: string;
  phone?:      string;
  email?:      string;
  ip?:         string;
  userAgent?:  string;
  fbc?:        string;
  fbp?:        string;
  externalId?: string; // stable per-browser ID from localStorage (_crt_eid)
  firstName?:  string;
  lastName?:   string;
  city?:       string;
  country?:    string; // ISO-2, e.g. "ba"
  zip?:        string; // postal code, e.g. "71000"
  sourceUrl?:  string;
  contentIds?: string[];
  numItems?:   number;
  testCode?:   string; // META_TEST_EVENT_CODE — only for Test Events tool
}

export async function sendCAPIEvent(opts: CAPIOptions): Promise<void> {
  const pixelId     = process.env.META_PIXEL_ID;
  const accessToken = process.env.META_ACCESS_TOKEN;

  if (!pixelId || !accessToken) {
    console.warn("[CAPI] Missing META_PIXEL_ID or META_ACCESS_TOKEN — skipping.");
    return;
  }

  // Build user_data — only include hashed fields that exist
  const userData: Record<string, string> = {};
  if (opts.phone)     userData.ph                  = hashPhone(opts.phone);
  if (opts.email)     userData.em                  = hashEmail(opts.email);
  if (opts.ip)        userData.client_ip_address   = opts.ip;
  if (opts.userAgent) userData.client_user_agent   = opts.userAgent;
  if (opts.fbc)        userData.fbc                 = opts.fbc;
  if (opts.fbp)        userData.fbp                 = opts.fbp;
  if (opts.externalId) userData.external_id         = sha256(opts.externalId);
  if (opts.firstName)  userData.fn                  = sha256(opts.firstName);
  if (opts.lastName)   userData.ln                  = sha256(opts.lastName);
  if (opts.city)       userData.ct                  = sha256(opts.city.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z]/g, ""));
  if (opts.country)    userData.country             = sha256(opts.country);
  if (opts.zip)        userData.zp                  = sha256(opts.zip.replace(/\s+/g, ""));

  const payload: Record<string, unknown> = {
    data: [
      {
        event_name:    opts.eventName,
        event_time:    Math.floor(Date.now() / 1000),
        event_id:      opts.eventId,        // deduplication key
        action_source: "website",
        ...(opts.sourceUrl ? { event_source_url: opts.sourceUrl } : {}),
        user_data:     userData,
        custom_data: {
          value:        opts.value,
          currency:     opts.currency,
          content_name: opts.contentName,
          content_type: "product",
          order_id:     opts.eventId,
          ...(opts.contentIds?.length ? { content_ids: opts.contentIds } : {}),
          ...(opts.numItems ? { num_items: opts.numItems } : {}),
        },
      },
    ],
  };

  // Only add test_event_code when explicitly set (for Meta Test Events tool)
  if (opts.testCode) {
    payload.test_event_code = opts.testCode;
  }

  const url = `https://graph.facebook.com/v21.0/${pixelId}/events?access_token=${accessToken}`;

  try {
    const res = await fetch(url, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(payload),
    });

    const json = await res.json();

    if (!res.ok) {
      console.error("[CAPI] Error response:", JSON.stringify(json));
    }
  } catch (err) {
    // Never throw — CAPI failure must not break the order flow
    console.error("[CAPI] Fetch failed:", err);
  }
}
