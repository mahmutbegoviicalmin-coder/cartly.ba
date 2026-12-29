"use client";

import { FormEvent, useState } from "react";
import { event } from "@/lib/fbpixel";
import { GIFT_PRICE } from "@/lib/gift";
import GiftAddon from "@/components/GiftAddon";
import { useOrderProtection } from "@/lib/order-protection";
import { isValidBaPhone, looksLikeRealAddress, looksLikeRealName, looksLikeRealPlace, PHONE_ERROR } from "@/lib/ba-phone";
import { CONTENT_ID, DELIVERY, km, PRICE, PRODUCT } from "./product";

type Fields = { ime: string; adresa: string; postanski: string; grad: string; telefon: string };
type Key = keyof Fields;

const FIELDS: { k: Key; label: string; placeholder: string; auto: string; half?: boolean; type?: string; mode?: "numeric" }[] = [
  { k: "ime",       label: "Ime i prezime",  placeholder: "Emir Hadžić", auto: "name" },
  { k: "telefon",   label: "Broj telefona",  placeholder: "061 123 456", auto: "tel", type: "tel" },
  { k: "adresa",    label: "Ulica i broj",   placeholder: "Titova 12",   auto: "street-address" },
  { k: "postanski", label: "Poštanski broj", placeholder: "71000",       auto: "postal-code", half: true, mode: "numeric" },
  { k: "grad",      label: "Grad",           placeholder: "Sarajevo",    auto: "address-level2", half: true },
];

function validate(f: Fields) {
  const e: Partial<Fields> = {};
  if (!looksLikeRealName(f.ime))           e.ime = "Upišite ime i prezime";
  if (!isValidBaPhone(f.telefon))          e.telefon = PHONE_ERROR;
  if (!looksLikeRealAddress(f.adresa))     e.adresa = "Upišite ulicu i kućni broj";
  if (!/^\d{5}$/.test(f.postanski))        e.postanski = "Pet cifara, npr. 71000";
  if (!looksLikeRealPlace(f.grad, 2))      e.grad = "Upišite grad ili mjesto";
  return e;
}

export default function OrderForm({ onStart, onDone }: { onStart: () => void; onDone: (orderNumber: string) => void }) {
  const [f, setF]             = useState<Fields>({ ime: "", adresa: "", postanski: "", grad: "", telefon: "" });
  const [errors, setErrors]   = useState<Partial<Fields>>({});
  const [gift, setGift]       = useState(false);
  const [sending, setSending] = useState(false);
  const [failed, setFailed]   = useState("");
  const { honeypot, protectionPayload } = useOrderProtection();
  const goods = PRICE + (gift ? GIFT_PRICE : 0);

  function change(k: Key, v: string) {
    setF(p => ({ ...p, [k]: k === "postanski" ? v.replace(/\D/g, "").slice(0, 5) : v }));
    setErrors(p => ({ ...p, [k]: undefined }));
    setFailed("");
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (sending) return;
    const errs = validate(f);
    setErrors(errs);
    const bad = FIELDS.find(x => errs[x.k]);
    if (bad) { document.getElementById(`ms-${bad.k}`)?.focus(); return; }

    let externalId = "";
    try { externalId = localStorage.getItem("_crt_eid") || ""; } catch {}

    setSending(true);
    try {
      const res = await fetch("/api/makita-set-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ime: f.ime.trim(), adresa: f.adresa.trim(), grad: f.grad.trim(), telefon: f.telefon.trim(),
          postanski_broj: f.postanski, poklon: gift, externalId, sourceUrl: window.location.href,
          ...protectionPayload(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) { setFailed(json.error || "Narudžba nije poslana. Pokušajte ponovo."); return; }
      if (!json.duplicate) {
        // Order number as eventID: Meta merges this with the server-side Purchase.
        event("Purchase", {
          content_name: PRODUCT,
          content_ids:  gift ? [CONTENT_ID, `${CONTENT_ID}-poklon`] : [CONTENT_ID],
          content_type: "product",
          num_items:    gift ? 2 : 1,
          value:        goods,
          currency:     "BAM",
        }, json.orderNumber);
      }
      onDone(json.orderNumber || "");
    } catch {
      setFailed("Nema internet veze. Provjerite vezu i pokušajte ponovo.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={submit} onFocus={onStart} noValidate className="relative rounded-[28px] bg-white p-5 text-[#10201F] sm:p-8">
      {honeypot}
      <div className="grid grid-cols-2 gap-x-3 gap-y-4">
        {FIELDS.map(x => (
          <div key={x.k} className={x.half ? "min-w-0" : "col-span-2"}>
            <label htmlFor={`ms-${x.k}`} className="mb-2 block text-[15px] font-medium">{x.label}</label>
            <input
              id={`ms-${x.k}`} name={x.k} type={x.type ?? "text"} inputMode={x.mode} autoComplete={x.auto}
              placeholder={x.placeholder} value={f[x.k]} onChange={e => change(x.k, e.target.value)}
              aria-invalid={!!errors[x.k]} aria-describedby={errors[x.k] ? `ms-${x.k}-err` : undefined}
              className={`ms-input h-[52px] w-full rounded-[14px] border px-4 text-[16px] outline-none ${errors[x.k] ? "border-[#B3261E]" : "border-[#B9C6C5]"}`}
            />
            {errors[x.k] && <p id={`ms-${x.k}-err`} className="mt-1.5 text-[14px] text-[#B3261E]">{errors[x.k]}</p>}
          </div>
        ))}
      </div>

      <GiftAddon checked={gift} onChange={setGift} accent="#007380" style={{ marginTop: 20 }} />

      <dl className="mt-6 space-y-2 text-[16px] tabular-nums">
        <div className="flex justify-between gap-4"><dt className="text-[#4B5F5E]">Set alata</dt><dd>{km(PRICE)}</dd></div>
        {gift && <div className="flex justify-between gap-4"><dt className="text-[#4B5F5E]">Poklon iznenađenja</dt><dd>{km(GIFT_PRICE)}</dd></div>}
        <div className="flex justify-between gap-4"><dt className="text-[#4B5F5E]">Dostava</dt><dd>{km(DELIVERY)}</dd></div>
        <div className="flex items-baseline justify-between gap-4 border-t border-[#DCE4E3] pt-3">
          <dt className="font-semibold">Plaćate kuriru</dt>
          <dd className="text-[28px] font-semibold leading-none">{km(goods + DELIVERY)}</dd>
        </div>
      </dl>

      {failed && <p role="alert" className="mt-4 rounded-[10px] bg-[#FBEDEC] px-4 py-3 text-[15px] text-[#8C1D18]">{failed}</p>}

      <button type="submit" data-winter="1" disabled={sending} className="ms-btn ms-btn-red mt-6 h-[56px] w-full text-[18px]">
        {sending ? "Šaljem narudžbu…" : "Potvrdi narudžbu"}
      </button>
    </form>
  );
}
