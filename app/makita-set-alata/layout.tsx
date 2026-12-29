import type { ReactNode } from "react";
import { Poppins } from "next/font/google";

const poppins = Poppins({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600", "700"], display: "swap", variable: "--font-ms" });

export default function MakitaSetLayout({ children }: { children: ReactNode }) {
  return <div className={poppins.variable}>{children}</div>;
}
