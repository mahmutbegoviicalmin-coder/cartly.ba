import type { Metadata } from "next";
import { productSeo } from "@/lib/seo";
import MakitaSetClient from "./MakitaSetClient";

export const metadata: Metadata = {
  ...productSeo("makita-set-alata"),
  title: "Makita 48V Set Alata u Koferu | Cartly.ba",
  description:
    "Makita 48V bušilica, dvije baterije, punjač i sav ručni alat u tvrdom koferu. 74,90 KM + 10,00 KM dostava. Plaćanje pouzećem, 1–2 radna dana po cijeloj BiH.",
};

export default function MakitaSetPage() {
  return <MakitaSetClient />;
}
