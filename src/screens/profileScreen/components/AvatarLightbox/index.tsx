import { X } from "lucide-react";
import { useEffect } from "react";
import type { AvatarLightboxProps } from "../types";
import { t } from "../../../../i18n/index.ts";

export function AvatarLightbox({ avatarUrl, name, onClose }: AvatarLightboxProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const handleBack = (event: Event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("horizon:back", handleBack, true);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("horizon:back", handleBack, true);
    };
  }, [onClose]);

  return (
    <div role="dialog" aria-modal="true" aria-label={t("social.photoOf", { name })} className="fixed inset-0 z-[90] flex items-center justify-center bg-black/85 p-6 backdrop-blur-md" onClick={onClose}>
      <button type="button" onClick={onClose} aria-label={t("social.fecharFoto")} className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/50 text-neutral-300 transition hover:text-white"><X size={20} /></button>
      <img
        src={avatarUrl}
        alt={t("social.photoOf", { name })}
        onClick={(event) => event.stopPropagation()}
        className="aspect-square w-[min(80vw,26rem)] rounded-full border border-noir-gold/30 object-cover shadow-[0_30px_100px_rgba(0,0,0,0.8)]"
      />
    </div>
  );
}
