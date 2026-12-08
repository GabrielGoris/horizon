import { Search } from "lucide-react";
import { useState } from "react";
import { useUserSearch } from "../../hooks/useUserSearch";
import { FriendsPanel } from "../FriendsPanel";
import type { UserSearchProps } from "../types";
import { t } from "../../../../i18n/index.ts";

export function UserSearch({ friendships }: UserSearchProps) {
  const [query, setQuery] = useState("");
  const search = useUserSearch(query);

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("social.buscarPorUsuarioOuNome")}
          autoCapitalize="none"
          className="h-12 w-full rounded-full border border-white/5 bg-[#18181c] pl-11 pr-4 text-sm text-white outline-none transition-all placeholder:text-neutral-600 focus:border-noir-gold"
        />
      </div>

      {search.hasQuery && (
        <FriendsPanel
          title={t("social.resultados")}
          emptyMessage={search.isSearching ? t("social.buscando") : t("social.nenhumUsuarioEncontrado")}
          friendships={friendships}
          profiles={search.profiles}
        />
      )}
    </div>
  );
}
