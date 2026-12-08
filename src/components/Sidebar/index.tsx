import { CircleUserRound, Compass, LayoutGrid, Newspaper, PanelLeftClose, PanelLeftOpen, Plus, Users, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useSocialBadges } from '../../hooks/useSocialBadges'
import { t } from '../../i18n/index.ts'
import { CountBadge } from '../CountBadge'
import { SOCIAL_LINKS } from './consts'
import { SidebarItem } from './SideBarItem'
import type { SidebarProps } from './types'

const COLLAPSED_STORAGE_KEY = 'horizon:sidebar-collapsed'

function readCollapsed() {
  try {
    return localStorage.getItem(COLLAPSED_STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

function SectionLabel({ children, collapsed, className = '' }: { children: ReactNode; collapsed: boolean; className?: string }) {
  if (collapsed) return <span aria-hidden className={`mx-auto my-2 h-px w-8 shrink-0 bg-white/10 ${className}`} />

  return <span className={`mb-1 ml-4 shrink-0 text-[10px] font-bold uppercase tracking-[0.28em] text-neutral-600 ${className}`}>{children}</span>
}

export function Sidebar({ mainCategories, secondaryCategories = [], isMobileMenuOpen, onAddCategory, onLibraryClick, onMobileMenuOpenChange }: SidebarProps) {
  const socialBadges = useSocialBadges()
  const [collapsed, setCollapsed] = useState(readCollapsed)

  const toggleCollapsed = () => {
    const next = !collapsed
    setCollapsed(next)
    try {
      localStorage.setItem(COLLAPSED_STORAGE_KEY, next ? '1' : '0')
    } catch {
      return
    }
  }

  return (
    <>
      <aside className={`hidden h-screen shrink-0 flex-col border-r border-white/5 bg-noir-base pb-2 pt-9 transition-[width,padding] duration-200 md:flex ${collapsed ? 'w-[84px] px-3' : 'w-[324px] px-[34px]'}`}>
        <div className={`flex min-h-0 flex-1 flex-col ${collapsed ? 'gap-8' : 'gap-[66px]'}`}>
          <div className={`flex items-center gap-2 ${collapsed ? 'flex-col' : ''}`}>
            {collapsed ? (
              <span className="font-serif text-[31px] font-extrabold italic leading-none text-noir-champagne lowercase">h<span className="text-noir-gold">.</span></span>
            ) : (
              <>
                <span className="font-serif text-[31px] font-extrabold italic leading-none text-noir-champagne lowercase">horizon<span className="text-noir-gold">.</span></span>
                <span className="mt-1 rounded border border-noir-gold/25 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.24em] text-noir-gold/70">Noir</span>
              </>
            )}
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label={collapsed ? t('nav.expandSidebar') : t('nav.collapseSidebar')}
              title={collapsed ? t('nav.expandSidebarShort') : t('nav.collapseSidebarShort')}
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-neutral-600 transition hover:bg-white/[0.04] hover:text-noir-champagne ${collapsed ? 'mt-3' : 'ml-auto'}`}
            >
              {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
            </button>
          </div>

          <nav className={`flex min-h-0 flex-1 flex-col gap-[14px] overflow-y-auto ${collapsed ? '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden' : 'pr-2'}`} aria-label={t('nav.library')}>
            <SectionLabel collapsed={collapsed}>{t('nav.social')}</SectionLabel>
            {SOCIAL_LINKS.map((link) => <SidebarItem key={link.key} label={link.label} icon={link.icon} to={link.to} badge={socialBadges.byKey[link.key] ?? 0} collapsed={collapsed} />)}

            <SectionLabel collapsed={collapsed} className={collapsed ? '' : 'mt-5'}>{t('nav.library')}</SectionLabel>
            <SidebarItem label={t('nav.shelf')} icon={<LayoutGrid size={15} strokeWidth={2.3} />} to="/" end activeVariant="primary" collapsed={collapsed} onClick={onLibraryClick} />
            {mainCategories.map((category) => <SidebarItem key={category.key} label={category.label} icon={category.icon} to={category.to} badge={socialBadges.byKey[category.key] ?? 0} collapsed={collapsed} onClick={onLibraryClick} />)}

            {collapsed ? (
              <SectionLabel collapsed>{t('nav.myCategories')}</SectionLabel>
            ) : (
              <span className="mb-1 ml-4 mt-5 flex shrink-0 items-center justify-between text-[10px] font-bold uppercase tracking-[0.28em] text-neutral-600">
                {t('nav.myCategories')}
                {onAddCategory && <button type="button" aria-label={t('nav.addCategory')} onClick={onAddCategory} className="mr-2 flex h-7 w-7 items-center justify-center rounded-md border border-white/10 text-neutral-500 transition hover:border-noir-gold/30 hover:text-noir-gold"><Plus size={13} /></button>}
              </span>
            )}
            {secondaryCategories.map((category) => <SidebarItem key={category.key} label={category.label} icon={category.icon} to={category.to} badge={socialBadges.byKey[category.key] ?? 0} collapsed={collapsed} onClick={onLibraryClick} />)}
            {collapsed && onAddCategory && (
              <button type="button" aria-label={t('nav.addCategory')} title={t('nav.newCategory')} onClick={onAddCategory} className="mx-auto flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-lg border border-dashed border-white/10 text-neutral-500 transition hover:border-noir-gold/30 hover:text-noir-gold"><Plus size={15} /></button>
            )}
          </nav>
        </div>

      </aside>

      <MobileNavigation mainCategories={mainCategories} secondaryCategories={secondaryCategories} isMobileMenuOpen={isMobileMenuOpen} onAddCategory={onAddCategory} onLibraryClick={onLibraryClick} onMobileMenuOpenChange={onMobileMenuOpenChange} />
    </>
  )
}

export function MobileNavigation({ mainCategories, secondaryCategories = [], isMobileMenuOpen = false, onAddCategory, onLibraryClick, onMobileMenuOpenChange }: SidebarProps) {
  const closeMenu = () => onMobileMenuOpenChange?.(false)
  const handleLibrarySelect = () => { closeMenu(); onLibraryClick?.() }
  const socialBadges = useSocialBadges()
  const hasLibraryBadge = [...mainCategories, ...secondaryCategories].some((category) => (socialBadges.byKey[category.key] ?? 0) > 0)

  return (
    <>
      <nav aria-label={t('nav.libraries')} className="fixed inset-x-0 bottom-0 z-40 flex h-[calc(4.5rem+env(safe-area-inset-bottom))] items-start justify-around border-t border-white/10 bg-[#131315] px-1 pt-2 md:hidden">
        <MobileLink label={t('nav.shelf')} to="/" icon={<LayoutGrid size={19} />} end hasBadge={hasLibraryBadge} onClick={onLibraryClick} />
        <MobileLink label={t('nav.discover')} to="/discover" icon={<Compass size={19} />} />
        <MobileLink label={t('nav.feed')} to="/feed" icon={<Newspaper size={19} />} />
        <MobileLink label={t('nav.friends')} to="/friends" icon={<Users size={19} />} hasBadge={(socialBadges.byKey.friends ?? 0) > 0} />
        <MobileLink label={t('nav.profile')} to="/profile" icon={<CircleUserRound size={19} />} />
      </nav>

      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm md:hidden" onClick={closeMenu}>
          <section aria-label={t('nav.mainMenu')} className="absolute inset-y-0 left-0 flex w-[min(21rem,86vw)] flex-col overflow-y-auto border-r border-white/10 bg-[#171719] px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-5 shadow-[24px_0_70px_rgba(0,0,0,0.6)]" onClick={(event) => event.stopPropagation()}>
            <div className="mb-10 flex items-center justify-between">
              <span className="font-serif text-[30px] font-extrabold italic leading-none text-noir-champagne lowercase">horizon<span className="text-noir-gold">.</span></span>
              <button type="button" onClick={closeMenu} aria-label={t('nav.closeMenu')} className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-neutral-400 transition hover:bg-white/[0.04] hover:text-white"><X size={18} /></button>
            </div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-neutral-500">{t('nav.library')}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {mainCategories.map((category) => <MenuLink key={category.key} label={category.label} to={category.to} icon={category.icon} onSelect={handleLibrarySelect} badge={socialBadges.byKey[category.key] ?? 0} />)}
            </div>
            {secondaryCategories.length > 0 && <p className="mt-6 font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-neutral-500">{t('nav.myCategories')}</p>}
            {secondaryCategories.length > 0 && <div className="mt-3 grid grid-cols-2 gap-2">{secondaryCategories.map((category) => <MenuLink key={category.key} label={category.label} to={category.to} icon={category.icon} onSelect={handleLibrarySelect} badge={socialBadges.byKey[category.key] ?? 0} />)}</div>}
            {onAddCategory && <button type="button" onClick={() => { closeMenu(); onAddCategory() }} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-noir-gold/25 bg-noir-gold/10 px-4 py-3 font-mono text-[10px] font-bold uppercase tracking-wider text-noir-champagne"><Plus size={15} /> {t('nav.newCategory')}</button>}
          </section>
        </div>
      )}
    </>
  )
}

function MobileLink({ end, hasBadge = false, icon, label, onClick, to }: { end?: boolean; hasBadge?: boolean; icon: ReactNode; label: string; onClick?: () => void; to: string }) {
  return <NavLink to={to} end={end} onClick={onClick} className={({ isActive }) => `relative flex min-w-0 flex-1 flex-col items-center gap-1 px-1 py-1 text-[9px] font-semibold ${isActive ? 'text-noir-gold' : 'text-neutral-500'}`}>{icon}{hasBadge && <span aria-hidden className="absolute left-1/2 top-0.5 ml-2 h-2 w-2 rounded-full bg-noir-gold" />}<span className="max-w-full truncate">{label}</span></NavLink>
}

function MenuLink({ badge = 0, icon, label, onSelect, to }: { badge?: number; icon: ReactNode; label: string; onSelect: () => void; to: string }) {
  return <NavLink to={to} onClick={onSelect} className="flex min-h-16 items-center gap-3 rounded-xl border border-white/10 bg-black/10 px-3 text-sm font-semibold text-neutral-200"><span className="text-noir-gold">{icon}</span><span className="line-clamp-2">{label}</span><CountBadge count={badge} className="ml-auto" /></NavLink>
}
