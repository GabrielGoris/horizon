import { CheckCircle2, LoaderCircle, RefreshCw, Sparkles, Unlink, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useToast } from "../../../../../../components/ToastProvider/hooks/useToast";
import { useSupporter } from "../../../../../../hooks/useSupporter";
import {
  fetchSyncConnections,
  normalizeSyncAccount,
  removeSyncConnection,
  runSourceSync,
  saveSyncConnection,
} from "../../../../../../services/syncService";
import type { SyncConnection, SyncSource } from "../../../../../../services/syncService";

const SYNC_SOURCES: Array<{ hint: string; id: SyncSource; label: string; placeholder: string }> = [
  { hint: "Seu @ do Letterboxd. Puxa os filmes mais recentes do seu diário.", id: "letterboxd", label: "Letterboxd", placeholder: "@usuario" },
  { hint: "Seu @ do AniList, com a lista pública.", id: "anilist", label: "AniList", placeholder: "@usuario" },
  { hint: "Seu @ do MyAnimeList, com a lista pública.", id: "myanimelist", label: "MyAnimeList", placeholder: "@usuario" },
  { hint: "O link do seu perfil no Goodreads (goodreads.com/user/show/…).", id: "goodreads", label: "Goodreads", placeholder: "Link do perfil" },
];

function formatSync(connection: SyncConnection) {
  if (!connection.last_synced_at) return "Aguardando a primeira sincronização";
  const when = new Date(connection.last_synced_at).toLocaleString("pt-BR", { day: "2-digit", hour: "2-digit", minute: "2-digit", month: "2-digit" });
  if (connection.last_status === "error") return `Falhou em ${when}: ${connection.last_error ?? "erro desconhecido"}`;
  const changes = connection.last_added + connection.last_updated;
  return `Sincronizado em ${when}${changes ? ` · ${connection.last_added} novas, ${connection.last_updated} atualizadas` : " · nada novo"}`;
}

export function SyncSection() {
  const { notify } = useToast();
  const { isLoaded, isSupporter } = useSupporter();
  const [connections, setConnections] = useState<SyncConnection[] | null>(null);
  const [drafts, setDrafts] = useState<Partial<Record<SyncSource, string>>>({});
  const [busy, setBusy] = useState<SyncSource | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupporter) return;
    let isMounted = true;

    fetchSyncConnections()
      .then((data) => {
        if (isMounted) setConnections(data);
      })
      .catch((loadError) => {
        console.warn(loadError);
        if (isMounted) {
          setConnections([]);
          setError("Não foi possível carregar suas sincronizações.");
        }
      });

    return () => {
      isMounted = false;
    };
  }, [isSupporter]);

  const replace = (connection: SyncConnection | null, source: SyncSource) => {
    setConnections((current) => {
      const others = (current ?? []).filter((item) => item.source !== source);
      return connection ? [...others, connection] : others;
    });
  };

  const sync = async (connection: SyncConnection) => {
    setBusy(connection.source);
    const { connection: saved, result } = await runSourceSync(connection);
    replace(saved ?? connection, connection.source);
    setBusy(null);
    if (result && result.created + result.updated > 0) {
      notify({ tone: "success", title: "Biblioteca sincronizada", message: `${result.created} novas e ${result.updated} atualizadas.` });
    }
  };

  const connect = async (source: SyncSource) => {
    const account = normalizeSyncAccount(source, drafts[source] ?? "");
    if (!account) {
      setError(source === "goodreads" ? "Cole o link do seu perfil no Goodreads (com o número)." : "Esse usuário não parece válido.");
      return;
    }

    setError(null);
    setBusy(source);
    try {
      const saved = await saveSyncConnection(source, account);
      replace(saved, source);
      setDrafts((current) => ({ ...current, [source]: "" }));
      setBusy(null);
      await sync(saved);
    } catch (connectError) {
      console.error(connectError);
      setError("Não foi possível salvar a conexão.");
      setBusy(null);
    }
  };

  const disconnect = async (source: SyncSource) => {
    setBusy(source);
    try {
      await removeSyncConnection(source);
      replace(null, source);
    } catch (removeError) {
      console.error(removeError);
      setError("Não foi possível desconectar.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className="flex flex-col gap-5 rounded-xl border border-noir-gold/25 bg-[#1a1a1e] p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-noir-gold/40 bg-noir-gold/15 text-noir-gold"><RefreshCw size={16} /></span>
        <div>
          <h2 className="flex flex-wrap items-center gap-2 text-base font-bold text-white">
            Sincronização automática
            <span className="flex items-center gap-1 rounded-full border border-noir-gold/35 bg-noir-gold/10 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-noir-champagne"><Sparkles size={10} /> Apoiador</span>
          </h2>
          <p className="mt-1 text-sm leading-6 text-neutral-400">Conecte seus perfis e o Horizon traz sozinho o que você registrar por lá, a cada 6 horas quando o app abre. Nada que você já tem é sobrescrito.</p>
        </div>
      </div>

      {!isLoaded ? null : !isSupporter ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 bg-black/20 p-4">
          <p className="text-sm text-neutral-400">A importação acima é grátis. Manter tudo sincronizado é um benefício de apoiador.</p>
          <Link to="/settings/billing" className="flex h-10 items-center rounded-lg bg-noir-gold px-4 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-black hover:bg-noir-champagne">Ver planos</Link>
        </div>
      ) : connections === null ? (
        <div className="h-24 animate-pulse rounded-lg bg-white/[0.03]" />
      ) : (
        <div className="flex flex-col divide-y divide-white/5 rounded-lg border border-white/10 bg-black/20">
          {SYNC_SOURCES.map((source) => {
            const connection = connections.find((item) => item.source === source.id);
            const isBusy = busy === source.id;

            return (
              <div key={source.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-white">{source.label}{connection && <span className="ml-2 font-normal text-neutral-400">@{connection.account}</span>}</p>
                  <p className={`mt-1 flex items-center gap-1.5 text-xs ${connection?.last_status === "error" ? "text-red-300" : "text-neutral-500"}`}>
                    {connection?.last_status === "ok" && <CheckCircle2 size={12} className="text-emerald-300" />}
                    {connection?.last_status === "error" && <XCircle size={12} />}
                    {connection ? formatSync(connection) : source.hint}
                  </p>
                </div>

                {connection ? (
                  <div className="flex shrink-0 gap-2">
                    <button type="button" disabled={Boolean(busy)} onClick={() => void sync(connection)} className="flex h-9 items-center gap-2 rounded-lg border border-white/10 px-3 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-neutral-300 hover:border-white/25 disabled:opacity-45">
                      {isBusy ? <LoaderCircle size={13} className="animate-spin" /> : <RefreshCw size={13} />} Agora
                    </button>
                    <button type="button" disabled={Boolean(busy)} onClick={() => void disconnect(source.id)} aria-label={`Desconectar ${source.label}`} className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-neutral-500 hover:border-red-400/30 hover:text-red-200 disabled:opacity-45">
                      <Unlink size={13} />
                    </button>
                  </div>
                ) : (
                  <form
                    className="flex shrink-0 gap-2"
                    onSubmit={(event) => {
                      event.preventDefault();
                      void connect(source.id);
                    }}
                  >
                    <input
                      value={drafts[source.id] ?? ""}
                      onChange={(event) => setDrafts((current) => ({ ...current, [source.id]: event.target.value }))}
                      placeholder={source.placeholder}
                      autoCapitalize="none"
                      autoCorrect="off"
                      className="h-9 w-40 rounded-lg border border-white/10 bg-[#101012] px-3 text-sm outline-none focus:border-noir-gold sm:w-48"
                    />
                    <button type="submit" disabled={Boolean(busy) || !(drafts[source.id] ?? "").trim()} className="flex h-9 items-center rounded-lg border border-noir-gold/35 bg-noir-gold/10 px-3 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-noir-champagne hover:bg-noir-gold/20 disabled:opacity-45">
                      {isBusy ? <LoaderCircle size={13} className="animate-spin" /> : "Conectar"}
                    </button>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      )}

      {error && <p role="alert" className="text-sm text-red-200">{error}</p>}
    </section>
  );
}
