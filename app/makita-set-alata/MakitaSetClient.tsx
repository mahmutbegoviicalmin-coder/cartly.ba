"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { event } from "@/lib/fbpixel";
import { ShipNote } from "@/components/store/ShipNote";
import OrderForm from "./OrderForm";
import Gallery from "./Gallery";
import { OfferCard, OrderButton, StickyBar } from "./Deal";
import { CONTENT_ID, FAQ, IMG, JOBS, KIT, PIECES, PRICE, PRODUCT } from "./product";

const PIXEL = { content_name: PRODUCT, content_ids: [CONTENT_ID], content_type: "product", value: PRICE, currency: "BAM" };

const CSS = `
.ms { font-family: var(--font-ms), system-ui, sans-serif; }
.ms-h { font-weight:600; letter-spacing:-.03em; }
.ms-btn { display:inline-flex; align-items:center; justify-content:center; border-radius:999px; font-weight:600; transition: background-color 160ms ease, transform 160ms cubic-bezier(.22,1,.36,1); }
.ms-btn:active { transform: scale(.98); }
.ms-btn:disabled { opacity:.6; cursor:not-allowed; }
.ms-btn-red { background:#D81F2E; color:#fff; }
.ms-btn-teal { background:#007380; color:#fff; }
.ms :is(a,button,summary,[tabindex]):focus-visible { outline:3px solid #007380; outline-offset:3px; }
.ms-hat { position:absolute; top:-22px; right:-14px; transform: rotate(18deg); transform-origin: 40% 90%; transition: transform 240ms cubic-bezier(.22,1,.36,1); pointer-events:none; }
.ms-volt { position:absolute; left:50%; top:0; transform:translateX(-50%); font-weight:700; font-size:min(46vw,300px); line-height:.78; letter-spacing:-.05em; color:#BFD9DB; white-space:nowrap; user-select:none; pointer-events:none; }
.ms-arrow { position:absolute; top:54%; display:flex; width:44px; height:44px; margin-top:-22px; align-items:center; justify-content:center; border-radius:50%; background:#fff; color:#0B2A2D; box-shadow:0 1px 2px rgba(11,42,45,.08), 0 6px 16px -6px rgba(11,42,45,.25); transition: background-color 160ms ease, color 160ms ease; }
.ms-thumb { background:#fff; box-shadow: 0 0 0 1px rgba(11,42,45,.07); transition: box-shadow 160ms ease, transform 160ms cubic-bezier(.22,1,.36,1); }
.ms-thumb[aria-current=true] { box-shadow: 0 0 0 2px #007380; }
.ms-bar { transition: transform 260ms cubic-bezier(.22,1,.36,1), visibility 260ms; box-shadow:0 0 0 1px rgba(11,42,45,.06), 0 16px 40px -12px rgba(11,42,45,.4); }
.ms-bar-off { transform: translateY(150%); visibility:hidden; }
@media (min-width:1024px) { .ms-volt { font-size:min(27vw,390px); } }
@media (hover:hover) and (pointer:fine) {
  .ms-slide { perspective:1100px; }
  .ms-obj { transform: rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg)); transition: transform 240ms cubic-bezier(.22,1,.36,1); }
  .ms-slide:hover .ms-obj { transform: rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg)) scale(1.04); }
  .ms-btn-red:hover { background:#B81624; }
  .ms-btn-teal:hover { background:#005F6A; }
  .ms-btn:hover .ms-hat { transform: rotate(-4deg); }
  .ms-arrow:hover { background:#0B2A2D; color:#fff; }
  .ms-thumb:hover { transform: translateY(-3px); }
}
.ms-input { transition: border-color 160ms ease, box-shadow 160ms ease; }
.ms-input::placeholder { color:#7B8C8B; }
.ms-input:focus { border-color:#007380; box-shadow:0 0 0 3px rgba(0,115,128,.2); }
.ms-faq summary::-webkit-details-marker { display:none; }
.ms-faq svg { transition: transform 160ms ease; } .ms-faq[open] svg { transform: rotate(180deg); }
@media (prefers-reduced-motion: reduce) { .ms * { transition:none !important; } .ms-obj { transform:none !important; } }
`;

export default function MakitaSetClient() {
  const [job, setJob]   = useState<string | null>(null);
  const [inside, setInside] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const uses = JOBS.find(j => j.id === job)?.uses;

  useEffect(() => { event("ViewContent", { ...PIXEL, content_category: "Alati" }); }, []);

  const startCheckout = useCallback(() => event("InitiateCheckout", { ...PIXEL, num_items: 1 }), []);
  const toOrder = () => {
    startCheckout();
    document.getElementById("narudzba")?.scrollIntoView({ behavior: "smooth" });
  };
  const onDone = (n: string) => {
    setDone(n);
    requestAnimationFrame(() => document.getElementById("narudzba")?.scrollIntoView({ behavior: "smooth" }));
  };

  return (
    <div className="ms overflow-x-clip bg-white text-[#10201F] antialiased">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      <main>
        {/* Hero: the product in front of its voltage, one offer card */}
        <section className="overflow-hidden bg-[#E9F0F0]">
          <header className="mx-auto flex h-[76px] max-w-[1200px] items-end justify-between px-5 pb-2 sm:h-[96px] sm:items-center sm:px-8 sm:pb-0">
            <a href="/" className="flex h-11 items-center text-[22px] font-semibold tracking-[-0.03em]">cartly.ba</a>
            <OrderButton onClick={toOrder} className="h-11 pl-6 pr-8 text-[15px]">Naruči</OrderButton>
          </header>

          <div className="mx-auto grid max-w-[1200px] grid-cols-1 px-5 pb-8 sm:px-8 lg:grid-cols-[440px_1fr] lg:grid-rows-[auto_auto] lg:content-center lg:gap-x-16 lg:gap-y-8 lg:pb-14">
            <div className="lg:self-end">
              <h1 className="ms-h text-[30px] leading-[1.12] lg:text-[52px] lg:leading-[1.06]">
                Bušilica i sav alat u&nbsp;jednom koferu
              </h1>
              <p className="mt-1.5 text-[14.5px] leading-[1.5] text-[#3A4E4D] lg:mt-4 lg:text-[18px]">Makita set sa dvije baterije i punjačem</p>
            </div>
            <div className="mt-3 min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:self-center"><Gallery /></div>
            <div className="mt-3 lg:mt-0 lg:self-start"><OfferCard onOrder={toOrder} /></div>
          </div>
        </section>

        {/* The case and its packing list; picking a job marks the tools it needs */}
        <section className="mx-auto max-w-[1240px] px-5 py-16 sm:px-8 lg:py-28">
          <h2 className="ms-h max-w-[720px] text-[30px] leading-[1.14] sm:text-[46px]">Sve što je u koferu</h2>
          <p className="mt-3 text-[16px] leading-[1.5] text-[#3A4E4D] lg:text-[18px]">{PIECES} komada alata i pribora u jednom koferu</p>

          <div className="mt-8 grid grid-cols-1 gap-10 lg:mt-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
            <div className="lg:sticky lg:top-8 lg:self-start">
              <Image src={IMG.kit} alt="Otvoren kofer Makita seta: bušilica, baterije, punjač i ručni alat" width={1200} height={1200} sizes="(max-width:1023px) 100vw, 620px" className="h-auto w-full rounded-[28px] bg-[#EEF3F2]" />
            </div>

            <div>
              <p id="ms-jobs" className="text-[16px]">Odaberite posao i vidite šta vam za njega treba:</p>
              <div role="group" aria-labelledby="ms-jobs" className="mt-4 flex flex-wrap gap-2">
                {JOBS.map(j => (
                  <button
                    key={j.id} type="button" aria-pressed={job === j.id} onClick={() => setJob(job === j.id ? null : j.id)}
                    className={`h-11 rounded-full border px-5 text-[14.5px] font-medium transition-colors ${job === j.id ? "border-[#007380] bg-[#007380] text-white" : "border-[#B9C6C5] hover:border-[#007380]"}`}
                  >
                    {j.label}
                  </button>
                ))}
              </div>

              {KIT.map(g => (
                <div key={g.title} className="mt-8">
                  <h3 className="text-[20px] font-semibold">{g.title}</h3>
                  <ul className="mt-2">
                    {g.items.map(it => {
                      const on = !uses || uses.includes(it.id);
                      return (
                        <li key={it.id} className={`flex min-h-12 items-center gap-3 border-b border-[#DCE4E3] text-[15.5px] transition-opacity duration-200 ${on ? "" : "opacity-30"}`}>
                          <span className="w-8 shrink-0 font-semibold tabular-nums">{it.qty}×</span>
                          <span className="flex-1">{it.name}</span>
                          {uses && on && <Check size={20} strokeWidth={2.5} className="text-[#007380]" aria-label="treba za ovaj posao" />}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* The drill, closed and taken apart */}
        <section className="bg-[#E6EFEE]">
          <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-6 px-5 py-14 sm:px-8 lg:grid-cols-[1fr_1.3fr] lg:gap-16 lg:py-20">
            <div>
              <h2 className="ms-h text-[30px] leading-[1.14] sm:text-[46px]">Buši i zavrće bez kabla</h2>
              <p className="mt-4 max-w-[440px] text-[16px] leading-[1.55] text-[#3A4E4D]">
                Prstenom iza glave birate koliko jako zavrće. Dok radite s jednom baterijom, druga se puni.
              </p>
              <div role="group" aria-label="Prikaz bušilice" className="mt-6 grid grid-cols-2 gap-1 rounded-full bg-white p-1 sm:inline-grid">
                {[["Bušilica", false], ["Iznutra", true]].map(([label, v]) => (
                  <button key={String(label)} type="button" aria-pressed={inside === v} onClick={() => setInside(v as boolean)}
                    className={`h-12 rounded-full px-6 text-[16px] font-medium transition-colors ${inside === v ? "bg-[#007380] text-white" : "text-[#10201F] hover:bg-[#E6EFEE]"}`}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="relative aspect-square w-full max-w-[620px] justify-self-center">
              <Image src={IMG.drill} alt="Makita 48V bušilica" fill sizes="(max-width:1023px) 100vw, 620px" aria-hidden={inside} className={`object-contain transition-opacity duration-200 ${inside ? "opacity-0" : ""}`} />
              <Image src={IMG.exploded} alt="Ilustracija bušilice rastavljene na dijelove" fill sizes="(max-width:1023px) 100vw, 620px" aria-hidden={!inside} className={`object-contain transition-opacity duration-200 ${inside ? "" : "opacity-0"}`} />
            </div>
          </div>
        </section>

        {/* Order */}
        <section id="narudzba" className="bg-[#0B2A2D] text-white">
          <div className="mx-auto grid max-w-[1240px] grid-cols-1 gap-8 px-5 py-16 sm:px-8 lg:grid-cols-[1fr_520px] lg:gap-16 lg:py-24">
            <div>
              <h2 className="ms-h text-[30px] leading-[1.14] sm:text-[46px]">Naručite sada, platite kuriru</h2>
              <p className="mt-4 max-w-[440px] text-[16px] leading-[1.55] text-white/80">
                Upišite adresu i set šaljemo na nju. Ne plaćate ništa unaprijed i ne treba vam kartica.
              </p>
            </div>
            {done !== null ? (
              <div role="status" className="rounded-[28px] bg-white p-6 text-[#10201F] sm:p-10">
                <h3 className="text-[28px] font-semibold leading-tight">Narudžba je zaprimljena</h3>
                {done && <p className="mt-2 text-[15px] text-[#4B5F5E]">Broj narudžbe: {done}</p>}
                <p className="mt-4 text-[16px] leading-[1.55]">Hvala vam. Paket stiže na vašu adresu za 1–2 radna dana, a plaćate kuriru pri preuzimanju.</p>
                <ShipNote />
                <a href="/" className="ms-btn ms-btn-teal mt-6 h-[52px] w-full text-[16px]">Nazad na početnu</a>
              </div>
            ) : (
              <OrderForm onStart={startCheckout} onDone={onDone} />
            )}
          </div>
        </section>

        <section className="mx-auto max-w-[1240px] px-5 py-16 sm:px-8 lg:grid lg:grid-cols-[1fr_2fr] lg:gap-16 lg:py-24">
          <h2 className="ms-h text-[26px] leading-[1.15] sm:text-[34px]">Pitanja prije narudžbe</h2>
          <div className="mt-6 lg:mt-0">
            {FAQ.map(({ q, a }) => (
              <details key={q} className="ms-faq border-b border-[#DCE4E3]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-[18px] font-medium">
                  {q}<ChevronDown size={20} strokeWidth={1.75} className="shrink-0" />
                </summary>
                <p className="max-w-[620px] pb-6 text-[16px] leading-[1.6] text-[#4B5F5E]">{a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-[#DCE4E3] px-5 py-8 text-[15px] text-[#4B5F5E] sm:px-8">
        <div className="mx-auto flex max-w-[1240px] flex-wrap justify-between gap-2"><span>© 2026 cartly.ba</span><span>Dostava po cijeloj BiH</span></div>
      </footer>

      <StickyBar hidden={done !== null} />
    </div>
  );
}
