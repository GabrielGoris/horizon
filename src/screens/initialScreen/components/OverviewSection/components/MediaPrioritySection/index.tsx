import { MediaCard } from "../../../../../../components/MediaCard";
import { CAROUSEL_ITEM_CLASS } from "../../consts";
import { OverviewCarousel } from "../OverviewCarousel";
import { PrioritySectionHeader } from "../PrioritySectionHeader";
import type { MediaPrioritySectionProps } from "../types";

export function MediaPrioritySection({ category, items, onManageWishlist, onPrioritizeMedia, onQuickActions, onSelectMedia }: MediaPrioritySectionProps) {
  if (items.length === 0) return null;

  return (
    <section>
      <PrioritySectionHeader
        libraryPath={`/${category.id}`}
        onManage={() => onManageWishlist(category.id)}
        title={`Top 10 ${category.plural}`}
      />

      <OverviewCarousel itemCount={items.length}>
        {items.map((item, index) => (
          <div key={item.id} className={CAROUSEL_ITEM_CLASS}>
            <MediaCard
              item={item}
              rank={index + 1}
              onClick={onSelectMedia}
              onPrioritize={onPrioritizeMedia}
              onQuickActions={onQuickActions}
            />
          </div>
        ))}
      </OverviewCarousel>
    </section>
  );
}
