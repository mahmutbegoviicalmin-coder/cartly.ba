/** One place for everything the Makita set page says about price and contents. */
export const SLUG       = "makita-set-alata";
export const PRODUCT    = "Makita 48V Set Alata";
export const CONTENT_ID = "makita-set-alata";
export const PRICE      = 74.9;
export const OLD_PRICE  = 239.9;
export const DELIVERY   = 10;

export const km = (n: number) => `${n.toFixed(2).replace(".", ",")}\u00a0KM`;

export const IMG = {
  set:      "/makita-set/set.webp",
  drill:    "/makita-set/busilica.webp",
  exploded: "/makita-set/rastavljena.webp",
  kit:      "/makita-set/kofer.webp",
  kitCut:   "/makita-set/kofer-izrez.webp",
};

/** Transparent cutouts, so each one stands in front of the "48V". */
export const GALLERY: { src: string; alt: string }[] = [
  { src: IMG.set,      alt: "Makita 48V set alata u otvorenom koferu" },
  { src: IMG.drill,    alt: "Makita 48V bušilica" },
  { src: IMG.kitCut,   alt: "Kofer sa bušilicom, baterijama, punjačem i ručnim alatom" },
  { src: IMG.exploded, alt: "Ilustracija bušilice rastavljene na dijelove" },
];

export type ItemId =
  | "busilica" | "baterije" | "punjac" | "kofer" | "testera" | "cekic" | "klijesta" | "kljuc" | "odvijaci" | "prihvat"
  | "tester" | "skalpel" | "nozici" | "metar" | "traka" | "burgije" | "pera" | "pribor" | "nasadni" | "precizni" | "nastavci";

/** Counted from the product photos; `qty` is the number of pieces. */
export const KIT: { title: string; items: { id: ItemId; name: string; qty: number }[] }[] = [
  {
    title: "Bušilica i napajanje",
    items: [
      { id: "busilica", qty: 1, name: "Makita 48V bušilica" },
      { id: "baterije", qty: 2, name: "Baterija 48V" },
      { id: "punjac",   qty: 1, name: "Punjač" },
      { id: "kofer",    qty: 1, name: "Tvrdi kofer" },
    ],
  },
  {
    title: "Ručni alat",
    items: [
      { id: "cekic",    qty: 1, name: "Čekić sa kandžom" },
      { id: "klijesta", qty: 2, name: "Kliješta, kombinovana i dugačka" },
      { id: "kljuc",    qty: 1, name: "Podesivi ključ" },
      { id: "odvijaci", qty: 2, name: "Odvijač, ravni i križni" },
      { id: "prihvat",  qty: 1, name: "Drška za nastavke" },
      { id: "precizni", qty: 4, name: "Mali precizni odvijač" },
      { id: "nasadni",  qty: 9, name: "Nasadni ključ" },
      { id: "testera",  qty: 1, name: "Metalna testera" },
      { id: "skalpel",  qty: 1, name: "Skalpel" },
      { id: "nozici",   qty: 1, name: "Pakovanje rezervnih nožića" },
      { id: "metar",    qty: 1, name: "Metar 3 m" },
      { id: "tester",   qty: 1, name: "Tester napona" },
    ],
  },
  {
    title: "Pribor",
    items: [
      { id: "burgije",  qty: 6,  name: "Spiralna burgija" },
      { id: "pera",     qty: 2,  name: "Ploščata burgija za drvo, 16 i 20 mm" },
      { id: "nastavci", qty: 10, name: "Nastavak za odvijanje (bit)" },
      { id: "pribor",   qty: 1,  name: "Kutija šarafa i tiplova" },
      { id: "traka",    qty: 1,  name: "Izolir traka" },
    ],
  },
];

/** Everything inside the case, the case itself not counted. */
export const PIECES = KIT.flatMap(g => g.items).reduce((n, it) => n + (it.id === "kofer" ? 0 : it.qty), 0);

/** Everyday jobs, each done only with what is in the case. */
export const JOBS: { id: string; label: string; uses: ItemId[] }[] = [
  { id: "polica",   label: "Polica na zid",      uses: ["metar", "tester", "busilica", "baterije", "burgije", "nastavci", "pribor"] },
  { id: "ormar",    label: "Sklapanje ormara",   uses: ["busilica", "baterije", "nastavci", "odvijaci", "prihvat", "nasadni", "cekic"] },
  { id: "slavina",  label: "Zamjena slavine",    uses: ["kljuc", "klijesta", "odvijaci"] },
  { id: "rezanje",  label: "Rezanje cijevi",     uses: ["metar", "testera", "skalpel"] },
];

export const FAQ = [
  { q: "Kako plaćam?", a: "Pouzećem. Plaćate kuriru kad preuzmete paket, ništa unaprijed." },
  { q: "Koliko košta dostava i koliko traje?", a: "Dostava je 10,00 KM i traje 1–2 radna dana, na području cijele Bosne i Hercegovine." },
  { q: "Šta tačno dobijam?", a: `Makita 48V bušilicu, dvije baterije, punjač, ručni alat i pribor. Ukupno ${PIECES} komada u tvrdom koferu, a tačan popis je na ovoj stranici.` },
  { q: "Šta se dešava nakon narudžbe?", a: "Narudžba je zaprimljena čim je pošaljete, bez poziva i dodatne potvrde. Paket stiže na vašu adresu za 1–2 radna dana." },
];
