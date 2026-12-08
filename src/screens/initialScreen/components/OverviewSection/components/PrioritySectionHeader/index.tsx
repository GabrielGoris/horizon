import { Link } from "react-router-dom";
import type { PrioritySectionHeaderProps } from "../types";
import { t } from "../../../../../../i18n/index.ts";

const ACTION_CLASS = "font-mono text-[10px] uppercase tracking-widest text-neutral-500 transition-colors hover:text-noir-gold";

export function PrioritySectionHeader({ libraryPath, onManage, title, titleColor }: PrioritySectionHeaderProps) {
  return (
    <div className="mb-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
      <h3 className={`flex items-center gap-2 font-serif text-xl font-bold ${titleColor ? "" : "text-noir-champagne"}`} style={titleColor ? { color: titleColor } : undefined}>
        {title}
      </h3>
      <div className="flex items-center gap-4">
        <button type="button" onClick={onManage} className={ACTION_CLASS}>
          {t("library.gerenciarLista")}
        </button>
        <Link to={libraryPath} className={ACTION_CLASS}>
          {t("library.verTudo")}
        </Link>
      </div>
    </div>
  );
}
