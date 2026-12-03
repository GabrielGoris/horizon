import { Bell, CreditCard, LayoutGrid, Plug, Shield, UserRound } from 'lucide-react'
import type { AccountLink } from '../types'

export const ACCOUNT_LINKS: AccountLink[] = [
  { label: 'Conta', to: '/settings', icon: <UserRound size={15} />, end: true, showFriendRequests: true },
  { label: 'Biblioteca', to: '/settings/library', icon: <LayoutGrid size={15} /> },
  { label: 'Segurança', to: '/settings/security', icon: <Shield size={15} /> },
  { label: 'Integrações', to: '/settings/integrations', icon: <Plug size={15} /> },
  { label: 'Notificações', to: '/settings/notifications', icon: <Bell size={15} /> },
  { label: 'Apoiador', to: '/settings/billing', icon: <CreditCard size={15} /> },
]
