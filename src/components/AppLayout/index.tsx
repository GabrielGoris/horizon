import { Menu } from 'lucide-react'
import { useState } from 'react'
import { useCategoryNavigation } from '../../screens/initialScreen/hooks/useCategoryNavigation'
import { useCustomCategories } from '../../screens/initialScreen/hooks/useCustomCategories'
import { Sidebar } from '../Sidebar'
import type { AppLayoutProps } from './types'

export function AppLayout({ children, title }: AppLayoutProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const customCategories = useCustomCategories()
  const { mainSidebarCategories, secondarySidebarCategories } = useCategoryNavigation(customCategories.categories)

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-noir-base font-sans text-white">
      <Sidebar mainCategories={mainSidebarCategories} secondaryCategories={secondarySidebarCategories} isMobileMenuOpen={isMobileMenuOpen} onMobileMenuOpenChange={setIsMobileMenuOpen} />

      <div className="relative flex h-full min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-white/5 bg-[#131315] px-4 md:hidden">
          <button type="button" aria-label="Abrir menu" onClick={() => setIsMobileMenuOpen(true)} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-transparent text-neutral-400 transition hover:border-white/10 hover:bg-white/[0.04] hover:text-noir-champagne"><Menu size={20} /></button>
          <span className="truncate font-serif text-lg font-bold text-noir-champagne">{title}</span>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto p-4 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:p-8 sm:pb-[calc(6rem+env(safe-area-inset-bottom))] lg:p-12">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 pb-4 sm:gap-12 sm:pb-10">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
