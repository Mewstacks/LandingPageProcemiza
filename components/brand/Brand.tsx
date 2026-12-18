import Image from "next/image";
import { Montserrat } from "next/font/google";

/**
 * A marca escrita por inteiro: o símbolo ao lado do nome completo. O logo oficial usa o símbolo
 * como o "P" do nome e, pequeno no celular, ele vira só uma mancha: as pessoas liam "Rocemiza"
 * (pedido do dono, 18/12/2026). O nome vai em texto, na fonte do logo.
 */
const montserrat = Montserrat({ subsets: ["latin"], weight: ["700"], display: "swap", variable: "--font-brand" });

export function Brand({ className = "", symbolClassName = "", nameClassName = "", priority = false }: { className?: string; symbolClassName?: string; nameClassName?: string; priority?: boolean }) {
  return (
    <span className={`brand ${montserrat.variable} ${className}`}>
      <Image src="/media/procemiza/brand/icon-512.png" alt="" width={512} height={512} sizes="40px" priority={priority} className={`brand-symbol ${symbolClassName}`} />
      <span className={`brand-name ${nameClassName}`}>Procemiza</span>
    </span>
  );
}
