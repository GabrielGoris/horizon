import { createElement } from "react";
import type { LayoutCategory } from "../../../utils/categoryLayout";
import { CustomCategoryIcon } from "../../CustomCategoryIcon";
import type { SidebarCategory } from "../types";

export function toSidebarCategory(layoutCategory: LayoutCategory): SidebarCategory {
  if (layoutCategory.kind === "media") {
    const { definition } = layoutCategory;

    return {
      key: layoutCategory.key,
      label: definition.plural,
      shortLabel: definition.plural.split(" ")[0],
      icon: definition.icon,
      to: `/${definition.id}`,
    };
  }

  const { category } = layoutCategory;

  return {
    key: layoutCategory.key,
    label: category.name_plural,
    shortLabel: category.name_plural.split(" ")[0],
    icon: createElement(CustomCategoryIcon, { name: category.icon, size: 15 }),
    to: `/c/${category.slug}`,
  };
}
