import { ArrowUpRight, Check, Image, Plus, Star, X } from "lucide-react";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useWantToo } from "../../hooks/useWantToo";
import type { MediaPreviewSheetProps } from "./types";

function getTypeLabel(item: MediaPreviewSheetProps["item"]) {
  if (item.type === "animes") return "Anime";
  if (item.type === "movies") return item.media_format === "series" ? "Série" : "Filme";
  if (item.type === "games") return "Jogo";

  return "Livro";
}

export function MediaPreviewSheet({ context, item, onClose, showRating = false }: MediaPreviewSheetProps) {
  const wantToo = useWantToo(item);
  const rating = Number.parseFloat(String(item.rating ?? ""));
  const hasRating = showRating && Number.isFinite(rating) && rating > 0;
  const details = [item.creator, item.releaseYear].filter(Boolean).join(" · ");

  useEffect(() => {
    const handleBack = (event: Event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      onClose();
    };

    window.addEventListener("horizon:back", handleBack, true);
    return () => window.removeEventListener("horizon:back", handleBack, true);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[75] flex items-end justify-center bg-black/75 backdrop-blur-[6px] sm:items-center sm:px-5">
      <button type="button" aria-label="Fechar obra" className="absolute inset-0 cursor-default" onClick={onClose} />
      <section role="dialog" aria-modal="true" aria-labelledby="profile-media-title" className="relative z-10 flex max-h-[92vh] w-full max-w-[560px] flex-col overflow-y-auto rounded-t-2xl border border-white/10 bg-[#1a1a1e] shadow-[0_28px_90px_rgba(0,0,0,0.72)] sm:rounded-2xl">
        <button type="button" onClick={onClose} aria-label="Fechar" className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-black/40 text-neutral-400 hover:text-white"><X size={18} /></button>

        <div className="flex gap-5 p-6 pr-14">
          <div className="aspect-[2/3] w-28 shrink-0 overflow-hidden bg-white/[0.04] shadow-xl shadow-black/40">
            {item.cover
              ? <img src={item.cover} alt="" className="h-full w-full object-cover" />
              : <span className="flex h-full w-full items-center justify-center text-neutral-700"><Image size={24} /></span>}
          </div>
          <div className="flex min-w-0 flex-col gap-2">
            <p className="font-mono text-[9px] font-bold uppercase tracking-[0.24em] text-noir-gold">{getTypeLabel(item)}</p>
            <h2 id="profile-media-title" className="font-serif text-2xl font-extrabold leading-tight text-white">{item.title}</h2>
            {details && <p className="text-sm text-neutral-500">{details}</p>}
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-neutral-400">
              {context && <span className="flex items-center gap-2 rounded-full border border-white/10 px-2.5 py-1">{context}</span>}
              {hasRating && (
                <span className="flex items-center gap-1 rounded-full border border-white/10 px-2.5 py-1">
                  <Star size={12} className="fill-[#d4af37] text-[#d4af37]" />
                  {rating.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}
                </span>
              )}
            </div>
          </div>
        </div>

        {item.description && <p className="mx-6 line-clamp-5 text-sm leading-6 text-neutral-400">{item.description}</p>}

        <footer className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/10 px-6 py-4">
          {wantToo.ownedId ? (
            <>
              <span className="flex items-center gap-2 text-sm text-neutral-300"><Check size={16} className="text-[#d4af37]" /> Já está na sua biblioteca</span>
              <Link to={`/dossier/${wantToo.ownedId}`} className="ml-auto flex h-10 items-center gap-2 rounded-lg border border-white/10 px-4 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-neutral-300 transition hover:border-white/25 hover:text-white">
                Abrir dossiê <ArrowUpRight size={14} />
              </Link>
            </>
          ) : (
            <button
              type="button"
              disabled={wantToo.isChecking || wantToo.isBusy}
              onClick={() => void wantToo.add()}
              className="flex h-10 items-center gap-2 rounded-lg bg-[#d4af37] px-4 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-black transition hover:bg-[#ebdcb9] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={14} /> {wantToo.isChecking ? "Conferindo sua lista" : "Quero também"}
            </button>
          )}
        </footer>
      </section>
    </div>
  );
}
