"use client";

import { useEffect, useRef, useState } from "react";
import { useBlackNovember } from "@/lib/campaign";

/** Santa the welder, drawn in plain HTML + CSS. Eyes follow the pointer; a tap drops the mask and he welds. */
const LINES = [
  "Ho, ho, ho! Dodirnite me da nešto zavarim.",
  "Prvo maska na lice, pa tek onda elektroda!",
  "Rukavice obavezno. Varnice ne biraju.",
  "Ništa unaprijed. Platite kuriru kad paket stigne.",
  "Dostava je besplatna širom BiH, za 1 do 2 radna dana.",
];

export default function DjedMraz() {
  const season = useBlackNovember(); // leaves with the rest of the winter decor
  const [line, setLine] = useState(0);
  const [welding, setWelding] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    const look = (e: PointerEvent) => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height * 0.4);
      const d = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, d / 120) * 3;
      el.style.setProperty("--ex", `${(dx / d) * reach}px`);
      el.style.setProperty("--ey", `${(dy / d) * reach}px`);
    };
    window.addEventListener("pointermove", look, { passive: true });
    return () => { window.removeEventListener("pointermove", look); clearTimeout(timer.current); };
  }, []);

  if (!season.active) return null;

  const weld = () => {
    clearTimeout(timer.current);
    setLine((n) => (n + 1) % LINES.length);
    setWelding(true);
    timer.current = setTimeout(() => setWelding(false), 1900);
  };

  return (
    <div className="dm">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <p className="dm-say" aria-live="polite" key={line}>{LINES[line]}</p>
      <button ref={ref} type="button" className="dm-santa" data-welding={welding || undefined} onClick={weld} aria-label="Djed Mraz: dodirnite ga da zavari">
        <i className="dm-shadow" />
        <i className="dm-boot" /><i className="dm-boot" data-r />
        <i className="dm-arm" data-r><i className="dm-mitten" /></i>
        <i className="dm-body"><i className="dm-belt" /><i className="dm-hem" /></i>
        <i className="dm-arm"><i className="dm-mitten" /><i className="dm-tool" />
          <i className="dm-arc">{Array.from({ length: 10 }, (_, n) => <i key={n} style={{ "--a": `${n * 36}deg`, "--t": `${(n % 4) * 0.09}s` } as React.CSSProperties} />)}</i>
        </i>
        <i className="dm-head" />
        <i className="dm-cheek" /><i className="dm-cheek" data-r />
        <i className="dm-eye" /><i className="dm-eye" data-r />
        <i className="dm-beard" />
        <i className="dm-mouth" />
        <i className="dm-stache" /><i className="dm-stache" data-r />
        <i className="dm-nose" />
        <i className="dm-hat" /><i className="dm-pom" /><i className="dm-brim" />
        <i className="dm-mask" />
      </button>
    </div>
  );
}

const RED = "#D7192B";
const CSS = `
.dm { display: flex; align-items: center; justify-content: flex-end; gap: 14px; }
.dm-say { position: relative; max-width: 230px; margin-bottom: 60px !important; padding: 14px 18px !important; background: #fff; border: 1px solid rgba(0,0,0,.09); border-radius: 20px 20px 4px 20px; font-size: 16px; font-weight: 500; line-height: 1.4; animation: dm-pop .3s ease-out; }
.dm-santa { position: relative; flex: none; width: 200px; height: 232px; padding: 0; border: 0; background: none; -webkit-tap-highlight-color: transparent; touch-action: manipulation; }
.dm-santa i { position: absolute; display: block; }
.dm-shadow { left: 34px; bottom: 0; width: 132px; height: 12px; border-radius: 50%; background: rgba(0,0,0,.14); }
.dm-boot { left: 58px; top: 208px; width: 40px; height: 19px; border-radius: 14px 10px 6px 6px; background: #1D1D1F; }
.dm-boot[data-r] { left: 102px; border-radius: 10px 14px 6px 6px; }
.dm-body { left: 42px; top: 130px; width: 116px; height: 84px; border-radius: 50px 50px 26px 26px; background: ${RED}; overflow: hidden; }
.dm-belt { left: 0; top: 46px; width: 100%; height: 15px; background: #1D1D1F; }
.dm-belt::after { content: ""; position: absolute; left: 47px; top: -3px; width: 22px; height: 21px; box-sizing: border-box; border: 4px solid #F2B632; border-radius: 5px; }
.dm-hem { left: 0; bottom: 0; width: 100%; height: 12px; background: #fff; }
.dm-arm { left: 30px; top: 140px; width: 30px; height: 62px; border-radius: 15px; background: #BF1525; transform-origin: 15px 13px; transform: rotate(38deg); transition: transform .35s ease; }
.dm-arm[data-r] { left: 140px; transform: rotate(-30deg); animation: dm-wave 5s ease-in-out infinite; }
.dm-mitten { left: -2px; top: 46px; width: 34px; height: 30px; border-radius: 8px 8px 15px 15px; background: #2F6B3C; border-top: 9px solid #fff; box-sizing: border-box; }
.dm-tool { left: 9px; top: 70px; width: 12px; height: 20px; border-radius: 3px 3px 5px 5px; background: #2C2C2E; }
.dm-tool::after { content: ""; position: absolute; left: 4.5px; top: 20px; width: 3px; height: 16px; background: #A9A9AE; }
.dm-arc { left: 15px; top: 107px; width: 0; height: 0; opacity: 0; }
.dm-arc::before { content: ""; position: absolute; left: -13px; top: -13px; width: 26px; height: 26px; border-radius: 50%; background: radial-gradient(circle, #fff 18%, #BFE3FF 42%, rgba(120,190,255,0) 72%); }
.dm-arc i { left: -1.5px; top: -1.5px; width: 3px; height: 9px; border-radius: 3px; background: #FFA51F; }
.dm-head { left: 56px; top: 56px; width: 88px; height: 82px; border-radius: 44px; background: #F7CDAC; }
.dm-eye { left: 78px; top: 82px; width: 10px; height: 13px; border-radius: 50%; background: #1D1D1F; transform: translate(var(--ex, 0), var(--ey, 0)); animation: dm-blink 4.5s infinite; }
.dm-eye::after { content: ""; position: absolute; left: 5px; top: 2px; width: 3.5px; height: 3.5px; border-radius: 50%; background: #fff; }
.dm-eye[data-r] { left: 112px; }
.dm-cheek { left: 62px; top: 95px; width: 17px; height: 11px; border-radius: 50%; background: #F0A28B; }
.dm-cheek[data-r] { left: 121px; }
.dm-beard { left: 48px; top: 104px; width: 104px; height: 68px; border-radius: 26px 26px 52px 52px; background: #fff; box-shadow: 0 2px 0 rgba(0,0,0,.07); }
.dm-mouth { left: 92px; top: 118px; width: 16px; height: 9px; border-radius: 3px 3px 10px 10px; background: #A8323A; transition: height .2s; }
.dm-santa:hover .dm-mouth { height: 13px; }
.dm-stache { left: 68px; top: 101px; width: 35px; height: 18px; border-radius: 18px 14px 16px 22px; background: #F1F1F4; transform: rotate(-10deg); }
.dm-stache[data-r] { left: 97px; border-radius: 14px 18px 22px 16px; transform: rotate(10deg); }
.dm-nose { left: 91px; top: 93px; width: 18px; height: 15px; border-radius: 50%; background: #E88A70; }
.dm-hat { left: 54px; top: 4px; width: 100px; height: 60px; background: ${RED}; clip-path: path("M0 60 C4 20 34 0 62 2 C84 4 98 20 100 38 L84 34 C90 44 92 52 92 60 Z"); }
.dm-pom { left: 138px; top: 32px; width: 25px; height: 25px; border-radius: 50%; background: #fff; box-shadow: 0 2px 0 rgba(0,0,0,.08); transform-origin: 0 -14px; animation: dm-swing 3s ease-in-out infinite; }
.dm-brim { left: 47px; top: 53px; width: 106px; height: 21px; border-radius: 11px; background: #fff; box-shadow: 0 2px 0 rgba(0,0,0,.08); }
.dm-mask { left: 51px; top: 66px; width: 98px; height: 92px; border-radius: 16px 16px 42px 42px; background: linear-gradient(90deg, #2C2C2E, #48484A 50%, #2C2C2E); transform-origin: 50% 0; transform: perspective(400px) rotateX(92deg); opacity: 0; transition: transform .28s ease, opacity .1s; }
.dm-mask::after { content: ""; position: absolute; left: 17px; top: 17px; width: 64px; height: 27px; box-sizing: border-box; border: 4px solid #1D1D1F; border-radius: 7px; background: #35564A; }
[data-welding] .dm-mask { transform: perspective(400px) rotateX(0); opacity: 1; }
[data-welding] .dm-mask::after { animation: dm-glass .16s steps(2) .25s 10; }
[data-welding] .dm-arm:not([data-r]) { transform: rotate(16deg); }
[data-welding] .dm-arc { animation: dm-arc .16s steps(2) .25s 10; }
[data-welding] .dm-arc i { animation: dm-spark .42s ease-out var(--t) infinite; }
@keyframes dm-pop { from { opacity: 0; transform: translateY(6px); } }
@keyframes dm-wave { 0%, 62%, 100% { transform: rotate(-30deg); } 70%, 82% { transform: rotate(-140deg); } 76%, 88% { transform: rotate(-115deg); } }
@keyframes dm-blink { 0%, 95%, 100% { height: 13px; } 97% { height: 2px; } }
@keyframes dm-swing { 50% { transform: rotate(-9deg); } }
@keyframes dm-arc { from { opacity: 1; } to { opacity: .65; } }
@keyframes dm-glass { from { background: #B9F2D2; } to { background: #4E7F6B; } }
@keyframes dm-spark { from { transform: rotate(var(--a)) translateY(-6px); opacity: 1; } to { transform: rotate(var(--a)) translateY(-34px); opacity: 0; } }
@media (max-width: 900px) {
  .dm { justify-content: space-between; margin-bottom: -4px; }
  .dm-say { flex: 1; font-size: 15px; margin-bottom: 50px !important; }
  .dm-santa { zoom: .82; }
}
@media (prefers-reduced-motion: reduce) { .dm, .dm * , .dm *::after { animation: none !important; } [data-welding] .dm-arc { opacity: 1; } }
`;
