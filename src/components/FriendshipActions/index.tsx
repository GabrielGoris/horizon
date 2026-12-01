import { Check, UserMinus, UserPlus, X } from "lucide-react";
import { useState } from "react";
import { ConfirmationDialog } from "../ConfirmationDialog";
import type { FriendshipActionsProps } from "./types";

const PRIMARY_CLASS = "flex h-9 items-center gap-2 rounded-lg border border-noir-gold/35 bg-noir-gold/10 px-3 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-noir-champagne transition hover:bg-noir-gold/20 disabled:cursor-not-allowed disabled:opacity-45";
const SECONDARY_CLASS = "flex h-9 items-center gap-2 rounded-lg border border-white/10 px-3 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-neutral-400 transition hover:border-white/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-45";

export function FriendshipActions({ isBusy, name, onAccept, onRemove, onSend, relation }: FriendshipActionsProps) {
  const [isConfirmingRemoval, setIsConfirmingRemoval] = useState(false);

  if (relation === "self") return null;

  if (relation === "none") {
    return <button type="button" disabled={isBusy} onClick={onSend} className={PRIMARY_CLASS}><UserPlus size={14} /> Adicionar</button>;
  }

  if (relation === "pending_sent") {
    return <button type="button" disabled={isBusy} onClick={onRemove} className={SECONDARY_CLASS}><X size={14} /> Cancelar pedido</button>;
  }

  if (relation === "pending_received") {
    return (
      <>
        <button type="button" disabled={isBusy} onClick={onAccept} className={PRIMARY_CLASS}><Check size={14} /> Aceitar</button>
        <button type="button" disabled={isBusy} onClick={onRemove} className={SECONDARY_CLASS}><X size={14} /> Recusar</button>
      </>
    );
  }

  return (
    <>
      <button type="button" disabled={isBusy} onClick={() => setIsConfirmingRemoval(true)} className={SECONDARY_CLASS}><UserMinus size={14} /> Desfazer amizade</button>
      <ConfirmationDialog
        isOpen={isConfirmingRemoval}
        eyebrow="Amizade"
        title={`Desfazer amizade com ${name}?`}
        description="Vocês deixam de ver as bibliotecas privadas um do outro. Dá para enviar um novo pedido depois."
        confirmLabel="Desfazer"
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
