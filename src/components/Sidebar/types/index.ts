import type { ReactNode } from 'react';
import type { MediaType } from '../../../types';

export interface CategoryDef {
  id: MediaType;
  plural: string;
  singular: string;
  icon: ReactNode;
  unit?: string;
}

export interface SidebarCategory {
  key: string;
  label: string;
  shortLabel: string;
  icon: ReactNode;
  to: string;
}

export interface SidebarProps {
  mainCategories: SidebarCategory[];
  secondaryCategories?: SidebarCategory[];
  onAddCategory?: () => void;
  onLibraryClick?: () => void;
  isMobileMenuOpen?: boolean;
  onMobileMenuOpenChange?: (isOpen: boolean) => void;
}

export interface SidebarItemProps {
  label: string;
  icon: ReactNode;
  to: string;
  end?: boolean;
  activeVariant?: 'primary' | 'secondary';
  badge?: number;
  collapsed?: boolean;
  onClick?: () => void;
}
