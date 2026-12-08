import { useEffect, useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useMyProfile } from '../../../../hooks/useMyProfile'
import { useSocialBadges } from '../../../../hooks/useSocialBadges'
import { t } from '../../../../i18n/index.ts'
import { supabase } from '../../../../lib/supabase'
import { CountBadge } from '../../../CountBadge'
import { ProfileAvatar } from '../../../ProfileAvatar'
import { ACCOUNT_LINKS } from '../../consts'
import type { AccountMenuProps } from '../../types'

export function AccountMenu({ userEmail }: AccountMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [sessionEmail, setSessionEmail] = useState<string | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const { profile } = useMyProfile()
  const pendingRequests = useSocialBadges().total
  const email = userEmail ?? sessionEmail ?? ''
  const name = profile?.display_name || profile?.username || email || t('header.accountFallback')

  useEffect(() => {
    if (userEmail) return
    let isMounted = true

    void supabase.auth.getSession().then(({ data }) => {
      if (isMounted) setSessionEmail(data.session?.user.email ?? null)
    })

    return () => {
      isMounted = false
    }
  }, [userEmail])

  useEffect(() => {
    if (!isOpen) return undefined

    const handlePointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setIsOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [isOpen])

  return (
    <div ref={menuRef} className="relative shrink-0">
      <button type="button" onClick={() => setIsOpen((current) => !current)} aria-label={t('header.openAccount')} aria-expanded={isOpen} title={email || t('settings.sections.account.title')} className="relative flex rounded-full transition hover:opacity-85">
        <ProfileAvatar avatarUrl={profile?.avatar_url} name={name} />
        {pendingRequests > 0 && <span aria-hidden className="pointer-events-none absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-[#131315] bg-noir-gold" />}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-[calc(100%+0.75rem)] z-50 flex max-h-[calc(100dvh-6rem)] w-72 flex-col overflow-hidden rounded-xl border border-white/10 bg-[#1a1a1e] shadow-2xl shadow-black/60">
          <div className="flex items-center gap-3 border-b border-white/5 px-4 py-4">
            <ProfileAvatar avatarUrl={profile?.avatar_url} name={name} />
            <span className="min-w-0">
              <strong className="block truncate text-sm text-white">{name}</strong>
              <span className="block truncate font-mono text-[10px] text-neutral-500">{profile ? `@${profile.username}` : email}</span>
            </span>
          </div>

          <nav className="flex flex-col gap-1 overflow-y-auto p-2" aria-label={t('header.accountOptions')}>
            {ACCOUNT_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) => `flex h-10 items-center gap-3 rounded-lg px-3 text-[11px] font-bold uppercase tracking-wide transition ${isActive ? 'bg-noir-gold/10 text-noir-champagne' : 'text-neutral-500 hover:bg-white/[0.04] hover:text-white'}`}
              >
                {link.icon}
                <span>{link.label}</span>
                {link.showFriendRequests && <CountBadge count={pendingRequests} className="ml-auto" />}
              </NavLink>
            ))}
          </nav>
        </div>
      )}
    </div>
  )
}
