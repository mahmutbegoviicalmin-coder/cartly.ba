/** One place for everything the Makita set page says about price and contents. */
export const SLUG       = "makita-set-alata";
export const PRODUCT    = "Makita 48V Set Alata";
export const CONTENT_ID = "makita-set-alata";
export const PRICE      = 74.9;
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
  | "busilica" | "baterije" | "punjac" | "kofer" | "testera" | "cekic" | "klijesta" | "kljuc"
  | "odvijaci" | "tester" | "skalpel" | "metar" | "traka" | "burgije" | "pribor" | "nasadni" | "precizni" | "nastavci";

export const KIT: { title: string; items: { id: ItemId; name: string; qty?: string }[] }[] = [
  {
    title: "Bušilica i napajanje",
    items: [
      { id: "busilica", name: "Makita 48V bušilica" },
      { id: "baterije", name: "Baterija 48V", qty: "2×" },
      { id: "punjac",   name: "Punjač" },
      { id: "kofer",    name: "Tvrdi kofer" },
    ],
  },
  {
    title: "Ručni alat",
    items: [
      { id: "cekic",    name: "Čekić sa kandžom" },
      { id: "klijesta", name: "Kombinovana i dugačka kliješta" },
      { id: "kljuc",    name: "Podesivi ključ" },
      { id: "odvijaci", name: "Ravni i križni odvijači" },
      { id: "precizni", name: "Mali precizni odvijači" },
      { id: "nasadni",  name: "Nasadni ključevi" },
      { id: "testera",  name: "Metalna testera i rezervni listovi" },
      { id: "skalpel",  name: "Skalpel" },
      { id: "metar",    name: "Metar 3 m" },
      { id: "tester",   name: "Tester napona" },
    ],
  },
  {
    title: "Pribor",
    items: [
      { id: "burgije", name: "Burgije za drvo, metal i beton" },
      { id: "nastavci", name: "Nastavci za odvijanje" },
      { id: "pribor",  name: "Kutija šarafa i tiplova" },
      { id: "traka",   name: "Izolir traka" },
    ],
  },
];

/** Everyday jobs, each done only with what is in the case. */
export const JOBS: { id: string; label: string; uses: ItemId[] }[] = [
  { id: "polica",   label: "Polica na zid",      uses: ["metar", "tester", "busilica", "baterije", "burgije", "nastavci", "pribor"] },
  { id: "ormar",    label: "Sklapanje ormara",   uses: ["busilica", "baterije", "nastavci", "odvijaci", "nasadni", "cekic"] },
  { id: "slavina",  label: "Zamjena slavine",    uses: ["kljuc", "klijesta", "odvijaci"] },
  { id: "rezanje",  label: "Rezanje cijevi",     uses: ["metar", "testera", "skalpel"] },
];

export const FAQ = [
  { q: "Kako plaćam?", a: "Pouzećem. Plaćate kuriru kad preuzmete paket, ništa unaprijed." },
  { q: "Koliko košta dostava i koliko traje?", a: "Dostava je 10,00 KM i traje 1–2 radna dana, na području cijele Bosne i Hercegovine." },
  { q: "Šta tačno dobijam?", a: "Makita 48V bušilicu, dvije baterije, punjač, ručni alat i pribor sa popisa na ovoj stranici, sve u tvrdom koferu." },
  { q: "Šta se dešava nakon narudžbe?", a: "Narudžba je zaprimljena čim je pošaljete, bez poziva i dodatne potvrde. Paket stiže na vašu adresu za 1–2 radna dana." },
];
