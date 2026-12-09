import { getIntlLocale, t } from "../../../../i18n/index.ts";
import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { CheckCircle2, Copy, ExternalLink, Gamepad2, LoaderCircle, RefreshCw, Unlink } from "lucide-react";
import {
  createCartuchoConnectionToken,
  disconnectCartucho,
  getCartuchoConnection,
  type CartuchoConnection,
} from "../../../../services/cartuchoIntegrationService";

function formatSyncDate(value: string | null) {
  if (!value) return t("settings.aguardandoPrimeiraSincronizacaoDoCartucho");
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return t("settings.aindaNaoSincronizado");
  return parsed.toLocaleString(getIntlLocale(), {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function CartuchoIntegrationSettings({ session }: { session: Session }) {
  const [connection, setConnection] = useState<CartuchoConnection | null>(null);
  const [loading, setLoading] = useState(true);
  const [action, setAction] = useState<"connect" | "disconnect" | "refresh" | null>(null);
  const [pendingLink, setPendingLink] = useState<{ token: string; deepLink: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await getCartuchoConnection(session);
      setConnection(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : t("settings.naoFoiPossivelCarregarO"));
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    let isActive = true;

    getCartuchoConnection(session)
      .then((data) => {
        if (isActive) setConnection(data);
      })
      .catch((e) => {
        if (isActive) setError(e instanceof Error ? e.message : t("settings.naoFoiPossivelCarregarO"));
      })
      .finally(() => {
        if (isActive) setLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [session]);

  const handleConnect = async () => {
    setAction("connect");
    setError(null);
    console.log("[Cartucho] Iniciando conexão…");
    try {
      const link = await createCartuchoConnectionToken(session);
      const urlParam = window.location.origin.startsWith("http")
        ? `&url=${encodeURIComponent(window.location.origin)}`
        : "";
      const fullLink = { ...link, deepLink: `${link.deepLink}${urlParam}` };
      console.log("[Cartucho] Token gerado, deepLink:", fullLink.deepLink);
      setPendingLink(fullLink);
      await load();
      window.location.href = fullLink.deepLink;
    } catch (e) {
      console.error("[Cartucho] Erro ao conectar:", e);
      setError(e instanceof Error ? e.message : t("settings.naoFoiPossivelGerarO"));
    } finally {
      setAction(null);
    }
  };

  const handleDisconnect = async () => {
    setAction("disconnect");
    setError(null);
    try {
      await disconnectCartucho(session);
      setConnection(null);
      setPendingLink(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : t("settings.naoFoiPossivelDesconectarO"));
    } finally {
      setAction(null);
    }
  };

  const handleCopy = async () => {
    if (!pendingLink) return;
    await navigator.clipboard.writeText(pendingLink.token).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#141418]">
        <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-fuchsia-400/25 bg-fuchsia-500/10 text-fuchsia-300">
              <Gamepad2 size={24} />
            </span>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white">Cartucho</h2>
                {connection && <CheckCircle2 size={15} className="text-emerald-400" />}
              </div>
              {loading ? (
                <p className="mt-1 text-xs text-neutral-500">{t("settings.verificandoConexao")}</p>
              ) : connection ? (
                <>
                  <p className="mt-1 truncate text-sm font-semibold text-neutral-300">
                    {connection.device_name || t("settings.pcConectado")}
                    {connection.game_count > 0 ? ` · ${connection.game_count} jogos` : ""}
                  </p>
                  <p className="mt-1 text-xs text-neutral-500">{t("settings.lastSync", { date: formatSyncDate(connection.last_synced_at) })}</p>
                </>
              ) : (
                <p className="mt-1 max-w-xl text-sm leading-6 text-neutral-400">
                  {t("settings.vinculeOCartuchoDoPc")}
                </p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2">
            {connection && (
              <button
                type="button"
                onClick={() => {
                  setAction("refresh");
                  void load().finally(() => setAction(null));
                }}
                disabled={Boolean(action)}
                className="flex h-10 items-center justify-center gap-2 rounded-lg border border-white/10 px-3 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-neutral-300 hover:bg-white/[0.04] hover:text-white disabled:opacity-50"
              >
                {action === "refresh" ? <LoaderCircle className="animate-spin" size={14} /> : <RefreshCw size={14} />}
                {t("settings.atualizar")}
              </button>
            )}
            <button
              type="button"
              onClick={() => void handleConnect()}
              disabled={Boolean(action)}
              className="flex h-10 items-center justify-center gap-2 rounded-lg bg-fuchsia-400 px-5 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[#140a1e] hover:bg-white disabled:opacity-50"
            >
              {action === "connect" ? <LoaderCircle className="animate-spin" size={15} /> : <ExternalLink size={15} />}
              {connection ? t("settings.gerarNovoLink") : t("settings.conectarCartucho")}
            </button>
          </div>
        </div>

        {pendingLink && (
          <div className="flex flex-col gap-3 border-t border-white/5 bg-fuchsia-500/5 px-6 py-4">
            <p className="text-xs leading-5 text-neutral-300">
              Se o Cartucho não abriu sozinho, clique em <b>{t("settings.abrirCartucho")}</b> {t("settings.ouCopieOCodigoE")} <i>{t("settings.perfilConectarAoHorizon")}</i>.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={pendingLink.deepLink}
                onClick={() => console.log("[Cartucho] Clique em Abrir Cartucho:", pendingLink.deepLink)}
                className="flex h-9 items-center gap-2 rounded-lg bg-white px-4 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-black hover:bg-fuchsia-200"
              >
                <ExternalLink size={14} /> {t("settings.abrirCartucho")}
              </a>
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="flex h-9 items-center gap-2 rounded-lg border border-white/15 px-3 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-neutral-200 hover:bg-white/[0.06]"
              >
                <Copy size={14} /> {copied ? t("settings.copied") : t("settings.copiarCodigo")}
              </button>
            </div>
          </div>
        )}

        {connection && (
          <div className="flex flex-col gap-4 border-t border-white/5 bg-black/10 px-6 py-5 md:flex-row md:items-center md:justify-between">
            <p className="max-w-2xl text-xs leading-5 text-neutral-500">
              {t("settings.oCartuchoEnviaAtualizacoesDa")}
            </p>
            <button
              type="button"
              onClick={() => void handleDisconnect()}
              disabled={Boolean(action)}
              className="flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg border border-red-400/20 px-3 font-mono text-[9px] font-bold uppercase tracking-[0.1em] text-red-200 hover:bg-red-500/10 disabled:opacity-50"
            >
              {action === "disconnect" ? <LoaderCircle className="animate-spin" size={14} /> : <Unlink size={14} />}
              {t("settings.desconectar")}
            </button>
          </div>
        )}
      </section>

      {error && (
        <p role="alert" className="rounded-xl border border-red-400/20 bg-red-500/10 px-5 py-4 text-sm text-red-200">
          {error}
        </p>
      )}
    </div>
  );
}
