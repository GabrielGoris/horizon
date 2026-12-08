import { CustomCategoryIcon } from "../../../../../../components/CustomCategoryIcon";
import { CAROUSEL_ITEM_CLASS } from "../../consts";
import { CustomEntryCard } from "../CustomEntryCard";
import { Carousel } from "../../../../../../components/Carousel";
import { PrioritySectionHeader } from "../PrioritySectionHeader";
import type { CustomPrioritySectionProps } from "../types";
import { t } from "../../../../../../i18n/index.ts";

export function CustomPrioritySection({ category, entries, onManageCustomWishlist, onPrioritizeCustomEntry, onSelectCustomEntry }: CustomPrioritySectionProps) {
  if (entries.length === 0) return null;

  return (
    <section>
      <PrioritySectionHeader
        libraryPath={`/c/${category.slug}`}
        onManage={() => onManageCustomWishlist(category)}
        title={<><CustomCategoryIcon name={category.icon} size={18} />{t("library.top10", { name: category.name_plural })}</>}
        titleColor={category.accent_color}
      />

      <Carousel itemCount={entries.length}>
        {entries.map((entry, index) => (
          <div key={entry.id} className={CAROUSEL_ITEM_CLASS}>
            <CustomEntryCard category={category} entry={entry} rank={index + 1} onPrioritize={onPrioritizeCustomEntry} onSelect={onSelectCustomEntry} />
          </div>
        ))}
      </Carousel>
    </section>
  );
}
