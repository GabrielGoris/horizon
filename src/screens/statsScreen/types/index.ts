import type { ReactNode } from "react";

export type StatTileProps = {
  hint?: string;
  icon: ReactNode;
  label: string;
  value: string;
};

export type BarListItem = {
  label: string;
  value: number;
};

export type BarListProps = {
  emptyMessage: string;
  items: BarListItem[];
  title: string;
};
