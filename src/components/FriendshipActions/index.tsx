import { Check, UserMinus, UserPlus, X } from "lucide-react";
import { useState } from "react";
import { ConfirmationDialog } from "../ConfirmationDialog";
import type { FriendshipActionsProps } from "./types";
import { t } from "../../i18n/index.ts";

const PRIMARY_CLASS = "flex h-9 items-center gap-2 rounded-lg border border-noir-gold/35 bg-noir-gold/10 px-3 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-noir-champagne transition hover:bg-noir-gold/20 disabled:cursor-not-allowed disabled:opacity-45";
const SECONDARY_CLASS = "flex h-9 items-center gap-2 rounded-lg border border-white/10 px-3 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-neutral-400 transition hover:border-white/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-45";

export function FriendshipActions({ isBusy, name, onAccept, onRemove, onSend, relation }: FriendshipActionsProps) {
  const [isConfirmingRemoval, setIsConfirmingRemoval] = useState(false);

  if (relation === "self") return null;

  if (relation === "none") {
    return <button type="button" disabled={isBusy} onClick={onSend} className={PRIMARY_CLASS}><UserPlus size={14} /> {t("social.adicionar")}</button>;
  }

  if (relation === "pending_sent") {
    return <button type="button" disabled={isBusy} onClick={onRemove} className={SECONDARY_CLASS}><X size={14} /> {t("social.cancelarPedido")}</button>;
  }

  if (relation === "pending_received") {
    return (
      <>
        <button type="button" disabled={isBusy} onClick={onAccept} className={PRIMARY_CLASS}><Check size={14} /> {t("social.aceitar")}</button>
        <button type="button" disabled={isBusy} onClick={onRemove} className={SECONDARY_CLASS}><X size={14} /> {t("social.recusar")}</button>
      </>
    );
  }

  return (
    <>
      <button type="button" disabled={isBusy} onClick={() => setIsConfirmingRemoval(true)} className={SECONDARY_CLASS}><UserMinus size={14} /> {t("social.desfazerAmizade")}</button>
      <ConfirmationDialog
        isOpen={isConfirmingRemoval}
        eyebrow={t("social.amizade")}
        title={t("social.unfriendTitle", { name })}
        description={t("social.vocesDeixamDeVerAs")}
        confirmLabel={t("social.undo")}
        confirmIcon={<UserMinus size={14} />}
        isLoading={isBusy}
        onCancel={() => setIsConfirmingRemoval(false)}
        onConfirm={() => {
          setIsConfirmingRemoval(false);
          onRemove();
        }}
      />
    </>
  );
}
