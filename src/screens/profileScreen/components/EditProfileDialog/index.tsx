import { X } from "lucide-react";
import { useEffect } from "react";
import { ProfileForm } from "../ProfileForm";
import type { EditProfileDialogProps } from "../types";
import { t } from "../../../../i18n/index.ts";

export function EditProfileDialog({ onClose, onSaved, profile }: EditProfileDialogProps) {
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
      <button type="button" aria-label={t("social.fecharEdicao")} className="absolute inset-0 cursor-default" onClick={onClose} />
      <section role="dialog" aria-modal="true" aria-labelledby="edit-profile-title" className="relative z-10 flex max-h-[92vh] w-full max-w-[640px] flex-col overflow-y-auto rounded-t-2xl border border-white/10 bg-[#1a1a1e] shadow-[0_28px_90px_rgba(0,0,0,0.72)] sm:rounded-2xl">
        <header className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div>
            <p className="font-mono text-[9px] font-bold uppercase tracking-[0.24em] text-noir-gold">{t("social.meuPerfil")}</p>
            <h2 id="edit-profile-title" className="mt-1 font-serif text-2xl font-extrabold text-white">{t("social.editarPerfil")}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label={t("social.fechar")} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-neutral-400 hover:text-white"><X size={18} /></button>
        </header>
        <ProfileForm profile={profile} submitLabel={t("social.salvar")} onCancel={onClose} onSaved={onSaved} />
      </section>
    </div>
  );
}
