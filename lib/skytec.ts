// ─────────────────────────────────────────────────────────────────────────────
// Skytec Express OrdersAPI client + shared logic (server-only).
//
// Docs: https://webklijent.skytecexpress.ba/api-docs/index.html
// Env:  SKYTEC_API_KEY          contract API key (header API-KEY)
//       SKYTEC_ENV              "prod" → production, anything else → test server
//       SKYTEC_WEBHOOK_SECRET   value Skytec must send in X-Webhook-Key
// ─────────────────────────────────────────────────────────────────────────────
import type { getSupabaseAdmin } from "@/lib/supabase-server";
import { normalize, lookupPTT, COURIER_NOTE, type NormOrder } from "@/lib/export-shared";

type Sb = ReturnType<typeof getSupabaseAdmin>;

export const SKYTEC_BASE =
  process.env.SKYTEC_ENV === "prod"
    ? "https://api.skytecexpress.ba/orders"
    : "https://api.skytecexpress.ba/test/orders";

export const WEBHOOK_HEADER = "X-Webhook-Key";

export class SkytecError extends Error {
  constructor(message: string, public status: number, public body?: unknown) {
    super(message);
  }
}

function apiKey(): string {
  const k = process.env.SKYTEC_API_KEY;
  if (!k) throw new SkytecError("SKYTEC_API_KEY nije postavljen.", 500);
  return k;
}

async function sky(path: string, init: RequestInit & { auth?: boolean } = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  if (init.auth !== false) headers.set("API-KEY", apiKey());
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const res = await fetch(`${SKYTEC_BASE}${path}`, { ...init, headers, cache: "no-store" });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    let body: unknown = text;
    try { body = JSON.parse(text); } catch { /* plain text */ }
    const b = body as { poruka?: string; detaljno?: string; message?: string; error?: string } | string;
    const msg = typeof b === "string"
      ? b
      : [b?.poruka ?? b?.message ?? b?.error, b?.detaljno].filter(Boolean).join(" — ");
    throw new SkytecError(msg || `Skytec HTTP ${res.status}`, res.status, body);
  }
  return res;
}

export async function skyJson<T>(path: string, init?: RequestInit & { auth?: boolean }): Promise<T> {
  return (await sky(path, init)).json() as Promise<T>;
}

// ── Types (subset of the OpenAPI spec we use) ────────────────────────────────

export type SkyCity = { pttBroj: string; naziv: string; opstina?: string; dsv?: boolean; ino?: boolean };

export type SkyPosiljka = {
  sifra?: string;
  sifraExt?: string;
  status?: number;
  postarina?: number;
};

export type SkyNajava = { sifra?: number; posiljke?: SkyPosiljka[] };

export type SkyStatus = { sifra?: string; sifraExt?: string; status?: number };

export type SkyTrackItem = { datum?: string; sifra?: number; naziv?: string; centar?: string };

export type SkyCod = {
  sifraExt?: string | null;
  sifraOtkupnine?: string | null;
  sifraIzvornePosiljke?: string | null;
  status?: number;
  datumSlanja?: string | null;
  datumDostave?: string | null;
  datumPresjeka?: string | null;
  iznosOtkupnine?: number | null;
  nalogSifra?: number | null;
};

export type SkyNotification = {
  callbackUID?: string;
  shipmentNumber?: string;
  referenceNumber?: string | null;
  statusDate?: string;
  statusCode?: string;
  statusDescription?: string;
  note?: string | null;
  numberOfPackages?: number;
  trackingUrl?: string;
};

// ── State model ──────────────────────────────────────────────────────────────

export type ShipState =
  | "najava" | "preuzeto" | "u_dostavi" | "odgodjena" | "sporna"
  | "dostavljena" | "vracena" | "povrat_dostavljen" | "otkazana";

export const STATE_LABEL: Record<ShipState, string> = {
  najava: "U najavi",
  preuzeto: "Preuzeto",
  u_dostavi: "U dostavi",
  odgodjena: "Odgođena",
  sporna: "Sporna",
  dostavljena: "Dostavljena",
  vracena: "Vraćena",
  povrat_dostavljen: "Povrat dostavljen",
  otkazana: "Otkazana",
};

/** Webhook event codes (different from the internal status codes!). */
const WEBHOOK_CODE: Record<string, ShipState> = {
  "1": "najava", "3": "preuzeto", "5": "sporna", "7": "odgodjena",
  "9": "vracena", "14": "u_dostavi", "10": "dostavljena", "11": "povrat_dostavljen",
};

/** Internal operational status from /shipment/status. */
const INTERNAL_CODE: Record<number, ShipState> = {
  1: "najava", 3: "u_dostavi", 7: "odgodjena", 9: "sporna",
  10: "dostavljena", 11: "vracena", 13: "vracena", [-9]: "otkazana",
};

export function stateFromWebhook(code?: string): ShipState | null {
  return code ? WEBHOOK_CODE[String(code).trim()] ?? null : null;
}
export function stateFromInternal(code?: number): ShipState | null {
  return code === undefined || code === null ? null : INTERNAL_CODE[code] ?? null;
}

export const FINAL_STATES: ShipState[] = ["dostavljena", "vracena", "povrat_dostavljen", "otkazana"];

/**
 * Allowed state changes once a parcel is finished: a returned parcel can only
 * move on to "povrat_dostavljen" (back at our depot); delivered, returned-home
 * and cancelled parcels stay as they are. Open parcels can change freely.
 */
export function canTransition(from: ShipState | null | undefined, to: ShipState): boolean {
  if (!from || from === to) return true;
  if (from === "vracena") return to === "povrat_dostavljen";
  // A delayed parcel stays "odgođena" until it is delivered or returned: Skytec
  // keeps reporting it as "u dostavi" while it waits for the next attempt.
  if (from === "odgodjena") return to === "sporna" || FINAL_STATES.includes(to);
  return !FINAL_STATES.includes(from);
}

/**
 * /shipment/status only says "3 = u dostavi" for a parcel whose delivery failed
 * ("Primalac nije na adresi", "se ne javlja"…). The tracking history has the
 * real story: 10/40 delivered, 12 returned, 100–199 a failed delivery attempt.
 */
export function stateFromTrack(track: SkyTrackItem[]): ShipState | null {
  let state: ShipState | null = null;
  for (const t of track) {
    const c = Number(t.sifra);
    if (c === 10 || c === 40) return "dostavljena";
    if (c === 12) state = "vracena";
    else if (c >= 100 && c < 200 && state !== "vracena") state = "odgodjena";
  }
  return state;
}

/** Order-table status that matches a shipment state (null = leave it). */
export function orderStatusFor(state: ShipState): string | null {
  switch (state) {
    case "preuzeto":
    case "u_dostavi":
    case "odgodjena":
    case "sporna":
      return "poslana";
    case "dostavljena":
      return "isporučena";
    case "vracena":
    case "povrat_dostavljen":
      return "vraćena";
    default:
      return null;
  }
}

/** Skytec dates look like 2026-10-30T10:00:00.000+0100 → make them ISO-parsable. */
export function parseSkyDate(s?: string | null): string | null {
  if (!s) return null;
  const fixed = s.replace(/([+-]\d{2})(\d{2})$/, "$1:$2");
  const d = new Date(fixed);
  return isNaN(d.getTime()) ? null : d.toISOString();
}

// ── Reference data ───────────────────────────────────────────────────────────

let citiesCache: { at: number; list: SkyCity[] } | null = null;

export async function getCities(): Promise<SkyCity[]> {
  if (citiesCache && Date.now() - citiesCache.at < 12 * 3600_000) return citiesCache.list;
  const list = await skyJson<SkyCity[]>("/cities", { auth: false });
  citiesCache = { at: Date.now(), list };
  return list;
}

/**
 * Resolve a postal code that Skytec actually knows:
 * customer PTT → our city lookup → Skytec place name match.
 */
export function resolvePtt(cities: SkyCity[], grad: string, typedPtt?: string): string | null {
  const valid = new Set(cities.map((c) => c.pttBroj));
  if (typedPtt && valid.has(typedPtt)) return typedPtt;
  const ours = lookupPTT(grad);
  if (ours && valid.has(ours)) return ours;

  const key = normalize(grad);
  if (!key) return null;
  let hits = cities.filter((c) => normalize(c.naziv ?? "") === key);
  // Typos ("Banjs Luka", "Sarjevo"): the one place name within 2 letters, if it is unambiguous.
  if (hits.length === 0 && key.length >= 5) {
    const near = new Map<string, SkyCity[]>();
    for (const c of cities) {
      const n = normalize(c.naziv ?? "");
      if (n && Math.abs(n.length - key.length) <= 2 && editDistance(n, key) <= 2) near.set(n, [...(near.get(n) ?? []), c]);
    }
    if (near.size === 1) hits = Array.from(near.values())[0];
  }
  if (hits.length === 0) return null;
  // Prefer the main office code (…000 / …00 / lowest).
  hits.sort((a, b) => {
    const score = (p: string) => (p.endsWith("000") ? 0 : p.endsWith("00") ? 1 : 2);
    return score(a.pttBroj) - score(b.pttBroj) || a.pttBroj.localeCompare(b.pttBroj);
  });
  return hits[0].pttBroj;
}

/** Levenshtein distance, small strings only (place names). */
function editDistance(a: string, b: string): number {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}

// ── Shipments ────────────────────────────────────────────────────────────────

export function toPosiljka(o: NormOrder, ptt: string) {
  const cod = Math.round(Number(o.ukupno || 0) * 100) / 100;
  const firstName = (o.ime ?? "").trim().split(/\s+/)[0] || o.ime;
  return {
    tipWebNajave: 0,
    sifraExt: o.order_number,
    uslugaSifra: 1,
    opisPosiljke: o.opis.slice(0, 100),
    brojPaketa: Math.min(99, Math.max(1, o.units)),
    tezina: Math.max(1, o.units),
    // Skytec rejects the parcel without dimensions ("[duzina] je obavezno polje").
    duzina: 1,
    sirina: 1,
    visina: 1,
    vrednostPosiljke: 0,
    otkupnina: cod > 0,
    ...(cod > 0 ? { iznosOtkupnine: cod } : {}),
    obveznikPlacanja: 1,
    primalacNaziv: o.ime,
    primalacAdresa: o.adresa,
    primalacPtt: ptt,
    primalacTelefon: o.telefon,
    primalacKontakt: firstName,
    napomena: COURIER_NOTE,
  };
}

export async function announce(posiljke: ReturnType<typeof toPosiljka>[]): Promise<SkyNajava> {
  return skyJson<SkyNajava>("/announce/add", { method: "POST", body: JSON.stringify(posiljke) });
}

export async function getStatus(sifra: string): Promise<SkyStatus> {
  return skyJson<SkyStatus>(`/shipment/status?sifra=${encodeURIComponent(sifra)}`);
}

export async function getTrack(params: { sifra?: string; ref?: string }): Promise<SkyTrackItem[]> {
  const q = params.sifra ? `sifra=${encodeURIComponent(params.sifra)}` : `ref=${encodeURIComponent(params.ref ?? "")}`;
  return skyJson<SkyTrackItem[]>(`/shipment/track?${q}`);
}

export async function getLabels(refs: string[], format: "A4" | "A410" | "60MM"): Promise<ArrayBuffer> {
  const res = await sky("/shipment/label", {
    method: "POST",
    body: JSON.stringify({ format, referenceCodes: refs }),
  });
  return res.arrayBuffer();
}

export async function cancelShipment(reference: string) {
  return skyJson<{ success: boolean; code: string }>("/shipment/cancel", {
    method: "POST",
    body: JSON.stringify({ reference }),
  });
}

export async function getCodPayments(
  datum: string,
  tipDatuma: "ISPLATA" | "PRESJEK" = "ISPLATA",
  includeInTransit = false,
): Promise<SkyCod[]> {
  return skyJson<SkyCod[]>(
    `/cod-payments?datum=${datum}&tipDatuma=${tipDatuma}${includeInTransit ? "&ukljuciNedostavljene=true" : ""}`
  );
}

export async function registerWebhook(callbackUrl: string, secret: string) {
  return skyJson<{ message?: string }>("/shipment/webhook", {
    method: "POST",
    body: JSON.stringify({
      webhookConfig: { callbackUrl, authType: "APIKEY", apiKeyName: WEBHOOK_HEADER, apiKey: secret },
      testNotification: {
        callbackUID: `test-${Date.now()}`,
        shipmentNumber: "TEST",
        referenceNumber: "TEST",
        statusCode: "1",
        statusDescription: "U NAJAVI",
        note: "Test cartly.ba",
      },
    }),
  });
}

export async function getWebhook() {
  return skyJson<{ callbackUrl?: string; authType?: string }>("/shipment/webhook");
}

// ── DB helpers ───────────────────────────────────────────────────────────────

export const ORDER_TABLES = [
  "orders", "cetka_orders", "komarnik_orders", "usmjerivac_orders", "lezaljka_orders", "masina_orders",
] as const;

/** Best-effort: mirror the shipment state onto the order row (whichever table holds it). */
export async function syncOrderStatus(sb: Sb, orderNumber: string, state: ShipState) {
  const status = orderStatusFor(state);
  if (!status || !orderNumber) return;
  for (const t of ORDER_TABLES) {
    const { data, error } = await sb.from(t).update({ status }).eq("order_number", orderNumber).select("id");
    if (!error && data && data.length > 0) return;
  }
}

/**
 * Otkupnina (COD remittance) shipments are numbered "O" + parcel number
 * (O11335220, OA004672194) and carry the same order reference as the parcel.
 * Their status is the cash travelling to the depot, never the parcel's.
 */
export function isCodShipment(sifra?: string | null): boolean {
  return !!sifra && /^O[A-Z]?\d+$/i.test(sifra.trim());
}

/** Apply a new state to a shipment row + order, and log the event. */
export async function applyState(
  sb: Sb,
  where: { sky_sifra?: string | null; order_number?: string | null },
  ev: {
    state: ShipState;
    label?: string;
    note?: string | null;
    at?: string | null;
    code?: string;
    source: "webhook" | "poll";
    callbackUid?: string;
    trackingUrl?: string;
    raw?: unknown;
  }
): Promise<{ duplicate: boolean; matched: boolean; orderNumber?: string }> {
  if (ev.callbackUid) {
    const { error } = await sb.from("skytec_events").insert({
      callback_uid: ev.callbackUid,
      source: ev.source,
      order_number: where.order_number ?? null,
      sky_sifra: where.sky_sifra ?? null,
      status_code: ev.code ?? null,
      state: ev.state,
      label: ev.label ?? null,
      note: ev.note ?? null,
      status_at: ev.at ?? null,
      raw: ev.raw ?? null,
    });
    // 23505 = unique violation → Skytec re-sent a notification we already have.
    if (error?.code === "23505") return { duplicate: true, matched: false };
  }

  // Never let an otkupnina's status touch the parcel row (it would set the parcel
  // back to "u dostavi" and replace its tracking number).
  if (isCodShipment(where.sky_sifra)) return { duplicate: false, matched: false };

  let q = sb.from("skytec_shipments").select("id, order_number, state, state_at, sky_sifra");
  if (where.sky_sifra && where.order_number) {
    q = q.or(`sky_sifra.eq.${where.sky_sifra},order_number.eq.${where.order_number}`);
  } else if (where.sky_sifra) {
    q = q.eq("sky_sifra", where.sky_sifra);
  } else if (where.order_number) {
    q = q.eq("order_number", where.order_number);
  } else {
    return { duplicate: false, matched: false };
  }
  const { data: rows } = await q.limit(1);
  const row = rows?.[0] as { id: string; order_number: string; state: string; state_at: string | null; sky_sifra: string | null } | undefined;
  if (!row) return { duplicate: false, matched: false };

  // Ignore out-of-order notifications that are older than what we have.
  if (ev.at && row.state_at && new Date(ev.at) < new Date(row.state_at)) {
    return { duplicate: false, matched: true, orderNumber: row.order_number };
  }

  // A finished parcel never goes back to "in progress". After a return Skytec
  // keeps sending "u dostavi" events while the parcel travels back to us; those
  // must not turn a returned (or delivered) parcel into an open one again.
  // The event itself is already logged above (webhooks) — only the state stays.
  if (!canTransition(row.state as ShipState, ev.state)) {
    return { duplicate: false, matched: true, orderNumber: row.order_number };
  }

  if (!ev.callbackUid) {
    // Poll result: only log when the state actually changed.
    if (row.state === ev.state) return { duplicate: false, matched: true, orderNumber: row.order_number };
    await sb.from("skytec_events").insert({
      source: ev.source, order_number: row.order_number, sky_sifra: where.sky_sifra ?? null,
      status_code: ev.code ?? null, state: ev.state, label: ev.label ?? null, note: ev.note ?? null,
      status_at: ev.at ?? null, raw: ev.raw ?? null,
    });
  }

  await sb.from("skytec_shipments").update({
    state: ev.state,
    state_label: ev.label ?? STATE_LABEL[ev.state],
    state_note: ev.note ?? null,
    state_at: ev.at ?? new Date().toISOString(),
    updated_at: new Date().toISOString(),
    // Fill the tracking number once; never overwrite a known one.
    ...(where.sky_sifra && !row.sky_sifra ? { sky_sifra: where.sky_sifra } : {}),
    ...(ev.trackingUrl ? { tracking_url: ev.trackingUrl } : {}),
  }).eq("id", row.id);

  await syncOrderStatus(sb, row.order_number, ev.state);
  return { duplicate: false, matched: true, orderNumber: row.order_number };
}

/**
 * Pull COD remittances for one day and store them.
 *  - ISPLATA: remittances paid out to us that day (status 10)
 *  - PRESJEK + in-transit: remittances Skytec settled that day, incl. those
 *    still on their way to us (status 3)
 * Matching shipments get cod_presjek_at / cod_paid_at.
 */
export async function syncCodDay(sb: Sb, datum: string): Promise<{ count: number; matched: number }> {
  const [paid, settled] = await Promise.all([
    getCodPayments(datum, "ISPLATA"),
    getCodPayments(datum, "PRESJEK", true),
  ]);
  const byCode = new Map<string, SkyCod>();
  for (const c of [...settled, ...paid]) {
    if (!c.sifraOtkupnine) continue;
    const prev = byCode.get(c.sifraOtkupnine);
    if (!prev || (c.status ?? 0) >= (prev.status ?? 0)) byCode.set(c.sifraOtkupnine, c);
  }

  let matched = 0;
  for (const c of Array.from(byCode.values())) {
    // Never downgrade a remittance we already know is paid.
    const { data: known } = await sb.from("skytec_cod_payments").select("status").eq("sifra_otkupnine", c.sifraOtkupnine!).limit(1);
    if ((known?.[0] as { status?: number } | undefined)?.status === 10 && c.status !== 10) continue;

    await sb.from("skytec_cod_payments").upsert({
      sifra_otkupnine: c.sifraOtkupnine,
      sifra_izvorne_posiljke: c.sifraIzvornePosiljke ?? null,
      sifra_ext: c.sifraExt ?? null,
      status: c.status ?? null,
      iznos: c.iznosOtkupnine ?? null,
      datum_slanja: parseSkyDate(c.datumSlanja),
      datum_dostave: parseSkyDate(c.datumDostave),
      datum_presjeka: parseSkyDate(c.datumPresjeka),
      nalog_sifra: c.nalogSifra ?? null,
      raw: c,
    });
    if (!c.sifraIzvornePosiljke) continue;
    const now = new Date().toISOString();
    const { data } = await sb.from("skytec_shipments")
      .update({ cod_presjek_at: parseSkyDate(c.datumPresjeka), updated_at: now })
      .eq("sky_sifra", c.sifraIzvornePosiljke).select("id");
    if (data && data.length > 0) matched++;
    // Picked up: fill the pickup date only if empty, so a date marked by hand in
    // admin ("Preuzeo sam") stays on the day the cash was actually counted.
    if (c.status === 10) {
      await sb.from("skytec_shipments")
        .update({ cod_paid_at: parseSkyDate(c.datumDostave) ?? now, cod_paid_amount: c.iznosOtkupnine ?? null, updated_at: now })
        .eq("sky_sifra", c.sifraIzvornePosiljke).is("cod_paid_at", null);
    }
  }
  return { count: byCode.size, matched };
}

/** Poll /shipment/status for open shipments (fallback when a webhook was missed). */
export async function pollOpenShipments(
  sb: Sb, limit = 120, deadline = Date.now() + 40_000,
): Promise<{ checked: number; changed: number; errors: number; skipped: number }> {
  const since = new Date(Date.now() - 45 * 86400_000).toISOString();
  const { data } = await sb.from("skytec_shipments")
    .select("order_number, sky_sifra, state")
    .not("sky_sifra", "is", null)
    .not("state", "in", `(${FINAL_STATES.join(",")})`)
    .gte("created_at", since)
    .order("updated_at", { ascending: true })
    .limit(limit);

  const rows = (data ?? []) as { order_number: string; sky_sifra: string; state: string }[];
  let changed = 0, errors = 0;
  const queue = [...rows];
  const worker = async () => {
    // Stop starting new calls near the function's time limit; the rest are
    // picked up next run (least recently checked go first).
    for (let r = queue.shift(); r && Date.now() < deadline; r = queue.shift()) {
      try {
        const s = await getStatus(r.sky_sifra);
        let state = stateFromInternal(s.status);
        // "U dostavi" can hide a failed attempt or a return — check the history.
        if (state === "u_dostavi") {
          const fromTrack = stateFromTrack(await getTrack({ sifra: r.sky_sifra }).catch(() => []));
          if (fromTrack === "odgodjena" || fromTrack === "vracena") state = fromTrack;
        }
        if (state && state !== r.state) {
          await applyState(sb, { sky_sifra: r.sky_sifra, order_number: r.order_number }, {
            state, source: "poll", code: String(s.status), label: STATE_LABEL[state], raw: s,
          });
          changed++;
        } else {
          await sb.from("skytec_shipments").update({ updated_at: new Date().toISOString() })
            .eq("order_number", r.order_number);
        }
      } catch {
        errors++;
      }
    }
  };
  await Promise.all(Array.from({ length: 5 }, worker));
  return { checked: rows.length - queue.length, changed, errors, skipped: queue.length };
}

/**
 * Check every otkupnina (O… shipment to the Živinice depot) that isn't picked
 * up yet, one by one. Skytec's ISPLATA list is per day and only the last few
 * days are synced, so a late status change would otherwise be missed.
 * Status 10 = delivered to us = cash picked up at the depot.
 */
export async function pollCodPickups(
  sb: Sb, limit = 150, deadline = Date.now() + 40_000,
): Promise<{ checked: number; picked: number; errors: number; skipped: number }> {
  const since = new Date(Date.now() - 90 * 86400_000).toISOString();
  // Oldest otkupnine first: they are the most likely to be picked up already.
  // Picked-up ones drop out of this query, so newer ones move up next run.
  const { data } = await sb.from("skytec_cod_payments")
    .select("sifra_otkupnine, sifra_izvorne_posiljke, iznos, status")
    .or("status.is.null,status.neq.10")
    .gte("created_at", since)
    .order("datum_slanja", { ascending: true, nullsFirst: false })
    .limit(limit);
  const rows = (data ?? []) as { sifra_otkupnine: string; sifra_izvorne_posiljke: string | null; iznos: number | null }[];
  let picked = 0, errors = 0;
  const queue = [...rows];
  const worker = async () => {
    for (let r = queue.shift(); r && Date.now() < deadline; r = queue.shift()) {
      try {
        const st = await getStatus(r.sifra_otkupnine);
        if (st.status !== 10) continue;
        // The last tracking event is the hand-over at the depot.
        let at: string | null = null;
        try {
          const track = await getTrack({ sifra: r.sifra_otkupnine });
          at = parseSkyDate(track[track.length - 1]?.datum);
        } catch { /* fall back to now */ }
        at ??= new Date().toISOString();
        await sb.from("skytec_cod_payments").update({ status: 10, datum_dostave: at }).eq("sifra_otkupnine", r.sifra_otkupnine);
        if (r.sifra_izvorne_posiljke) {
          // Keep a date we set by hand; only fill it if empty.
          await sb.from("skytec_shipments")
            .update({ cod_paid_at: at, cod_paid_amount: r.iznos, updated_at: new Date().toISOString() })
            .eq("sky_sifra", r.sifra_izvorne_posiljke).is("cod_paid_at", null);
        }
        picked++;
      } catch {
        errors++;
      }
    }
  };
  await Promise.all(Array.from({ length: 5 }, worker));
  return { checked: rows.length - queue.length, picked, errors, skipped: queue.length };
}

/**
 * A notification arrived for a parcel we never announced via API (e.g. it was
 * uploaded through the Excel export). If the reference is one of our order
 * numbers, create the shipment row from the order so tracking still works.
 */
export async function ensureShipmentFromOrder(sb: Sb, orderNumber: string, skySifra?: string | null): Promise<boolean> {
  for (const t of ORDER_TABLES) {
    const { data } = await sb.from(t)
      .select("order_number, created_at, ime, telefon, grad, ukupno")
      .eq("order_number", orderNumber).limit(1);
    const o = data?.[0] as
      | { order_number: string; created_at: string; ime: string; telefon: string; grad: string; ukupno: number }
      | undefined;
    if (!o) continue;
    const { error } = await sb.from("skytec_shipments").upsert({
      order_number: o.order_number,
      order_date: String(o.created_at).slice(0, 10),
      product_prefix: o.order_number.split("-")[0]?.toUpperCase() ?? null,
      ime: o.ime, telefon: o.telefon, grad: o.grad,
      cod_amount: Number(o.ukupno) || 0,
      sky_sifra: skySifra ?? null,
    }, { onConflict: "order_number", ignoreDuplicates: true });
    return !error;
  }
  return false;
}

/** E-mail the owner when a parcel needs attention (postponed / disputed / returned). */
export async function notifyOwner(subject: string, lines: string[]) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.OWNER_EMAIL;
  if (!key || !to) return;
  const { Resend } = await import("resend");
  const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]!));
  await new Resend(key).emails.send({
    from: "onboarding@resend.dev",
    to,
    subject,
    html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5">${lines.map((l) => `<p style="margin:0 0 6px">${esc(l)}</p>`).join("")}</div>`,
  }).catch(console.error);
}
