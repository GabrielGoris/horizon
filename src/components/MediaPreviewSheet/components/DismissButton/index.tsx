import { EyeOff } from "lucide-react";
import type { DismissButtonProps } from "../../types";
import { t } from "../../../../i18n/index.ts";

export function DismissButton({ onDismiss }: DismissButtonProps) {
  return (
    <button
      type="button"
      onClick={onDismiss}
      className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-white/10 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-neutral-400 transition hover:border-white/25 hover:text-white"
    >
      <EyeOff size={14} /> {t("discover.naoTenhoInteresse")}
    </button>
  );
}
