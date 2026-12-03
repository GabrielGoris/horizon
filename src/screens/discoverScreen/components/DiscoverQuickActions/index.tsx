import { QuickActions } from "../../../../components/QuickActions";
import type { DiscoverQuickActionsProps } from "../../types";
import { getSelectionMedia, getSelectionTitle } from "../../utils";

export function DiscoverQuickActions({ onAddFriendItem, onClose, onDismiss, onOpen, onQuickAdd, selection, type }: DiscoverQuickActionsProps) {
  return (
    <QuickActions
      title={getSelectionTitle(selection)}
      subtitle="Ações rápidas"
      openLabel="Ver detalhes"
      errorMessage="Não foi possível concluir. Tente novamente."
      onClose={onClose}
      onOpen={onOpen}
      options={[
        {
          label: "Quero também",
          run: () => (selection.kind === "friends" ? onAddFriendItem(selection.entry.item) : onQuickAdd(selection.target)),
        },
        {
          label: "Não tenho interesse",
          run: () => onDismiss(getSelectionMedia(selection, type)),
        },
      ]}
    />
  );
}
