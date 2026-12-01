import { ChevronRight, CircleUserRound, Users } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CountBadge } from '../../../../components/CountBadge';
import { ProfileAvatar } from '../../../../components/ProfileAvatar';
import { useMyProfile } from '../../../../hooks/useMyProfile';
import { useSocialBadges } from '../../../../hooks/useSocialBadges';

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
  const name = profile?.display_name || profile?.username || 'Meu perfil';
  const rows: ShortcutRow[] = [
    {
      badge: 0,
      description: profile ? `@${profile.username}` : 'Crie seu @ para ser encontrado pelos amigos.',
      icon: profile ? <ProfileAvatar avatarUrl={profile.avatar_url} name={name} /> : <ShortcutIcon><CircleUserRound size={18} /></ShortcutIcon>,
      label: 'Meu perfil',
      to: '/profile',
    },
    {
      badge: byKey.friends ?? 0,
      description: byKey.friends ? 'Você tem pedidos de amizade aguardando.' : 'Busque pessoas e veja seus amigos.',
      icon: <ShortcutIcon><Users size={18} /></ShortcutIcon>,
      label: 'Amigos',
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
