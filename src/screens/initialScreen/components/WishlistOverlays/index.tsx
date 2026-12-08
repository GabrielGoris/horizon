import { WishlistPriorityDialog } from "../../../../components/WishlistPriorityDialog";
import type { WishlistOverlaysProps } from "../types";

export function WishlistOverlays({ customWishlist, mediaWishlist }: WishlistOverlaysProps) {
  return (
    <>
      {mediaWishlist.mediaToPrioritize && (
        <WishlistPriorityDialog
          collection={mediaWishlist.wishlistDialogCollection}
          item={mediaWishlist.mediaToPrioritize}
          isSaving={mediaWishlist.isSavingWishlist}
          onCancel={mediaWishlist.cancelWishlistPriority}
          onConfirm={mediaWishlist.confirmWishlistPosition}
          onRemoveItem={mediaWishlist.removeWishlistItem}
        />
      )}
      {mediaWishlist.managedWishlistType && !mediaWishlist.mediaToPrioritize && (
        <WishlistPriorityDialog
          collection={mediaWishlist.wishlistDialogCollection}
          isSaving={mediaWishlist.isSavingWishlist}
          onCancel={mediaWishlist.cancelWishlistPriority}
          onMoveItem={mediaWishlist.moveWishlistItem}
          onRemoveItem={mediaWishlist.removeWishlistItem}
        />
      )}
      {customWishlist.entryToPrioritize && (
        <WishlistPriorityDialog
          collection={customWishlist.dialogCollection}
          item={customWishlist.entryToPrioritize}
          isSaving={customWishlist.isSaving}
          onCancel={customWishlist.cancel}
          onConfirm={customWishlist.confirmPosition}
          onRemoveItem={customWishlist.removeItem}
        />
      )}
      {customWishlist.managedCategory && !customWishlist.entryToPrioritize && (
        <WishlistPriorityDialog
          collection={customWishlist.dialogCollection}
          isSaving={customWishlist.isSaving}
          onCancel={customWishlist.cancel}
          onMoveItem={customWishlist.moveItem}
          onRemoveItem={customWishlist.removeItem}
        />
      )}
    </>
  );
}
