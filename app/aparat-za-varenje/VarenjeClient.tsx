"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight, Banknote, Brush, Cable, ChevronDown, Fan, FileText, Flame, Gauge,
  Plug, RotateCcw, ShieldCheck, Quote, BadgeCheck, Truck, Weight, Zap, Link2, HardHat,
} from "lucide-react";
import SmartImage from "../makita-brusilica/SmartImage";
import { useShipping } from "../makita-brusilica/useShipping";
import OrderForm from "./OrderForm";
import DjedMraz from "./DjedMraz";
import { CSS } from "./styles";
import { event } from "@/lib/fbpixel";
import { pad2, priceEnd, useCountdownTo } from "@/lib/campaign";
import { CONTENT_ID, IMG, OLD_PRICE, PRODUCT, SLUG, UNIT_PRICE, fmt } from "./theme";

const PIXEL = { content_name: PRODUCT, content_ids: [CONTENT_ID], content_type: "product", value: UNIT_PRICE, currency: "BAM" };

const GALLERY = [
  { src: IMG.kit,      alt: "Aparat za varenje sa kablovima, maskom i četkom" },
  { src: IMG.left,     alt: "Aparat za varenje, prednja ploča i bočna strana" },
  { src: IMG.right,    alt: "Aparat za varenje iz drugog ugla" },
  { src: IMG.exploded, alt: "Aparat za varenje rastavljen na dijelove" },
];

const STATS = [
  { Icon: Gauge,  value: "20–300 A",   label: "podesiva struja" },
  { Icon: Weight, value: "3,5 kg",     label: "nosite ga u jednoj ruci" },
  { Icon: Plug,   value: "230 V",      label: "obična utičnica" },
  { Icon: Flame,  value: "1,6–5,0 mm", label: "prečnik elektrode" },
];

// Usual starting currents for coated electrodes on mild steel. Guidance, not a product spec.
const ELECTRODES = [
  { mm: "1,6", amps: [25, 50],   use: "Tanki lim i sitne popravke" },
  { mm: "2,0", amps: [40, 70],   use: "Tanji profili i cijevi" },
  { mm: "2,5", amps: [60, 100],  use: "Kapije, ograde i kućni poslovi" },
  { mm: "3,2", amps: [90, 140],  use: "Nosači, prikolice i deblji profili" },
  { mm: "4,0", amps: [140, 190], use: "Debeli materijal, traži jači priključak" },
  { mm: "5,0", amps: [180, 250], use: "Teške konstrukcije, traži jači priključak" },
];

const IN_BOX = [
  { Icon: Zap,      title: "Aparat za varenje",  desc: "Inverter, 20 do 300 A" },
  { Icon: Cable,    title: "Kablovi za varenje", desc: "Držač elektrode i masa, 1,5 m" },
  { Icon: HardHat,  title: "Ručna maska",        desc: "Štiti lice i oči" },
  { Icon: Brush,    title: "Četka",              desc: "Za čišćenje šljake" },
  { Icon: Link2,    title: "Kaiš",               desc: "Za nošenje preko ramena" },
  { Icon: FileText, title: "Uputstvo",           desc: "Za prvo paljenje" },
];

const SPECS: [string, string][] = [
  ["Napajanje", "230 V, 50/60 Hz"],
  ["Struja zavarivanja", "20–300 A, podesiva"],
  ["Prečnik elektrode", "1,6–5,0 mm"],
  ["Vrste elektroda", "Bazična, kisela, za gus"],
  ["Pomoć pri radu", "Anti-stick i Arc Force"],
  ["Hlađenje", "Ventilator"],
  ["Stepen zaštite", "IP21S"],
  ["Dužina kabla za varenje", "1,5 m"],
  ["Dimenzije", "240 × 110 × 150 mm"],
  ["Težina", "3,5 kg"],
];

/** Customers' Facebook messages, lightly reworded by the owner. No stars: messages carry no rating. */
const REVIEWS = [
  { name: "Mehmed S.", city: "Gornji Vakuf", text: "Aparat je odličan, koristim ga za razne poslove oko kuće i radionice. Lijepo vari, ima dovoljno snage i nije komplikovan za korištenje. Za ove pare stvarno dobra kupovina." },
  { name: "Mirsad H.", city: "Tuzla", text: "Stigao za dva dana, sve uredno zapakovano. Isprobao sam ga odmah i zadovoljan sam kako radi. Posebno mi odgovara što je lagan i mogu ga ponijeti gdje god mi treba. Preporuka." },
  { name: "Senad A.", city: "Čelić", text: "Kupio sam ga za kućnu radionicu. Ima finu regulaciju struje, elektroda se ne lijepi toliko i fino održava luk. Dobije se dosta opreme u paketu. Sve pohvale." },
  { name: "Fahrudin M.", city: "Ugljevik", text: "Nisam očekivao ovako dobar aparat za ovu cijenu. Već sam radio nekoliko poslova s njim i zasad sve funkcioniše bez problema. Kompaktan, lagan i praktičan. Zadovoljan sam kupovinom." },
];

const FAQ = [
  { q: "Radi li na običnoj kućnoj struji?", a: "Da, priključuje se na 230 V. Za elektrode do 3,2 mm to je dovoljno u većini kuća. Za deblje elektrode i jaču struju treba jači priključak i osigurač, pa prije toga pitajte električara." },
  { q: "Jesam li spreman za rad čim stigne?", a: "Uz aparat dobijate kablove, ručnu masku, četku i kaiš. Elektrode kupujete posebno, prema materijalu koji varite. Obavezno nosite i rukavice za varenje." },
  { q: "Kako plaćam i koliko košta dostava?", a: "Plaćate gotovinom kuriru kad preuzmete paket. Dostava je besplatna širom BiH i traje 1 do 2 radna dana." },
  { q: "Mogu li ga vratiti?", a: "Da, u roku od 14 dana od prijema, ako je nekorišten i u originalnom pakovanju." },
];

function toForm() {
  event("AddToCart", PIXEL);
  document.getElementById("naruci")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

/** Real dispatch deadline, same rule as the other product pages. */
function ShipBox() {
  const ship = useShipping();
  return (
    <div className="wv-ship">
      <Truck size={22} strokeWidth={1.8} aria-hidden />
      <p>
        {!ship && <strong>Pakete šaljemo svaki radni dan.</strong>}
        {ship?.kind === "today" && <>Naručite u sljedećih <b>{ship.h}h {ship.m}min {ship.s}s</b><br /><strong>i paket šaljemo još danas.</strong></>}
        {ship?.kind === "tomorrow" && <><strong>Naručite večeras, paket kreće sutra.</strong><br />Stiže za 1 do 2 radna dana.</>}
        {ship?.kind === "monday" && <><strong>Naručite sada, paket kreće u ponedjeljak.</strong><br />Šaljemo redom kako narudžbe stižu.</>}
      </p>
    </div>
  );
}

function Amperage() {
  const [i, setI] = useState(2);
  const { amps: [lo, hi], use, mm } = ELECTRODES[i];
  const pct = (a: number) => ((a - 20) / 280) * 100;
  return (
    <section className="wv-dark">
      <div className="wv-wrap wv-amp">
        <div>
          <h2>Koju struju da podesim?</h2>
          <p className="wv-lead">Izaberite debljinu elektrode i okrenite dugme na broj sa ekrana.</p>
          <div className="wv-mm" role="group" aria-label="Prečnik elektrode">
            {ELECTRODES.map((e, n) => (
              <button key={e.mm} type="button" aria-pressed={n === i} onClick={() => setI(n)}>{e.mm}<small>mm</small></button>
            ))}
          </div>
        </div>
        <div className="wv-screen" aria-live="polite">
          <span>Elektroda {mm} mm</span>
          <output>{lo}–{hi}<small>A</small></output>
          <div className="wv-scale" aria-hidden><i style={{ left: `${pct(lo)}%`, width: `${pct(hi) - pct(lo)}%` }} /></div>
          <div className="wv-ends" aria-hidden><span>20</span><span>300</span></div>
          <p>{use}</p>
        </div>
        <p className="wv-fine">Orijentacione vrijednosti za obični čelik. Tačan raspon piše na pakovanju elektroda.</p>
      </div>
    </section>
  );
}

function Reviews() {
  return (
    <section className="wv-wrap wv-section" id="recenzije">
      <h2>Šta kažu kupci</h2>
      <p className="wv-fine">Iz poruka koje su nam poslali na Facebooku.</p>
      <div className="wv-reviews">
        {REVIEWS.map((r) => (
          <figure key={r.name} className="wv-review">
            <Quote size={26} fill="currentColor" strokeWidth={0} aria-hidden />
            <blockquote>{r.text}</blockquote>
            <figcaption>
              <span aria-hidden>{r.name.split(" ").map((w) => w[0]).join("")}</span>
              <div><strong>{r.name}</strong>{r.city}</div>
              <em><BadgeCheck size={17} aria-hidden /> Verifikovan kupac</em>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

/** Time left at this price. Real deadline from lib/catalog.ts; disappears when it passes. */
function Countdown() {
  const t = useCountdownTo(priceEnd(SLUG));
  if (!t.active) return null;
  const parts = [[t.days, t.days === 1 ? "dan" : "dana"], [t.hours, "h"], [t.minutes, "min"], [t.seconds, "s"]] as const;
  return (
    <div className="wv-count">
      <span>Cijena ističe za</span>
      <div role="timer">
        {parts.map(([n, unit]) => <b key={unit}>{t.mounted ? pad2(n) : "--"}<small>{unit}</small></b>)}
      </div>
    </div>
  );
}

type Stock = { left: number; sold: number };

/** Pieces left and sold, counted from real website orders. Hidden when the number is unknown. */
function StockLine({ stock }: { stock: Stock | null }) {
  if (!stock) return null;
  return (
    <div className="wv-stock">
      <p>{stock.left > 0 ? <>Ostalo još <strong>{stock.left}</strong> kom, prodano <strong>{stock.sold}</strong></> : <strong>Trenutno rasprodano</strong>}</p>
      <div aria-hidden><i style={{ width: `${(stock.left / (stock.left + stock.sold)) * 100}%` }} /></div>
    </div>
  );
}

function Price() {
  return (
    <div className="wv-price">
      {fmt(UNIT_PRICE)} <s>{fmt(OLD_PRICE)}</s> <em>−{Math.round((1 - UNIT_PRICE / OLD_PRICE) * 100)}%</em>
    </div>
  );
}

export default function VarenjeClient() {
  const [active, setActive] = useState(0);
  const [stock, setStock] = useState<Stock | null>(null);

  useEffect(() => {
    event("ViewContent", PIXEL);
    fetch("/api/varenje-stock").then((r) => r.json()).then((d) => setStock(d.left == null ? null : d)).catch(() => {});
  }, []);

  return (
    <main className="wv">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      <section className="wv-wrap wv-hero">
        <div className="wv-gallery">
          <SmartImage key={active} src={GALLERY[active].src} alt={GALLERY[active].alt} label="" radius={28} fit="contain" bg="#fff" eager />
          <div className="wv-thumbs">
            {GALLERY.map((g, i) => (
              <button key={g.src} type="button" aria-label={`Slika ${i + 1}: ${g.alt}`} aria-pressed={i === active} onClick={() => setActive(i)}>
                <SmartImage src={g.src} alt="" label="" radius={12} fit="contain" bg="#fff" minimal />
              </button>
            ))}
          </div>
        </div>

        <div className="wv-buy">
          <div>
            <h1>Milwaukee aparat za varenje</h1>
            <p className="wv-lead">Lagan inverter od 300 A za kapije, ograde i popravke oko kuće. Stiže sa kablovima, maskom i četkom.</p>
          </div>
          <div>
            <Price />
            <p className="wv-pay"><Banknote size={18} aria-hidden /> Ništa unaprijed, platite kuriru.</p>
          </div>
          <div className="wv-deal">
            <Countdown />
            <StockLine stock={stock} />
          </div>
          <button type="button" className="wv-btn" onClick={toForm}>
            Naruči, plaćam pouzećem <ArrowRight size={19} aria-hidden />
          </button>
          <ShipBox />
          <ul className="wv-trust">
            <li><Truck size={20} strokeWidth={1.7} aria-hidden /><strong>Besplatna dostava</strong>Širom BiH</li>
            <li><Banknote size={20} strokeWidth={1.7} aria-hidden /><strong>Pouzećem</strong>Platite kuriru</li>
            <li><RotateCcw size={20} strokeWidth={1.7} aria-hidden /><strong>Povrat 14 dana</strong>Ako je nekorišten</li>
          </ul>
        </div>
      </section>

      <section className="wv-wrap wv-section" id="naruci">
        <div className="wv-meet">
          <h2>Narudžba za manje od minute.</h2>
          <DjedMraz />
        </div>
        <div className="wv-order">
          <aside>
            <SmartImage src={IMG.kit} alt={PRODUCT} label="" ratio="4 / 3" radius={20} fit="contain" bg="#fff" />
            <div className="wv-order-head"><strong>{PRODUCT}</strong><Price /></div>
            <div className="wv-deal">
              <Countdown />
              <StockLine stock={stock} />
            </div>
            <ul className="wv-list">
              <li><Truck size={18} aria-hidden /> Besplatna dostava širom BiH</li>
              <li><Banknote size={18} aria-hidden /> Plaćate kuriru pri preuzimanju</li>
              <li><ShieldCheck size={18} aria-hidden /> Povrat u roku od 14 dana</li>
            </ul>
          </aside>
          <OrderForm />
        </div>
      </section>

      <section className="wv-wrap">
        <ul className="wv-stats">
          {STATS.map(({ Icon, value, label }) => (
            <li key={value}><Icon size={22} strokeWidth={1.7} aria-hidden /><strong>{value}</strong><span>{label}</span></li>
          ))}
        </ul>
      </section>

      <section className="wv-wrap wv-section">
        <h2>Pomaže vam da var ispadne uredan.</h2>
        <div className="wv-bento">
          <article className="wv-tile" data-wide>
            <div>
              <h3>Elektroda se ne lijepi</h3>
              <p>Kad elektroda zapne za materijal, anti‑stick smanji struju, pa je lakše odvojite i nastavite.</p>
            </div>
            <SmartImage src={IMG.right} alt="Prednja ploča sa ekranom i dugmetom" label="" radius={0} fit="contain" bg="#fff" />
          </article>
          <article className="wv-tile">
            <Zap size={28} strokeWidth={1.7} aria-hidden />
            <h3>Stabilan luk</h3>
            <p>Arc Force pojača struju kad se luk skrati, da se ne ugasi usred vara.</p>
          </article>
          <article className="wv-tile">
            <Fan size={28} strokeWidth={1.7} aria-hidden />
            <h3>Hladi se sam</h3>
            <p>Ventilator pozadi izbacuje toplotu dok radite.</p>
          </article>
        </div>
      </section>

      <Amperage />

      <section className="wv-white">
        <div className="wv-wrap wv-section wv-inside">
          <div>
            <h2>Šta stiže u paketu</h2>
            <ul className="wv-box">
              {IN_BOX.map(({ Icon, title, desc }) => (
                <li key={title}><Icon size={22} strokeWidth={1.7} aria-hidden /><span><strong>{title}</strong>{desc}</span></li>
              ))}
            </ul>
          </div>
          <SmartImage src={IMG.exploded} alt="Unutrašnjost aparata: elektronika, hladnjaci i ventilator" label="" ratio="3 / 2" radius={0} fit="contain" bg="#fff" />
        </div>
        <div className="wv-wrap wv-specs">
          <h2>Tehnički podaci</h2>
          <dl>{SPECS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </div>
      </section>

      <Reviews />

      <section className="wv-wrap wv-section wv-faq">
        <h2>Česta pitanja</h2>
        {FAQ.map((f, i) => (
          <details key={f.q} open={i === 0}>
            <summary>{f.q}<ChevronDown size={18} aria-hidden /></summary>
            <p>{f.a}</p>
          </details>
        ))}
        <div className="wv-last">
          <Price />
          <Countdown />
          <button type="button" className="wv-btn" onClick={toForm}>Naruči, plaćam pouzećem <ArrowRight size={19} aria-hidden /></button>
        </div>
      </section>
    </main>
  );
}
