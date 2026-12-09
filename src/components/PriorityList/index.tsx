import { useRef, useState } from 'react'
import { GripVertical, Trash2 } from 'lucide-react'
import { WISHLIST_LIMIT } from '../../services/wishlistService'
import type { PriorityItem } from '../../services/wishlistService/types'
import type { PriorityCoverProps, PriorityListProps } from './types'
import { t } from '../../i18n/index.ts'

const allPositions = Array.from({ length: WISHLIST_LIMIT }, (_, index) => index + 1)

function PriorityCover({ item, className }: PriorityCoverProps) {
  const cover = item.cover?.trim()
  if (!cover) return <div className={`${className} flex items-center justify-center bg-white/[0.04] px-3 text-center font-mono text-[9px] uppercase tracking-widest text-neutral-600`}>{t("library.semCapa")}</div>

  return <img src={cover} alt={item.title} className={`${className} object-cover pointer-events-none`} onError={(event) => event.currentTarget.remove()} />
}

function reorderItems<T extends PriorityItem>(list: T[], draggedId: string, targetPosition: number): T[] {
  const currentIndex = list.findIndex((item) => item.id === draggedId)
  if (currentIndex === -1) return list
  const next = [...list]
  const [moved] = next.splice(currentIndex, 1)
  const targetIndex = Math.max(0, Math.min(targetPosition - 1, next.length))
  next.splice(targetIndex, 0, moved)
  return next
}

export function PriorityList<T extends PriorityItem>({ items, pendingItem, isManagingList, isSaving = false, onPositionPreview, onMoveItem, onRemoveItem }: PriorityListProps<T>) {
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null)
  const [dragOverPosition, setDragOverPosition] = useState<number | null>(null)
  const [optimisticState, setOptimisticState] = useState<{ items: T[]; source: T[] } | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const dragStartRef = useRef({ x: 0, y: 0, moved: false, originalPosition: 1 })

  const baseItems = optimisticState?.source === items ? optimisticState.items : items
  const displayedItems = draggedItemId && dragOverPosition
    ? reorderItems(baseItems, draggedItemId, dragOverPosition)
    : baseItems
  const positions = isManagingList ? allPositions.slice(0, Math.max(displayedItems.length, 1)) : allPositions
  const draggedItem = draggedItemId ? displayedItems.find((item) => item.id === draggedItemId) : null

  function canDragItem(item?: T) {
    return Boolean(item) && !isSaving && (isManagingList || pendingItem?.id === item?.id)
  }

  function getPositionAtPoint(clientX: number, clientY: number) {
    const slots = containerRef.current?.querySelectorAll<HTMLElement>('[data-priority-slot]')
    if (!slots) return null

    for (const slot of slots) {
      const rect = slot.getBoundingClientRect()
      if (clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom) {
        const value = Number(slot.dataset.prioritySlot)
        return Number.isFinite(value) ? value : null
      }
    }

    return null
  }

  function finishDrag(fallbackPosition: number) {
    const activeId = draggedItemId
    const targetPosition = dragOverPosition ?? fallbackPosition
    const { moved, originalPosition } = dragStartRef.current
    const dragged = activeId ? baseItems.find((item) => item.id === activeId) : undefined

    setDraggedItemId(null)
    setDragOverPosition(null)

    if (!dragged) return

    if (isManagingList) {
      if (targetPosition !== originalPosition) {
        setOptimisticState({ items: reorderItems(baseItems, dragged.id, targetPosition), source: items })
        void onMoveItem?.(dragged, targetPosition)
      }
    } else if (pendingItem?.id === dragged.id && (moved || targetPosition !== originalPosition)) {
      onPositionPreview?.(targetPosition)
    }
  }

  return (
    <div ref={containerRef} className="grid grid-cols-1 gap-3 md:flex md:gap-4 md:overflow-x-auto md:pb-3">
      {positions.map((position) => {
        const slotItem = displayedItems[position - 1]
        const isNewItem = Boolean(pendingItem && slotItem?.id === pendingItem.id)
        const isDragging = slotItem?.id === draggedItemId
        const isDropTarget = Boolean(draggedItem && dragOverPosition === position && draggedItem.id !== slotItem?.id)
        const draggable = canDragItem(slotItem)
        const showRemoveButton = Boolean(slotItem && !isNewItem && onRemoveItem)

        return (
          <div
            key={position}
            data-priority-slot={position}
            onPointerDown={(event) => {
              if (event.pointerType === 'mouse' && event.button !== 0) return
              if ((event.target as HTMLElement).closest('button')) return
              if (!slotItem || !draggable) return
              dragStartRef.current = { x: event.clientX, y: event.clientY, moved: false, originalPosition: position }
              event.currentTarget.setPointerCapture(event.pointerId)
              setDraggedItemId(slotItem.id)
              setDragOverPosition(position)
            }}
            onPointerMove={(event) => {
              if (!draggedItemId) return
              if (!dragStartRef.current.moved && Math.hypot(event.clientX - dragStartRef.current.x, event.clientY - dragStartRef.current.y) > 4) {
                dragStartRef.current.moved = true
              }
              const target = getPositionAtPoint(event.clientX, event.clientY)
              if (target && target !== dragOverPosition) setDragOverPosition(target)
            }}
            onPointerUp={() => {
              if (draggedItemId) finishDrag(position)
            }}
            onPointerCancel={() => {
              setDraggedItemId(null)
              setDragOverPosition(null)
            }}
            onClick={() => {
              if (dragStartRef.current.moved) {
                dragStartRef.current.moved = false
                return
              }
              if (pendingItem) onPositionPreview?.(position)
            }}
            className={`group flex min-h-[130px] w-full rounded-xl border p-2 text-left transition-all md:min-h-0 md:w-[132px] md:shrink-0 md:flex-col ${isSaving ? 'cursor-not-allowed opacity-60' : draggable ? 'cursor-grab touch-none select-none active:cursor-grabbing' : pendingItem ? 'cursor-pointer' : ''} ${isNewItem ? 'border-noir-gold/55 bg-noir-gold/15 shadow-[0_18px_40px_rgba(212,175,55,0.12)]' : isDropTarget ? 'border-noir-gold bg-noir-gold/15 shadow-[0_0_0_2px_rgba(212,175,55,0.16)]' : 'border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.055]'} ${isDragging ? 'scale-[0.98] ring-2 ring-noir-gold/60 opacity-75' : ''}`}
          >
            <div className="relative h-[112px] w-[76px] shrink-0 overflow-hidden rounded-lg border border-white/10 bg-black/20 md:h-auto md:w-full md:aspect-[2/3]">
              <span className="absolute left-2 top-2 z-10 rounded bg-black/75 px-2 py-1 font-mono text-[10px] font-black text-noir-gold">#{position}</span>
              {draggable && <span className="absolute right-2 top-2 z-10 flex h-6 w-6 items-center justify-center rounded bg-black/75 text-neutral-300"><GripVertical size={14} /></span>}
              {slotItem ? <PriorityCover item={slotItem} className="h-full w-full" /> : <div className="flex h-full w-full items-center justify-center px-3 text-center font-mono text-[9px] uppercase tracking-widest text-neutral-600">{t("library.vazio")}</div>}
              {isNewItem && <div className="pointer-events-none absolute inset-0 border-2 border-noir-gold/70 bg-noir-gold/10" />}
            </div>

            <div className="ml-3 min-w-0 flex-1 pt-1 md:ml-0 md:mt-3 md:flex-none md:pt-0">
              {slotItem ? (
                <>
                  <strong className="block truncate text-sm text-white">{slotItem.title}</strong>
                  <span className="mt-1 block truncate font-mono text-[9px] uppercase tracking-wider text-neutral-500">{isNewItem ? t("library.novaPosicao") : slotItem.creator || t("library.criadorNaoInformado")}</span>
                  {showRemoveButton && (
                    <button
                      type="button"
                      aria-label={t("library.removerDaLista")}
                      disabled={isSaving}
                      onClick={(event) => {
                        event.stopPropagation()
                        void onRemoveItem?.(slotItem)
                      }}
                      className="mt-3 flex h-7 w-7 items-center justify-center rounded border border-red-400/20 bg-red-500/10 text-red-300 transition-colors hover:border-red-300/40 hover:text-red-100 disabled:cursor-not-allowed disabled:opacity-30 md:ml-auto"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </>
              ) : (
                <>
                  <strong className="block text-sm text-neutral-500">{t("library.posicaoVazia")}</strong>
                  <span className="mt-1 block font-mono text-[9px] uppercase tracking-wider text-neutral-700">{t("library.inserirAqui")}</span>
                </>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
