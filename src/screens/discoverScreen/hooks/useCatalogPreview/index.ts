import { useEffect, useMemo, useState } from "react";
import type { QuickAddTarget } from "../../../../hooks/useQuickAdd/types";
import { buildQuickAddMedia, getQuickAddKey, toPreviewItem } from "../../../../hooks/useQuickAdd/utils";
import type { CreateMediaDTO } from "../../../../schemas/media/dto/create-media.dto";
import type { MediaType } from "../../../../types";

export function useCatalogPreview(target: QuickAddTarget, type: MediaType) {
  const key = getQuickAddKey(target);
  const [details, setDetails] = useState<{ data: CreateMediaDTO | null; key: string } | null>(null);

  useEffect(() => {
    let isMounted = true;

    buildQuickAddMedia(target, type)
      .then((data) => {
        if (isMounted) setDetails({ data, key });
      })
      .catch(() => {
        if (isMounted) setDetails({ data: null, key });
      });

    return () => {
      isMounted = false;
    };
  }, [key, target, type]);

  const current = details?.key === key ? details : null;
  const item = useMemo(() => toPreviewItem(target, type, current?.data), [current?.data, target, type]);

  return { isLoading: !current, item };
}
