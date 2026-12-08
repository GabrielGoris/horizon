import { Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import type { SupporterGateProps } from "./types";
import { t } from "../../i18n/index.ts";

export function SupporterGate({ description, title }: SupporterGateProps) {
  return (
    <section className="mx-auto flex max-w-lg flex-col items-center gap-4 rounded-2xl border border-noir-gold/25 bg-noir-gold/5 px-6 py-12 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-noir-gold/40 bg-noir-gold/15 text-noir-gold"><Sparkles size={20} /></span>
      <h2 className="font-serif text-2xl font-extrabold text-white">{title}</h2>
      <p className="text-sm leading-6 text-neutral-400">{description}</p>
      <Link to="/settings/billing" className="flex h-11 items-center rounded-lg bg-noir-gold px-5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-black transition hover:bg-noir-champagne">
        {t("stats.verPlanosDeApoiador")}
      </Link>
    </section>
  );
}
