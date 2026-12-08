import { Bell, CreditCard, Import, LayoutGrid, Plug, Shield, UserRound } from 'lucide-react'
import { t } from '../../../i18n/index.ts'
import type { AccountLink } from '../types'

export const ACCOUNT_LINKS: AccountLink[] = [
  { label: t('settings.sections.account.title'), to: '/settings', icon: <UserRound size={15} />, end: true, showFriendRequests: true },
  { label: t('settings.sections.library.title'), to: '/settings/library', icon: <LayoutGrid size={15} /> },
  { label: t('settings.sections.security.title'), to: '/settings/security', icon: <Shield size={15} /> },
  { label: t('settings.sections.integrations.title'), to: '/settings/integrations', icon: <Plug size={15} /> },
  { label: t('settings.sections.import.title'), to: '/settings/import', icon: <Import size={15} /> },
  { label: t('settings.sections.notifications.title'), to: '/settings/notifications', icon: <Bell size={15} /> },
  { label: t('settings.sections.billing.title'), to: '/settings/billing', icon: <CreditCard size={15} /> },
]
