"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { GALLERY } from "./product";

/** Cutouts pass in front of a fixed "48V". Swipe on phones; arrows, thumbnails and tilt on desktop. */
export default function Gallery() {
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);

  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const n = (i + GALLERY.length) % GALLERY.length;
    el.scrollTo({ left: n * el.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  const tilt = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 14}deg`);
    e.currentTarget.style.setProperty("--rx", `${(0.5 - (e.clientY - r.top) / r.height) * 10}deg`);
  };
  const level = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty("--ry", "0deg");
    e.currentTarget.style.setProperty("--rx", "0deg");
  };

  return (
    <div role="region" aria-roledescription="galerija" aria-label="Slike Makita seta">
      <div className="relative -mx-5 sm:mx-0">
        <p aria-hidden className="ms-volt">48V</p>
        <div
          ref={track} tabIndex={0} aria-label="Prevucite za sljedeću sliku"
          onScroll={e => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
          onKeyDown={e => {
            if (e.key === "ArrowRight") { e.preventDefault(); go(at + 1); }
            if (e.key === "ArrowLeft")  { e.preventDefault(); go(at - 1); }
          }}
          className="no-scrollbar relative flex h-[min(35svh,calc(100svh-520px))] max-h-[400px] min-h-[200px] snap-x snap-mandatory overflow-x-auto lg:h-[min(600px,calc(100svh-250px))] lg:max-h-none lg:min-h-[400px]"
        >
          {GALLERY.map((g, i) => (
            <div key={g.src} onPointerMove={tilt} onPointerLeave={level} className="ms-slide relative h-full w-full shrink-0 snap-center">
              <div className="ms-obj absolute inset-x-5 bottom-1 top-[50px] lg:inset-x-8 lg:bottom-3 lg:top-[92px]">
                <Image
                  src={g.src} alt={g.alt} fill priority={i === 0} loading={i === 0 ? undefined : "eager"} decoding={i === 0 ? "sync" : "async"}
                  sizes="(max-width:1023px) 90vw, 640px" draggable={false} className="object-contain"
                />
              </div>
            </div>
          ))}
        </div>
        <button type="button" aria-label="Prethodna slika" onClick={() => go(at - 1)} className="ms-arrow left-3 lg:left-0"><ChevronLeft size={22} strokeWidth={2} /></button>
        <button type="button" aria-label="Sljedeća slika" onClick={() => go(at + 1)} className="ms-arrow right-3 lg:right-0"><ChevronRight size={22} strokeWidth={2} /></button>
      </div>

      <div className="mt-2 flex justify-center gap-2.5 lg:mt-4 lg:gap-3">
        {GALLERY.map((g, i) => (
          <button key={g.src} type="button" aria-label={`Slika ${i + 1}: ${g.alt}`} aria-current={at === i} onClick={() => go(i)} className="ms-thumb relative h-[46px] w-[46px] rounded-[14px] lg:h-[76px] lg:w-[76px] lg:rounded-[20px]">
            <Image src={g.src} alt="" fill sizes="76px" className="object-contain p-1.5" />
          </button>
        ))}
      </div>
    </div>
  );
}
