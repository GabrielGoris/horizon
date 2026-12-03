import { CircleUserRound, Compass, Users } from 'lucide-react'
import type { SidebarCategory } from '../types'

export const SOCIAL_LINKS: SidebarCategory[] = [
  { key: 'profile', label: 'Meu perfil', shortLabel: 'Perfil', icon: <CircleUserRound size={15} strokeWidth={2.2} />, to: '/profile' },
  { key: 'friends', label: 'Amigos', shortLabel: 'Amigos', icon: <Users size={15} strokeWidth={2.2} />, to: '/friends' },
  { key: 'discover', label: 'Descobrir', shortLabel: 'Descobrir', icon: <Compass size={15} strokeWidth={2.2} />, to: '/discover' },
]
