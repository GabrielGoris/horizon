import { ArrowLeft, Menu } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { isRootPath, useGoBack } from '../../hooks/useGoBack'
import { t } from '../../i18n/index.ts'
import { AccountMenu } from './components/AccountMenu'
import type { HeaderProps } from './types'

const IconSearch = ({ className = 'w-4 h-4' }) => <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
const IconPlus = ({ className = 'w-4 h-4' }) => <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>

export function Header({ addLabel = t('header.addMedia'), searchPlaceholder = t('header.searchLibrary'), searchQuery = '', onSearchChange, onAddClick, onMobileMenuClick, title, userEmail }: HeaderProps) {
  const { pathname } = useLocation()
  const goBack = useGoBack()
  const showBack = !isRootPath(pathname)

  return (
    <header className="sticky top-0 z-[45] flex h-16 shrink-0 items-center justify-start gap-3 border-b border-white/5 bg-[#131315] px-4 md:bg-[#131315]/90 md:backdrop-blur-md sm:h-20 sm:px-8 lg:px-10">
      {showBack && <button type="button" aria-label={t('common.back')} title={t('common.back')} onClick={goBack} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-transparent text-neutral-400 transition hover:border-white/10 hover:bg-white/[0.04] hover:text-noir-champagne"><ArrowLeft size={20} /></button>}
      {onMobileMenuClick && !showBack && <button type="button" aria-label={t('nav.openMenu')} onClick={onMobileMenuClick} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-transparent text-neutral-400 transition hover:border-white/10 hover:bg-white/[0.04] hover:text-noir-champagne md:hidden"><Menu size={20} /></button>}

      {onSearchChange ? (
        <div className="relative min-w-0 flex-1 sm:w-96 sm:flex-none">
          <IconSearch className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
          <input type="text" placeholder={searchPlaceholder} value={searchQuery} onChange={(event) => onSearchChange(event.target.value)} className="w-full rounded-full border border-white/5 bg-[#18181c] py-2.5 pl-11 pr-4 text-xs text-white outline-none transition-all placeholder:text-neutral-600 focus:border-noir-gold" />
        </div>
      ) : (
        <span className="min-w-0 flex-1 truncate font-serif text-lg font-bold text-noir-champagne md:hidden">{title}</span>
      )}

      <div className="ml-auto flex shrink-0 items-center gap-3">
        {onAddClick && <button type="button" onClick={onAddClick} aria-label={addLabel} className="hidden shrink-0 items-center justify-center gap-2 rounded-full bg-noir-gold px-5 py-2.5 text-[10px] font-bold uppercase tracking-widest text-black shadow-lg shadow-noir-gold/10 transition-all hover:bg-white md:flex"><IconPlus className="h-4 w-4" /> {addLabel}</button>}

        <AccountMenu userEmail={userEmail} />
      </div>
    </header>
  )
}
