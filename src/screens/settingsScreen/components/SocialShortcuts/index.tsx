import { ChevronRight, CircleUserRound, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CountBadge } from '../../../../components/CountBadge';
import { ProfileAvatar } from '../../../../components/ProfileAvatar';
import { useMyProfile } from '../../../../hooks/useMyProfile';
import { usePendingFriendRequests } from '../../../../hooks/usePendingFriendRequests';

const ROW_CLASS = 'flex items-center gap-4 border-b border-white/5 px-6 py-4 transition last:border-b-0 hover:bg-white/[0.025]';

export function SocialShortcuts() {
  const { profile } = useMyProfile();
  const pendingRequests = usePendingFriendRequests();
  const name = profile?.display_name || profile?.username || 'Meu perfil';

  return (
    <section className="overflow-hidden rounded-xl border border-white/10 bg-[#1a1a1e]">
      <Link to="/profile" className={ROW_CLASS}>
        {profile ? <ProfileAvatar avatarUrl={profile.avatar_url} name={name} /> : <span className="flex h-10 w-10 items-center justify-center rounded-full bg-noir-gold/10 text-noir-gold"><CircleUserRound size={18} /></span>}
        <span className="min-w-0 flex-1">
          <strong className="block text-sm text-white">Meu perfil</strong>
          <span className="block truncate text-sm text-neutral-500">{profile ? `@${profile.username}` : 'Crie seu @ para ser encontrado pelos amigos.'}</span>
        </span>
        <ChevronRight size={18} className="shrink-0 text-neutral-600" />
      </Link>
      <Link to="/friends" className={ROW_CLASS}>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-noir-gold/10 text-noir-gold"><Users size={18} /></span>
        <span className="min-w-0 flex-1">
          <strong className="block text-sm text-white">Amigos</strong>
          <span className="block text-sm text-neutral-500">{pendingRequests > 0 ? 'Você tem pedidos de amizade aguardando.' : 'Busque pessoas e veja seus amigos.'}</span>
        </span>
        <CountBadge count={pendingRequests} />
        <ChevronRight size={18} className="shrink-0 text-neutral-600" />
      </Link>
    </section>
  );
}
