import type { ReactNode } from "react";
import type { FriendshipRelation } from "../../../../services/friendshipService/types";
import type { Profile } from "../../../../services/profileService/types";
import type { MediaItem } from "../../../../types";
import type { CustomLibraryCategory, PublicCustomList } from "../../../../types/customLibrary";
import type { UsernameAvailability } from "../../hooks/types";

export type ProfileStats = {
  completed: number;
  total: number;
};

export type ProfileSection = "library" | "reviews";

export type ProfileSectionTabsProps = {
  active: ProfileSection;
  onChange: (section: ProfileSection) => void;
};

export type ProfileReviewsProps = {
  isSelf: boolean;
  ownerId: string;
};

export type ProfileFollowState = {
  canFollow: boolean;
  followers: number | null;
  isBusy: boolean;
  isFollowing: boolean;
  onToggle: () => void;
};

export type ProfileHeaderProps = {
  follow: ProfileFollowState;
  friendCount: number | null;
  isBusy: boolean;
  onAccept: () => void;
  onEdit: () => void;
  onRemove: () => void;
  onSend: () => void;
  profile: Profile;
  relation: FriendshipRelation;
  stats: ProfileStats | null;
};

export type AvatarLightboxProps = {
  avatarUrl: string;
  name: string;
  onClose: () => void;
};

export type ProfileLibraryProps = {
  customLists: PublicCustomList[];
  isLoading: boolean;
  items: MediaItem[];
  onSelectItem: (item: MediaItem) => void;
};

export type ProfileFieldProps = {
  children: ReactNode;
  error?: string;
  hint?: ReactNode;
  label: string;
};

export type AvatarPickerProps = {
  avatarUrl: string | null;
  name: string;
  onRemove: () => void;
  onSelect: (file: File) => void;
};

export type PublicListsPickerProps = {
  categories: CustomLibraryCategory[];
  isLoading: boolean;
  isSelected: (category: CustomLibraryCategory) => boolean;
  onToggle: (category: CustomLibraryCategory) => void;
};

export type UsernameStatusProps = {
  availability: UsernameAvailability;
};

export type ProfileFormProps = {
  initialDisplayName?: string;
  onCancel?: () => void;
  onSaved: (profile: Profile) => void;
  profile: Profile | null;
  submitLabel: string;
};

export type EditProfileDialogProps = {
  onClose: () => void;
  onSaved: (profile: Profile) => void;
  profile: Profile;
};

export type ProfileSetupProps = {
  onSaved: (profile: Profile) => void;
};
