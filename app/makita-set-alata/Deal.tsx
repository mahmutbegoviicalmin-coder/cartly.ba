"use client";

import { useEffect, useId, useState } from "react";
import Image from "next/image";
import { AlarmClock, Banknote, BatteryFull, ShoppingBag, Truck } from "lucide-react";
import { pad2, priceEnd, useCountdownTo } from "@/lib/campaign";
import { openQuickOrder } from "@/components/store/QuickOrder";
import { DELIVERY, IMG, km, OLD_PRICE, PRICE, SLUG } from "./product";

/** Red order button; wears a Santa hat while the December campaign runs. */
export function OrderButton({ onClick, className = "", children }: { onClick: () => void; className?: string; children: React.ReactNode }) {
  const t = useCountdownTo(priceEnd(SLUG));
  const id = useId().replace(/:/g, "");
  return (
    <button type="button" data-winter="1" onClick={onClick} className={`ms-btn ms-btn-red relative ${className}`}>
      {children}
      {t.active && (
        <svg className="ms-hat" viewBox="0 0 64 54" width="46" height="39" aria-hidden="true">
          <defs>
            <linearGradient id={`${id}a`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F0323F" /><stop offset="1" stopColor="#A80F1D" /></linearGradient>
            <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#DCE6E8" /></linearGradient>
          </defs>
          <path d="M9 40C10 20 21 5 37 5c12 0 19 9 20 24-4-6-8-9-13-10 4 6 6 13 6 21Z" fill={`url(#${id}a)`} />
          <path d="M44 19c-5-2-9-1-13 2 6 0 10 6 11 19h8c0-8-2-15-6-21Z" fill="#8E0C18" opacity=".45" />
          <rect x="4" y="36" width="50" height="14" rx="7" fill={`url(#${id}b)`} />
          <circle cx="57" cy="32" r="6.5" fill={`url(#${id}b)`} />
        </svg>
      )}
    </button>
  );
}

const FACTS = [
  { icon: Truck,       a: "Dostava",   b: "1–2 radna dana" },
  { icon: Banknote,    a: "Plaćate",   b: "kuriru" },
  { icon: BatteryFull, a: "Uključene", b: "2 baterije" },
];

/** Price, time left and the order button in one card. The time is the real end of the campaign. */
export function OfferCard({ onOrder }: { onOrder: () => void }) {
  const t = useCountdownTo(priceEnd(SLUG));
  const cells: [string, string][] = [[String(t.days), t.days === 1 ? "dan" : "dana"], [pad2(t.hours), "sati"], [pad2(t.minutes), "min"], [pad2(t.seconds), "sek"]];
  const [whole, cents] = PRICE.toFixed(2).split(".");

  return (
    <div id="ponuda" className="rounded-[28px] bg-white p-4 shadow-[0_1px_2px_rgba(11,42,45,.06),0_18px_40px_-18px_rgba(11,42,45,.25)] sm:p-6">
      {t.active && (
        <div className="mb-3 flex items-center gap-2.5 rounded-[20px] bg-[#FDEEEF] p-2 pr-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] bg-[#D81F2E] text-white"><AlarmClock size={20} strokeWidth={2} /></span>
          <p className="flex-1 whitespace-nowrap text-[13px] font-medium leading-[1.3] text-[#8F1420]">Akcija<br />ističe za</p>
          <div className="flex gap-1" role="timer" aria-label="Vrijeme do kraja akcije">
            {cells.map(([n, l]) => (
              <span key={l} className="w-[34px] text-center min-[375px]:w-[38px] text-[#8F1420]">
                <b className="block text-[19px] font-semibold leading-[1.15]">{t.mounted ? n : "–"}</b>
                <span className="block text-[11px] leading-none">{l}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between gap-2 px-1">
        <p className="flex items-start whitespace-nowrap font-semibold leading-none text-[#0B2A2D]" aria-label={km(PRICE)}>
          <span className="text-[60px] leading-[.95] tracking-[-0.045em] sm:text-[76px]">{whole}</span>
          <span className="ml-2 mt-[7px] flex flex-col items-center gap-[5px] sm:mt-[9px] sm:gap-[7px]">
            <span className="text-[25px] leading-[.8] tracking-[-0.02em] sm:text-[32px]">{cents}</span>
            <span className="text-[17px] leading-none sm:text-[21px]">KM</span>
          </span>
        </p>
        <div className="flex flex-col items-end gap-2">
          <p className="pr-1 text-[18px] font-medium leading-none text-[#5B6C6B] sm:text-[21px]">
            <span className="sr-only">Stara cijena </span><s className="decoration-[#D81F2E] decoration-2">{km(OLD_PRICE)}</s>
          </p>
          <p className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#EDF3F3] px-3 py-2 text-[13px] font-medium text-[#0B2A2D]">
            <Truck size={16} strokeWidth={2} className="text-[#007380]" /> + {km(DELIVERY)}
          </p>
        </div>
      </div>

      <OrderButton onClick={onOrder} className="mt-3.5 h-[60px] w-full gap-2.5 text-[18px]">
        <ShoppingBag size={21} strokeWidth={2} /> Naruči set
      </OrderButton>

      <ul className="mt-4 grid grid-cols-3 gap-2">
        {FACTS.map(({ icon: Icon, a, b }) => (
          <li key={b} className="flex flex-col items-center gap-1.5 text-center text-[12px] leading-[1.35] text-[#3A4E4D] sm:text-[13px]">
            <Icon size={22} strokeWidth={1.75} className="text-[#007380]" />
            <span>{a}<br /><b className="whitespace-nowrap font-semibold text-[#0B2A2D]">{b}</b></span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Bottom bar: only while neither the offer card nor the order form is on screen. */
export function StickyBar({ hidden }: { hidden: boolean }) {
  const t = useCountdownTo(priceEnd(SLUG));
  const [covered, setCovered] = useState(true);

  useEffect(() => {
    const seen = new Set<Element>();
    const io = new IntersectionObserver(es => {
      es.forEach(e => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
      setCovered(seen.size > 0);
    });
    document.querySelectorAll("#ponuda, #narudzba").forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className={`ms-bar fixed inset-x-3 z-[90] mx-auto max-w-[520px] rounded-[26px] bg-white p-2.5 ${hidden || covered ? "ms-bar-off" : ""}`} style={{ bottom: "max(12px, env(safe-area-inset-bottom))" }}>
      <div className="flex items-center gap-3">
        <span className="relative h-14 w-14 shrink-0 rounded-[18px] bg-[#EDF3F3]">
          <Image src={IMG.set} alt="" fill sizes="56px" className="object-contain p-1" />
        </span>
        <div className="min-w-0 flex-1 whitespace-nowrap">
          <p className="text-[21px] font-semibold leading-none tracking-[-0.02em] text-[#0B2A2D]">{km(PRICE)} <s className="ml-1 hidden text-[14px] font-medium tracking-normal text-[#5B6C6B] min-[480px]:inline">{km(OLD_PRICE)}</s></p>
          <p className="mt-2 flex items-center gap-1 text-[12.5px] font-medium leading-none tabular-nums text-[#B71725]">
            {t.active && t.mounted
              ? <><AlarmClock size={14} strokeWidth={2} /> {t.days > 0 && `${t.days} d `}{pad2(t.hours)}:{pad2(t.minutes)}:{pad2(t.seconds)}</>
              : <span className="text-[#3A4E4D]">Plaćate kuriru</span>}
          </p>
        </div>
        <OrderButton onClick={openQuickOrder} className="h-14 shrink-0 pl-6 pr-8 text-[17px] sm:pl-9 sm:pr-11">Naruči</OrderButton>
      </div>
    </div>
  );
}
