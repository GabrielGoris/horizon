import { useMemo, useState } from "react";
import { CustomCategoryIcon } from "../../../../components/CustomCategoryIcon";
import { getCustomCategoryKey } from "../../../../utils/categoryLayout";
import { CATEGORIES } from "../../../initialScreen/consts";
import type { ProfileLibraryProps } from "../types";
import { CustomEntriesGrid } from "./components/CustomEntriesGrid";
import { LibraryTab } from "./components/LibraryTab";
import { MediaItemsGrid } from "./components/MediaItemsGrid";
import type { LibraryTabModel } from "./types";
import { t } from "../../../../i18n/index.ts";

export function ProfileLibrary({ customLists, isLoading, items, onSelectItem }: ProfileLibraryProps) {
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const tabs = useMemo<LibraryTabModel[]>(() => [
    ...CATEGORIES
      .map((category) => ({ count: items.filter((item) => item.type === category.id).length, icon: category.icon, key: category.id as string, label: category.plural }))
      .filter((tab) => tab.count > 0),
    ...customLists.map((list) => ({
      accentColor: list.accent_color,
      count: list.entries.length,
      icon: <CustomCategoryIcon name={list.icon} size={15} />,
      key: getCustomCategoryKey(list.id),
      label: list.name_plural,
    })),
  ], [customLists, items]);
  const activeKey = tabs.some((tab) => tab.key === selectedKey) ? selectedKey : tabs[0]?.key ?? null;
  const activeList = customLists.find((list) => getCustomCategoryKey(list.id) === activeKey);
  const activeCategory = CATEGORIES.find((category) => category.id === activeKey);
  const activeItems = useMemo(() => items.filter((item) => item.type === activeKey), [activeKey, items]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-2.5 sm:gap-6 md:grid-cols-4 lg:grid-cols-5">
        {Array.from({ length: 5 }, (_, index) => <div key={index} className="aspect-[2/3] animate-pulse bg-white/[0.04]" />)}
      </div>
    );
  }

  if (tabs.length === 0) {
    return <p className="py-16 text-center text-sm text-neutral-500">{t("social.nenhumaObraNaBibliotecaAinda")}</p>;
  }

  return (
    <section className="flex flex-col gap-6">
      <div data-horizontal-scroll className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label={t("social.bibliotecaDoPerfil")}>
        {tabs.map((tab) => <LibraryTab key={tab.key} isActive={tab.key === activeKey} onSelect={setSelectedKey} tab={tab} />)}
      </div>

      {activeList && <CustomEntriesGrid key={activeList.id} list={activeList} />}
      {activeCategory && <MediaItemsGrid key={activeCategory.id} items={activeItems} mediaType={activeCategory.id} onSelectItem={onSelectItem} />}
    </section>
  );
}
