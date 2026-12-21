"use client";

import { useState, type FormEvent } from "react";
import { Gift, Check, Lock } from "lucide-react";
import { isValidBaPhone, PHONE_ERROR } from "@/lib/ba-phone";
import { event } from "@/lib/fbpixel";
import { useOrderProtection } from "@/lib/order-protection";
import { ShipNote } from "@/components/store/ShipNote";
import { PRODUCT, CONTENT_ID, UNIT_PRICE, GIFT_PRICE, fmt } from "./theme";

const FIELDS = [
  { key: "ime",       label: "Ime i prezime",  placeholder: "npr. Emir Hadžić", autoComplete: "name" },
  { key: "adresa",    label: "Adresa dostave", placeholder: "npr. Titova 12",   autoComplete: "street-address" },
  { key: "postanski", label: "Poštanski broj", placeholder: "npr. 71000",       autoComplete: "postal-code", inputMode: "numeric" },
  { key: "grad",      label: "Grad",           placeholder: "npr. Sarajevo",    autoComplete: "address-level2" },
  { key: "telefon",   label: "Broj telefona",  placeholder: "061 234 567",      autoComplete: "tel", inputMode: "tel", type: "tel" },
] as const;

type Key = (typeof FIELDS)[number]["key"];
const HALF: Key[] = ["postanski", "grad"];

function validate(v: Record<Key, string>) {
  const e: Partial<Record<Key, string>> = {};
  if (v.ime.trim().length < 2)    e.ime     = "Unesite ime i prezime";
  if (v.adresa.trim().length < 3) e.adresa  = "Unesite ulicu i broj";
  if (v.grad.trim().length < 2)   e.grad    = "Unesite grad";
  if (!isValidBaPhone(v.telefon)) e.telefon = PHONE_ERROR;
  return e;
}

function pixelContents(gift: boolean) {
  return {
    content_name: gift ? `${PRODUCT} + Poklon` : PRODUCT,
    content_ids:  gift ? [CONTENT_ID, `${CONTENT_ID}-poklon`] : [CONTENT_ID],
    content_type: "product",
    num_items:    gift ? 2 : 1,
    value:        UNIT_PRICE + (gift ? GIFT_PRICE : 0),
    currency:     "BAM",
  };
}

export default function OrderForm() {
  const [values, setValues] = useState<Record<Key, string>>({ ime: "", adresa: "", postanski: "", grad: "", telefon: "" });
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({});
  const [gift, setGift] = useState(false);
  const [sending, setSending] = useState(false);
  const [serverError, setServerError] = useState("");
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const { honeypot, protectionPayload } = useOrderProtection();

  const total = UNIT_PRICE + (gift ? GIFT_PRICE : 0);

  function set(k: Key, v: string) {
    setValues((s) => ({ ...s, [k]: k === "postanski" ? v.replace(/\D/g, "").slice(0, 5) : v }));
    setErrors((s) => ({ ...s, [k]: undefined }));
    setServerError("");
  }

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    if (sending) return;
    const errs = validate(values);
    setErrors(errs);
    const first = FIELDS.find((f) => errs[f.key]);
    if (first) {
      document.querySelector<HTMLInputElement>(`.wv-form [name="${first.key}"]`)?.focus();
      return;
    }

    setSending(true);
    setServerError("");
    event("InitiateCheckout", pixelContents(gift));
    try {
      let externalId = "";
      try { externalId = localStorage.getItem("_crt_eid") || ""; } catch {}
      const res = await fetch("/api/varenje-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          postanski: /^\d{5}$/.test(values.postanski) ? values.postanski : "",
          poklon: gift,
          externalId,
          sourceUrl: window.location.href,
          ...protectionPayload(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);
      // Same eventID as the server-side Purchase, so Meta counts it once.
      if (!data.duplicate) event("Purchase", pixelContents(gift), data.orderNumber);
      setOrderNumber(data.orderNumber);
    } catch (err) {
      setServerError((err instanceof Error && err.message) || "Narudžba nije poslana. Pokušajte ponovo.");
    } finally {
      setSending(false);
    }
  }

  if (orderNumber) {
    return (
      <div className="wv-done" role="status">
        <span><Check size={32} strokeWidth={2.6} aria-hidden /></span>
        <h3>Hvala, {values.ime.trim().split(/\s+/)[0]}!</h3>
        <p>Narudžba je primljena. Paket stiže za 1 do 2 radna dana nakon slanja, a plaćate {fmt(total)} kuriru.</p>
        <ShipNote />
        <p>Broj narudžbe: <strong>{orderNumber}</strong></p>
      </div>
    );
  }

  return (
    <form aria-label="Narudžba" className="wv-form" noValidate onSubmit={submit} onFocus={() => event("InitiateCheckout", pixelContents(gift))}>
      {honeypot}
      <p className="wv-note"><Lock size={14} aria-hidden /> Plaćate tek kada preuzmete paket</p>

      <div className="wv-fields">
        {FIELDS.map((f) => (
          <label key={f.key} data-half={HALF.includes(f.key) || undefined}>
            <span>{f.label}</span>
            <input
              name={f.key}
              type={"type" in f ? f.type : "text"}
              inputMode={"inputMode" in f ? f.inputMode : undefined}
              autoComplete={f.autoComplete}
              placeholder={f.placeholder}
              value={values[f.key]}
              aria-invalid={!!errors[f.key]}
              aria-describedby={errors[f.key] ? `wv-err-${f.key}` : undefined}
              onChange={(e) => set(f.key, e.target.value)}
            />
            {errors[f.key] && <em id={`wv-err-${f.key}`}>{errors[f.key]}</em>}
          </label>
        ))}
      </div>

      <button type="button" className="wv-gift" aria-pressed={gift} onClick={() => setGift(!gift)}>
        <span className="wv-check">{gift && <Check size={15} strokeWidth={3} aria-hidden />}</span>
        <span className="wv-gift-copy">
          <strong>Poklon iznenađenja</strong>
          <small>Koristan dodatak za radionicu, u istom paketu</small>
        </span>
        <b>+{fmt(GIFT_PRICE)}</b>
      </button>

      <dl className="wv-total">
        <div><dt>{PRODUCT}</dt><dd>{fmt(UNIT_PRICE)}</dd></div>
        {gift && <div><dt><Gift size={14} aria-hidden /> Poklon iznenađenja</dt><dd>+{fmt(GIFT_PRICE)}</dd></div>}
        <div><dt>Dostava</dt><dd>Besplatna</dd></div>
        <div data-sum><dt>Ukupno za platiti</dt><dd>{fmt(total)}</dd></div>
      </dl>

      <button type="submit" className="wv-btn" disabled={sending}>{sending ? "Šaljem narudžbu…" : `Potvrdi narudžbu · ${fmt(total)}`}</button>

      <div aria-live="polite">
        {serverError && <p className="wv-error">{serverError}</p>}
      </div>
    </form>
  );
}
