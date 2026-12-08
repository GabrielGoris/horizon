import { Link } from "react-router-dom";
import { AppLayout } from "../../components/AppLayout";
import { FriendSuggestions } from "../../components/FriendSuggestions";
import { useFriendships } from "../../hooks/useFriendships";
import { useMyProfile } from "../../hooks/useMyProfile";
import { FriendsPanel } from "./components/FriendsPanel";
import { UserSearch } from "./components/UserSearch";
import { t } from "../../i18n/index.ts";

export function FriendsScreen() {
  const { isLoading: isLoadingProfile, profile } = useMyProfile();
  const friendships = useFriendships();

  return (
    <AppLayout title={t("social.amigos")}>
      <div className="border-b border-white/5 pb-4">
        <h1 className="font-serif text-3xl font-extrabold text-white">{t("social.amigos")}</h1>
        <p className="mt-1 text-sm text-neutral-500">{t("social.encontrePessoasAceitePedidosE")}</p>
      </div>

      {!isLoadingProfile && !profile ? (
        <div className="rounded-xl border border-noir-gold/25 bg-noir-gold/10 px-6 py-5">
          <h2 className="text-sm font-bold text-noir-champagne">{t("social.crieSeuNomeDeUsuario")}</h2>
          <p className="mt-1 text-sm text-neutral-400">{t("social.vocePrecisaDeUmPerfil")}</p>
          <Link to="/profile" className="mt-4 inline-flex h-10 items-center rounded-lg border border-noir-gold/35 bg-noir-gold/10 px-4 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-noir-champagne hover:bg-noir-gold/20">{t("social.criarPerfil")}</Link>
        </div>
      ) : (
        <>
          <UserSearch friendships={friendships} />
          <FriendSuggestions friendships={friendships} />
          {friendships.receivedRequests.length > 0 && (
            <FriendsPanel
              title={t("social.receivedRequests", { count: friendships.receivedRequests.length })}
              emptyMessage=""
              friendships={friendships}
              profiles={friendships.receivedRequests.map((friendship) => friendship.profile)}
            />
          )}
          <FriendsPanel
            title={t("social.yourFriends", { count: friendships.friends.length })}
            emptyMessage={friendships.isLoading ? t("social.carregando") : t("social.voceAindaNaoAdicionouNinguem")}
            friendships={friendships}
            profiles={friendships.friends.map((friendship) => friendship.profile)}
          />
          {friendships.sentRequests.length > 0 && (
            <FriendsPanel
              title={t("social.pedidosEnviados")}
              emptyMessage=""
              friendships={friendships}
              profiles={friendships.sentRequests.map((friendship) => friendship.profile)}
            />
          )}
        </>
      )}
    </AppLayout>
  );
}
