import { QuickActions } from "../../../../components/QuickActions";
import type { DiscoverQuickActionsProps } from "../../types";
import { getSelectionMedia, getSelectionTitle } from "../../utils";
import { t } from "../../../../i18n/index.ts";

export function DiscoverQuickActions({ onAddFriendItem, onClose, onDismiss, onOpen, onQuickAdd, selection, type }: DiscoverQuickActionsProps) {
  return (
    <QuickActions
      title={getSelectionTitle(selection)}
      subtitle={t("discover.acoesRapidas")}
      openLabel={t("discover.seeDetails")}
      errorMessage={t("discover.actionFailed")}
      onClose={onClose}
      onOpen={onOpen}
      options={[
        {
          label: t("discover.queroTambem"),
          run: () => (selection.kind === "friends" ? onAddFriendItem(selection.entry.item) : onQuickAdd(selection.target)),
        },
        {
          label: t("discover.naoTenhoInteresse"),
          run: () => onDismiss(getSelectionMedia(selection, type)),
        },
      ]}
    />
  );
}
