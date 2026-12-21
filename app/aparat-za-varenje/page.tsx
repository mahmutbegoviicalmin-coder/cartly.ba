import type { Metadata } from "next";
import Footer from "@/components/Footer";
import { productSeo } from "@/lib/seo";
import VarenjeClient from "./VarenjeClient";

export const metadata: Metadata = {
  ...productSeo("aparat-za-varenje"),
  title: "Milwaukee aparat za varenje | Cartly.ba",
  description:
    "Milwaukee inverterski aparat za varenje elektrodom, 20 do 300 A, sa kablovima, maskom i četkom. Akcija 74,90 KM umjesto 149,90 KM. Besplatna dostava širom BiH, plaćanje pouzećem.",
};

export default function AparatZaVarenjePage() {
  return (
    <>
      <VarenjeClient />
      <Footer />
    </>
  );
}
