"use client";

import { useEffect, useState } from "react";

/** Orders placed before this hour (Sarajevo time, Mon–Fri) leave the same day. */
export const SHIP_CUTOFF_HOUR = 14;

type Ship =
  | { kind: "today"; h: string; m: string; s: string }
  | { kind: "tomorrow" }
  | { kind: "monday" };

function sarajevoNow() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Sarajevo", weekday: "short", hour: "numeric", minute: "numeric", second: "numeric", hour12: false,
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value || "0";
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { day, h: Number(get("hour")) % 24, m: Number(get("minute")), s: Number(get("second")) };
}

/** Real shipping deadline: "šaljemo danas" countdown before the cutoff, otherwise the next shipping day. */
export function useShipping(): Ship | null {
  const [ship, setShip] = useState<Ship | null>(null);

  useEffect(() => {
    const tick = () => {
      const { day, h, m, s } = sarajevoNow();
      const weekday = day >= 1 && day <= 5;
      if (weekday && h < SHIP_CUTOFF_HOUR) {
        const left = (SHIP_CUTOFF_HOUR * 3600) - (h * 3600 + m * 60 + s);
        setShip({
          kind: "today",
          h: String(Math.floor(left / 3600)),
          m: String(Math.floor((left % 3600) / 60)).padStart(2, "0"),
          s: String(left % 60).padStart(2, "0"),
        });
      } else if (day >= 1 && day <= 4) {
        setShip({ kind: "tomorrow" });
      } else {
        setShip({ kind: "monday" });
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return ship;
}

/** Today's real order count for this product (from /api/makita-today). */
export function useOrdersToday() {
  const [n, setN] = useState<number | null>(null);
  useEffect(() => {
    fetch("/api/makita-today").then((r) => r.json()).then((d) => setN(d.today ?? 0)).catch(() => setN(0));
  }, []);
  return n;
}
