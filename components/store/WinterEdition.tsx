"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Winter edition: a snow cap on every order button.
 * Mounted once in the root layout. Delete this file and its <WinterEdition /> to switch it off.
 */

const CTA_TEXT = /naru[cč]i|po[sš]alji narud|potvrdi narud|kupi(te)? sada/i;
const SKIP = ["/admin", "/dobavljac", "/api"];
// Product pages where the snow cap covered the order button and looked broken.
const SKIP_EXACT = ["/makita-brusilica"];

function tagButtons(root: ParentNode) {
  root.querySelectorAll<HTMLElement>("button, a, [role='button']").forEach((el) => {
    if (el.dataset.winter) return;
    const text = (el.textContent || "").trim();
    if (!text || text.length > 40 || !CTA_TEXT.test(text)) return;
    el.dataset.winter = "1";
    if (getComputedStyle(el).position === "static") el.classList.add("winter-rel");
    const cap = document.createElement("span");
    cap.className = "winter-cap";
    cap.setAttribute("aria-hidden", "true");
    el.appendChild(cap);
  });
}

export function WinterEdition() {
  const path = usePathname() || "/";
  const off = SKIP.some((p) => path.startsWith(p)) || SKIP_EXACT.includes(path);

  useEffect(() => {
    if (off) return;
    tagButtons(document.body);
    const mo = new MutationObserver(() => tagButtons(document.body));
    mo.observe(document.body, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, [off, path]);

  return null;
}
