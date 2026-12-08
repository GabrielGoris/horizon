import { ChevronRight, CircleUserRound, Users } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CountBadge } from '../../../../components/CountBadge';
import { ProfileAvatar } from '../../../../components/ProfileAvatar';
import { useMyProfile } from '../../../../hooks/useMyProfile';
import { useSocialBadges } from '../../../../hooks/useSocialBadges';
import { t } from '../../../../i18n/index.ts';

type ShortcutRow = {
  badge: number;
  description: string;
  icon: ReactNode;
  label: string;
  to: string;
};

function ShortcutIcon({ children }: { children: ReactNode }) {
  return <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-noir-gold/10 text-noir-gold">{children}</span>;
}

export function SocialShortcuts() {
  const { profile } = useMyProfile();
  const { byKey } = useSocialBadges();
  const name = profile?.display_name || profile?.username || t('nav.myProfile');
  const rows: ShortcutRow[] = [
    {
      badge: 0,
      description: profile ? `@${profile.username}` : t('settings.social.createAt'),
      icon: profile ? <ProfileAvatar avatarUrl={profile.avatar_url} name={name} /> : <ShortcutIcon><CircleUserRound size={18} /></ShortcutIcon>,
      label: t('nav.myProfile'),
      to: '/profile',
    },
    {
      badge: byKey.friends ?? 0,
      description: byKey.friends ? t('settings.social.pendingRequests') : t('settings.social.findPeople'),
      icon: <ShortcutIcon><Users size={18} /></ShortcutIcon>,
      label: t('nav.friends'),
      to: '/friends',
    },
  ];

  return (
    <section className="overflow-hidden rounded-xl border border-white/10 bg-[#1a1a1e]">
      {rows.map((row) => (
        <Link key={row.to} to={row.to} className="flex items-center gap-4 border-b border-white/5 px-6 py-4 transition last:border-b-0 hover:bg-white/[0.025]">
          {row.icon}
          <span className="min-w-0 flex-1">
            <strong className="block text-sm text-white">{row.label}</strong>
            <span className="block truncate text-sm text-neutral-500">{row.description}</span>
          </span>
          <CountBadge count={row.badge} />
          <ChevronRight size={18} className="shrink-0 text-neutral-600" />
        </Link>
      ))}
    </section>
  );
}
