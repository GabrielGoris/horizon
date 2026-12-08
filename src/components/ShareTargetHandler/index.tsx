import { useCallback, useEffect, useState } from "react";
import { useQuickAdd } from "../../hooks/useQuickAdd";
import { consumePendingSharedText, listenForSharedText, resolveSharedContent } from "../../services/shareTargetService";
import type { ResolvedShare } from "../../services/shareTargetService/types";
import { parseSharedContent } from "../../services/shareTargetService/utils";
import { CatalogPreviewSheet } from "../CatalogPreviewSheet";
import { CatalogSearchSheet } from "../CatalogSearchSheet";
import { useToast } from "../ToastProvider/hooks/useToast";
import { t } from "../../i18n/index.ts";

export function ShareTargetHandler() {
  const { notify } = useToast();
  const [share, setShare] = useState<(ResolvedShare & { id: number }) | null>(null);
  const quickAdd = useQuickAdd({ selectedType: share?.type ?? null });

  const handleSharedText = useCallback((text: string) => {
    const content = parseSharedContent(text);

    if (!content) {
      notify({ tone: "warning", title: t("addMedia.naoReconheciOCompartilhamento"), message: t("addMedia.tenteCompartilharUmLinkDo") });
      return;
    }

    resolveSharedContent(content)
      .then((resolved) => setShare({ ...resolved, id: Date.now() }))
      .catch((error) => {
        console.warn("Não foi possível abrir o compartilhamento.", error);
        notify({ tone: "error", title: t("addMedia.obraNaoEncontrada"), message: error instanceof Error ? error.message : t("addMedia.tenteBuscarPeloNome") });
      });
  }, [notify]);

  useEffect(() => {
    let stopListening: (() => void) | null = null;
    let isMounted = true;

    consumePendingSharedText()
      .then((text) => {
        if (isMounted && text) handleSharedText(text);
      })
      .catch((error) => console.warn("Não foi possível ler o compartilhamento.", error));

    listenForSharedText(handleSharedText)
      .then((stop) => {
        if (isMounted) stopListening = stop;
        else stop();
      })
      .catch((error) => console.warn("Não foi possível ouvir compartilhamentos.", error));

    return () => {
      isMounted = false;
      stopListening?.();
    };
  }, [handleSharedText]);

  if (share?.mode === "preview") {
    return (
      <CatalogPreviewSheet
        key={share.id}
        onClose={() => setShare(null)}
        onQuickAdd={(target) => void quickAdd.quickAdd(target, share.type)}
        state={quickAdd.getState(share.target)}
        target={share.target}
        type={share.type}
      />
    );
  }

  if (share?.mode === "search") {
    return <CatalogSearchSheet key={share.id} initialQuery={share.query} initialType={share.type} onClose={() => setShare(null)} />;
  }

  return null;
}
