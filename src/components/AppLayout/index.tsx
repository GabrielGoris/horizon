import { useState } from 'react'
import { useCategoryNavigation } from '../../screens/initialScreen/hooks/useCategoryNavigation'
import { useCustomCategories } from '../../screens/initialScreen/hooks/useCustomCategories'
import { Header } from '../Header'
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
        <Header title={title} onMobileMenuClick={() => setIsMobileMenuOpen(true)} />

        <main className="min-h-0 flex-1 overflow-y-auto p-4 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:p-8 sm:pb-[calc(6rem+env(safe-area-inset-bottom))] lg:p-12">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 pb-4 sm:gap-12 sm:pb-10">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
