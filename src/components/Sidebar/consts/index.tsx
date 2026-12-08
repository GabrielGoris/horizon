import { CircleUserRound, Compass, Newspaper, Users } from 'lucide-react'
import { t } from '../../../i18n/index.ts'
import type { SidebarCategory } from '../types'

export const SOCIAL_LINKS: SidebarCategory[] = [
  { key: 'profile', label: t('nav.myProfile'), shortLabel: t('nav.profile'), icon: <CircleUserRound size={15} strokeWidth={2.2} />, to: '/profile' },
  { key: 'feed', label: t('nav.feed'), shortLabel: t('nav.feed'), icon: <Newspaper size={15} strokeWidth={2.2} />, to: '/feed' },
  { key: 'friends', label: t('nav.friends'), shortLabel: t('nav.friends'), icon: <Users size={15} strokeWidth={2.2} />, to: '/friends' },
  { key: 'discover', label: t('nav.discover'), shortLabel: t('nav.discover'), icon: <Compass size={15} strokeWidth={2.2} />, to: '/discover' },
]
