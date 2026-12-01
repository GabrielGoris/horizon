import { CustomCategoryIcon } from "../../../../../../components/CustomCategoryIcon";
import { CAROUSEL_ITEM_CLASS } from "../../consts";
import { CustomEntryCard } from "../CustomEntryCard";
import { OverviewCarousel } from "../OverviewCarousel";
import { PrioritySectionHeader } from "../PrioritySectionHeader";
import type { CustomPrioritySectionProps } from "../types";

export function CustomPrioritySection({ category, entries, onManageCustomWishlist, onPrioritizeCustomEntry, onSelectCustomEntry }: CustomPrioritySectionProps) {
  if (entries.length === 0) return null;

  return (
    <section>
      <PrioritySectionHeader
        libraryPath={`/c/${category.slug}`}
        onManage={() => onManageCustomWishlist(category)}
        title={<><CustomCategoryIcon name={category.icon} size={18} />Top 10 {category.name_plural}</>}
        titleColor={category.accent_color}
      />

      <OverviewCarousel itemCount={entries.length}>
        {entries.map((entry, index) => (
          <div key={entry.id} className={CAROUSEL_ITEM_CLASS}>
            <CustomEntryCard category={category} entry={entry} rank={index + 1} onPrioritize={onPrioritizeCustomEntry} onSelect={onSelectCustomEntry} />
          </div>
        ))}
      </OverviewCarousel>
    </section>
  );
}
