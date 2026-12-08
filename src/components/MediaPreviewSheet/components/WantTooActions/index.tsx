import { ArrowUpRight, Check, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { useWantToo } from "../../../../hooks/useWantToo";
import type { WantTooActionsProps } from "../../types";
import { t } from "../../../../i18n/index.ts";

export function WantTooActions({ item }: WantTooActionsProps) {
  const wantToo = useWantToo(item);

  if (wantToo.ownedId) {
    return (
      <>
        <span className="flex items-center gap-2 text-sm text-neutral-300"><Check size={16} className="text-noir-gold" /> {t("dossier.jaEstaNaSuaBiblioteca")}</span>
        <Link to={`/dossier/${wantToo.ownedId}`} className="ml-auto flex h-10 items-center gap-2 rounded-lg border border-white/10 px-4 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-neutral-300 transition hover:border-white/25 hover:text-white">
          Abrir dossiê <ArrowUpRight size={14} />
        </Link>
      </>
    );
  }

  return (
    <button
      type="button"
      disabled={wantToo.isChecking || wantToo.isBusy}
      onClick={() => void wantToo.add()}
      className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-noir-gold px-4 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-black transition hover:bg-noir-champagne disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Plus size={14} /> {wantToo.isChecking ? t("dossier.conferindoSuaLista") : t("dossier.queroTambem")}
    </button>
  );
}
