import type { ReactNode } from 'react'

export interface HeaderProps {
  addLabel?: string;
  searchPlaceholder?: string;
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  onAddClick?: () => void;
  onMobileMenuClick?: () => void;
  title?: string;
  userEmail?: string;
}

export type AccountLink = {
  end?: boolean;
  icon: ReactNode;
  label: string;
  showFriendRequests?: boolean;
  to: string;
};

export type AccountMenuProps = {
  userEmail?: string;
};
