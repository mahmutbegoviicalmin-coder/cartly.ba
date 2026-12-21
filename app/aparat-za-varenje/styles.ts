import { INK, INK2, MUTED, BG, PAGE, WHITE, LINE, SALE, F } from "./theme";

export const CSS = `
.wv { background: ${PAGE}; color: ${INK}; font-family: ${F}; -webkit-font-smoothing: antialiased; overflow-x: clip; }
.wv *, .wv *::before, .wv *::after { box-sizing: border-box; }
.wv :is(h1, h2, h3, p, ul, dl, dd, figure, blockquote) { margin: 0; padding: 0; }
.wv ul { list-style: none; }
.wv button { font-family: inherit; cursor: pointer; }
.wv :is(button, summary, input):focus-visible { outline: 3px solid rgba(215,0,21,.35); outline-offset: 2px; }
.wv-wrap { max-width: 1180px; margin: 0 auto; padding-inline: 20px; }
.wv-section { padding-block: 88px; scroll-margin-top: 8px; }
.wv h1 { font-size: clamp(36px, 5vw, 56px); line-height: 1.04; font-weight: 600; letter-spacing: -.045em; text-wrap: balance; }
.wv h2 { font-size: clamp(30px, 4vw, 46px); line-height: 1.08; font-weight: 600; letter-spacing: -.04em; text-wrap: balance; margin-bottom: 32px; }
.wv h3 { font-size: 22px; line-height: 1.2; font-weight: 600; letter-spacing: -.025em; }
.wv-lead { font-size: 18px; line-height: 1.5; color: ${MUTED}; }
.wv h1 + .wv-lead { margin-top: 14px; }


.wv-hero { display: grid; grid-template-columns: 1.08fr 1fr; gap: 56px; padding-block: 40px 56px; align-items: center; }
.wv-gallery { min-width: 0; }
.wv-thumbs { display: grid; grid-template-columns: repeat(4, 76px); gap: 10px; margin-top: 12px; }
.wv-thumbs button { padding: 3px; border: 2px solid transparent; border-radius: 16px; background: ${WHITE}; }
.wv-thumbs button[aria-pressed=true] { border-color: ${INK}; }
.wv-buy { display: flex; flex-direction: column; gap: 24px; min-width: 0; }
.wv-price { font-size: 46px; font-weight: 700; letter-spacing: -.04em; line-height: 1; font-variant-numeric: tabular-nums; }
.wv-price { display: flex; align-items: center; gap: 10px; white-space: nowrap; }
.wv-price s { font-size: .42em; font-weight: 500; letter-spacing: -.02em; color: ${MUTED}; }
.wv-price em { font-style: normal; font-size: 14px; font-weight: 600; letter-spacing: 0; line-height: 1; padding: 7px 10px; border-radius: 99px; background: ${SALE}; color: ${WHITE}; }
.wv-deal { display: flex; flex-direction: column; gap: 16px; padding: 18px 20px; border-radius: 20px; background: rgba(215,0,21,.06); }
.wv-deal:empty { display: none; }
.wv-count { display: flex; align-items: center; justify-content: space-between; gap: 8px 16px; flex-wrap: wrap; }
.wv-count > span { font-size: 16px; font-weight: 600; }
.wv-count div { display: flex; gap: 12px; }
.wv-count b { font-size: 25px; font-weight: 700; letter-spacing: -.02em; color: ${SALE}; font-variant-numeric: tabular-nums; }
.wv-count small { font-size: 13px; font-weight: 500; letter-spacing: 0; color: ${INK2}; margin-left: 3px; }
.wv-stock p { font-size: 15px; }
.wv-stock strong { font-weight: 700; }
.wv-stock div { height: 6px; margin-top: 8px; border-radius: 6px; background: rgba(215,0,21,.14); overflow: hidden; }
.wv-stock i { display: block; height: 100%; border-radius: 6px; background: ${SALE}; }
.wv-pay { display: flex; align-items: center; gap: 8px; margin-top: 10px !important; font-size: 15px; font-weight: 500; color: ${INK2}; }
.wv-ship { display: flex; align-items: center; gap: 14px; font-size: 15px; line-height: 1.4; min-height: 42px; }
.wv-ship svg { color: ${SALE}; flex-shrink: 0; }
.wv-ship strong { font-weight: 600; }
.wv-ship b { color: ${SALE}; font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap; }

.wv-btn { width: 100%; min-height: 58px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 0 24px; border: 0; border-radius: 980px; background: ${SALE}; color: ${WHITE}; font-size: 18px; font-weight: 600; letter-spacing: -.01em; transition: background .18s, transform .18s; }
.wv-btn:hover { background: #B80012; }
.wv-btn:active { transform: scale(.985); }

.wv-trust { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.wv-trust li { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 3px; font-size: 13px; color: ${MUTED}; }
.wv-trust strong { font-size: 14px; font-weight: 600; color: ${INK}; margin-top: 4px; }

.wv-stats { display: grid; grid-template-columns: repeat(4, 1fr); background: ${WHITE}; border-radius: 24px; border: 1px solid ${LINE}; }
.wv-stats li { padding: 26px 24px; display: flex; flex-direction: column; gap: 3px; }
.wv-stats li + li { border-left: 1px solid ${LINE}; }
.wv-stats svg { color: ${SALE}; margin-bottom: 10px; }
.wv-stats strong { font-size: 26px; font-weight: 600; letter-spacing: -.035em; white-space: nowrap; }
.wv-stats span { font-size: 14px; color: ${MUTED}; }

.wv-bento { display: grid; grid-template-columns: 2fr 1fr; gap: 16px; }
.wv-tile { background: ${WHITE}; border-radius: 28px; padding: 32px; border: 1px solid ${LINE}; }
.wv-tile > svg { color: ${SALE}; margin-bottom: 18px; }
.wv-tile p { margin-top: 10px; font-size: 16px; line-height: 1.5; color: ${MUTED}; max-width: 38ch; }
.wv-tile[data-wide] { grid-row: span 2; display: grid; grid-template-columns: 1fr 1.15fr; gap: 20px; align-items: center; }
.wv-tile[data-wide] h3 { font-size: 30px; }

.wv-dark { background: ${INK}; color: ${WHITE}; }
.wv-amp { display: grid; grid-template-columns: 1fr 1fr; gap: 24px 64px; align-items: center; padding-block: 88px; }
.wv-amp h2 { margin-bottom: 14px; }
.wv-dark .wv-lead { color: #A1A1A6; }
.wv-mm { display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; margin-top: 28px; }
.wv-mm button { min-height: 60px; border: 0; border-radius: 16px; background: #2C2C2E; color: ${WHITE}; font-size: 19px; font-weight: 600; transition: background .18s; }
.wv-mm button:hover { background: #3A3A3C; }
.wv-mm button[aria-pressed=true] { background: ${WHITE}; color: ${INK}; }
.wv-mm small { display: block; font-size: 12px; font-weight: 500; opacity: .65; }
.wv-screen { background: #000; border-radius: 28px; padding: 32px; }
.wv-screen > span { font-size: 15px; color: #A1A1A6; }
.wv-screen output { display: block; font-size: clamp(56px, 8vw, 92px); font-weight: 600; line-height: 1.1; letter-spacing: -.05em; color: #FF5147; font-variant-numeric: tabular-nums; white-space: nowrap; }
.wv-screen output small { font-size: .4em; margin-left: .2em; letter-spacing: 0; }
.wv-scale { position: relative; height: 8px; border-radius: 8px; background: #2C2C2E; margin-top: 18px; }
.wv-scale i { position: absolute; inset-block: 0; border-radius: 8px; background: #FF5147; transition: left .35s ease, width .35s ease; }
.wv-ends { display: flex; justify-content: space-between; font-size: 13px; color: #8E8E93; margin-top: 8px; }
.wv-screen p { margin-top: 18px; font-size: 17px; font-weight: 500; }
.wv-fine { grid-column: 1 / -1; font-size: 13px; color: #98989D; }

.wv #naruci { padding-block: 24px 56px; }
.wv-order { display: grid; grid-template-columns: .9fr 1.1fr; gap: 10px; padding: 10px; background: ${WHITE}; border: 1px solid ${LINE}; border-radius: 34px; }
.wv-order aside { display: flex; flex-direction: column; gap: 20px; padding: 24px; border-radius: 26px; background: ${BG}; }
.wv-order-head { font-size: 18px; }
.wv-order-head .wv-price { font-size: 34px; margin-top: 8px; }
.wv-order-head strong { font-weight: 600; }
.wv-list { display: flex; flex-direction: column; gap: 12px; font-size: 15px; }
.wv-list li { display: flex; align-items: center; gap: 10px; }
.wv-list svg { color: ${MUTED}; flex-shrink: 0; }
.wv-form { padding: 24px; display: flex; flex-direction: column; gap: 18px; min-width: 0; }
.wv-note { display: flex; align-items: center; gap: 6px; font-size: 14px; color: ${MUTED}; }
.wv-fields { display: grid; grid-template-columns: 1fr 1fr; gap: 14px 12px; }
.wv-fields label { grid-column: span 2; min-width: 0; }
.wv-fields label[data-half] { grid-column: span 1; }
.wv-fields span { display: block; font-size: 14px; font-weight: 500; margin-bottom: 6px; }
.wv-fields input { width: 100%; height: 52px; padding: 0 15px; font: inherit; font-size: 16px; color: ${INK}; background: ${PAGE}; border: 1px solid rgba(0,0,0,.16); border-radius: 14px; }
.wv-fields input::placeholder { color: #8E8E93; }
.wv-fields input[aria-invalid=true] { border-color: ${SALE}; }
.wv-fields em { display: block; margin-top: 5px; font-style: normal; font-size: 13px; color: ${SALE}; }
.wv-gift { display: flex; align-items: center; gap: 12px; padding: 14px; text-align: left; color: ${INK}; background: ${WHITE}; border: 1px solid rgba(0,0,0,.16); border-radius: 16px; font-size: 15px; }
.wv-gift[aria-pressed=true] { border-color: ${INK}; background: ${BG}; }
.wv-gift-copy { flex: 1; min-width: 0; }
.wv-gift strong { display: block; font-weight: 600; }
.wv-gift small { font-size: 13px; color: ${MUTED}; }
.wv-gift b { font-weight: 600; white-space: nowrap; }
.wv-check { width: 24px; height: 24px; border-radius: 7px; border: 1.5px solid #AEAEB2; display: grid; place-items: center; flex-shrink: 0; color: ${WHITE}; }
.wv-gift[aria-pressed=true] .wv-check { background: ${INK}; border-color: ${INK}; }
.wv-total { display: flex; flex-direction: column; gap: 9px; padding: 16px 18px !important; border-radius: 18px; background: ${BG}; font-size: 15px; }
.wv-total div { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
.wv-total dt { color: ${MUTED}; display: inline-flex; gap: 6px; align-items: center; }
.wv-total dd { font-weight: 600; white-space: nowrap; }
.wv-total [data-sum] { border-top: 1px solid ${LINE}; padding-top: 11px; margin-top: 3px; }
.wv-total [data-sum] dt { color: ${INK}; font-weight: 600; }
.wv-total [data-sum] dd { font-size: 24px; letter-spacing: -.03em; }
.wv-error { padding: 12px 14px !important; border-radius: 14px; background: rgba(215,0,21,.07); color: ${SALE}; font-size: 14px; }

.wv-done { padding: 48px 24px; text-align: center; align-self: center; display: flex; flex-direction: column; align-items: center; gap: 14px; }
.wv-done > span { width: 72px; height: 72px; border-radius: 50%; display: grid; place-items: center; background: #1A7F3C; color: ${WHITE}; }
.wv-done h3 { font-size: 28px; }
.wv-done p { max-width: 36ch; font-size: 16px; line-height: 1.5; color: ${INK2}; }
.wv-form { position: relative; }
.wv-btn:disabled { opacity: .7; cursor: wait; }

.wv-white { background: ${WHITE}; border-block: 1px solid ${LINE}; }
.wv-inside { display: grid; grid-template-columns: 1fr 1.25fr; gap: 56px; align-items: center; }
.wv-box { display: grid; grid-template-columns: 1fr 1fr; gap: 24px 20px; }
.wv-box li { display: flex; gap: 12px; font-size: 14px; line-height: 1.4; color: ${MUTED}; }
.wv-box svg { color: ${SALE}; flex-shrink: 0; }
.wv-box strong { display: block; font-size: 16px; font-weight: 600; color: ${INK}; }
.wv-specs { padding-bottom: 88px; }
.wv-specs dl { display: grid; grid-template-columns: 1fr 1fr; column-gap: 56px; }
.wv-specs dl div { display: flex; justify-content: space-between; gap: 20px; padding: 15px 0; border-top: 1px solid ${LINE}; font-size: 16px; }
.wv-specs dt { color: ${MUTED}; }
.wv-specs dd { font-weight: 500; text-align: right; }

.wv-reviews { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; margin-top: 28px; }

.wv .wv-review { display: flex; flex-direction: column; padding: 28px; background: ${WHITE}; border-radius: 28px; box-shadow: 0 1px 2px rgba(0,0,0,.05), 0 16px 36px -24px rgba(0,0,0,.22); }
.wv-review > svg { color: ${SALE}; margin-bottom: 14px; }
.wv-review blockquote { flex: 1; font-size: 18px; line-height: 1.5; letter-spacing: -.012em; }
.wv-review figcaption { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-top: 24px; padding-top: 18px; border-top: 1px solid ${LINE}; font-size: 14px; color: ${MUTED}; }
.wv-review figcaption > span { width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; background: ${INK}; color: ${WHITE}; font-size: 15px; font-weight: 600; }
.wv-review figcaption strong { display: block; font-size: 16px; font-weight: 600; color: ${INK}; }
.wv-review figcaption em { display: inline-flex; align-items: center; gap: 5px; margin-left: auto; font-style: normal; font-weight: 600; color: #1A7F3C; white-space: nowrap; }
.wv-meet { display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; }
.wv-meet h2 { max-width: 11em; }

.wv-faq { max-width: 780px; padding-top: 0; }
.wv-faq details { border-top: 1px solid ${LINE}; }
.wv-faq summary { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 20px 0; cursor: pointer; font-size: 18px; font-weight: 600; letter-spacing: -.015em; list-style: none; }
.wv-faq summary::-webkit-details-marker { display: none; }
.wv-faq summary svg { flex-shrink: 0; color: ${MUTED}; transition: transform .25s; }
.wv-faq details[open] summary svg { transform: rotate(180deg); }
.wv-faq details p { padding-bottom: 22px; font-size: 16px; line-height: 1.6; color: ${INK2}; }
.wv-last { display: flex; flex-direction: column; gap: 20px; margin-top: 32px; padding: 28px; background: ${WHITE}; border: 1px solid ${LINE}; border-radius: 28px; }

@media (max-width: 900px) {
  .wv-wrap { padding-inline: 16px; }
  .wv-section, .wv-amp { padding-block: 60px; }
  .wv-faq { padding-top: 0; padding-bottom: 56px; }
  .wv-last { padding: 20px; }
  .wv-price { font-size: 38px; gap: 8px; }
  .wv-price em { font-size: 13px; padding: 6px 8px; }
  .wv h2 { margin-bottom: 24px; }
  .wv-amp h2 { margin-bottom: 12px; }
  .wv-hero, .wv-amp, .wv-order, .wv-inside, .wv-bento, .wv-specs dl { grid-template-columns: minmax(0, 1fr); }
  .wv-hero { gap: 24px; padding-block: 16px 40px; }
  .wv-thumbs { grid-template-columns: repeat(4, 60px); }
  .wv-buy { gap: 20px; }
  .wv-lead { font-size: 17px; }
  .wv-stats { grid-template-columns: 1fr 1fr; }
  .wv-stats li { padding: 20px 16px; }
  .wv-stats li:nth-child(3) { border-left: 0; }
  .wv-stats li:nth-child(n + 3) { border-top: 1px solid ${LINE}; }
  .wv-stats strong { font-size: 23px; }
  .wv-tile { padding: 24px; border-radius: 24px; }
  .wv-tile[data-wide] { grid-template-columns: 1fr; }
  .wv-tile[data-wide] h3 { font-size: 26px; }
  .wv-screen { padding: 24px; }
  .wv-order { padding: 8px; border-radius: 28px; }
  .wv-order aside { display: none; } /* the hero right above already shows photo, price and countdown */
  .wv-form { padding: 20px 12px 12px; }
  .wv-inside { gap: 32px; }
  .wv-specs { padding-bottom: 60px; }
  .wv-reviews { grid-template-columns: 1fr; }
  .wv .wv-review { padding: 22px; }
  .wv-review blockquote { font-size: 17px; }
  .wv-meet { flex-direction: column; align-items: stretch; gap: 0; }
}
@media (max-width: 380px) {
  .wv-box { grid-template-columns: 1fr; }
  .wv-mm { grid-template-columns: repeat(3, 1fr); }
}
@media (prefers-reduced-motion: reduce) { .wv * { transition: none !important; } }
`;
