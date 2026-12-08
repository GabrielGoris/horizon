import { getIntlLocale, t } from "../../../../i18n/index.ts";
import { BarChart3, CalendarHeart, Palette, Sparkles } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useToast } from "../../../../components/ToastProvider/hooks/useToast";
import { markSupporterPurchased, refreshSupporter, useSupporter } from "../../../../hooks/useSupporter";
import { getSupporterStoreAvailability, restoreSupporterPurchases } from "../../../../services/supporterService";
import type { SupporterPackage } from "../../../../services/supporterService/types";
import { ThemePicker } from "./components/ThemePicker";
import { useSupporterPackages } from "./hooks/useSupporterPackages";
import type { PlanSettingsProps } from "./types";

const BENEFITS = [
  { description: t("stats.umSeloDouradoNoSeu"), icon: <Sparkles size={16} />, title: t("stats.seloDeApoiador") },
  { description: t("stats.totaisHorasPaginasNotasMedias"), icon: <BarChart3 size={16} />, title: t("stats.estatisticas") },
  { description: t("stats.oResumoDoSeuAno"), icon: <CalendarHeart size={16} />, title: t("stats.retrospectivaDoAno") },
  { description: t("stats.carmesimEsmeraldaSafiraEAmetista"), icon: <Palette size={16} />, title: t("stats.temasDoApp") },
];

const PACKAGE_LABELS = { annual: t("stats.apoiadorAnual"), lifetime: t("stats.apoiadorVitalicio"), other: t("stats.apoiador") };
const PACKAGE_HINTS = { annual: t("stats.renovaACadaAnoCancele"), lifetime: t("stats.pagamentoUnicoParaSempre"), other: "" };
const CARD_CLASS = "overflow-hidden rounded-xl border border-white/10 bg-[#1a1a1e]";

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(getIntlLocale(), { day: "2-digit", month: "long", year: "numeric" });
}

export function PlanSettings({ userId }: PlanSettingsProps) {
  const { notify } = useToast();
  const { entitlement, isSupporter } = useSupporter();
  const isLifetime = isSupporter && entitlement?.plan !== "annual" && !entitlement?.expires_at;
  const packages = useSupporterPackages(userId, !isLifetime);
  const [busyPackage, setBusyPackage] = useState<string | null>(null);
  const canRestore = getSupporterStoreAvailability() === "android";

  const purchase = async (supporterPackage: SupporterPackage) => {
    setBusyPackage(supporterPackage.id);
    try {
      const isActive = await supporterPackage.purchase();
      if (!isActive) return;

      markSupporterPurchased();
      notify({ tone: "success", title: t("stats.obrigadoPorApoiarOHorizon"), message: t("stats.seusBeneficiosJaEstaoLiberados") });
    } catch (error) {
      notify({ tone: "error", title: t("stats.compraNaoConcluida"), message: error instanceof Error ? error.message : t("stats.tenteNovamente") });
    } finally {
      setBusyPackage(null);
    }
  };

  const restore = async () => {
    setBusyPackage("restore");
    try {
      const isActive = await restoreSupporterPurchases(userId);
      if (isActive) markSupporterPurchased();
      else await refreshSupporter();
      notify({ tone: isActive ? "success" : "info", title: isActive ? t("stats.compraRestaurada") : t("stats.nenhumaCompraEncontrada"), message: isActive ? t("stats.seusBeneficiosVoltaram") : t("stats.naoAchamosComprasDoHorizon") });
    } catch (error) {
      notify({ tone: "error", title: t("stats.naoFoiPossivelRestaurar"), message: error instanceof Error ? error.message : t("stats.tenteNovamente") });
    } finally {
      setBusyPackage(null);
    }
  };

  return (
    <>
      <section className={CARD_CLASS}>
        <div className="border-b border-white/5 px-6 py-6">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-noir-gold">{t("stats.planoAtual")}</p>
          <h2 className="mt-3 flex items-center gap-3 font-serif text-3xl font-extrabold text-noir-champagne">
            {isSupporter ? <>{t("stats.apoiador")} <Sparkles size={22} className="text-noir-gold" /></> : t("stats.horizonGratis")}
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-neutral-400">
            {!isSupporter
              ? t("stats.tudoDoHorizonContinuaGratis")
              : entitlement?.expires_at
                ? t("stats.annualUntil", { date: formatDate(entitlement.expires_at) })
                : t("stats.apoiadorVitalicioObrigadoPorAcreditar")}
          </p>
        </div>
        <ul className="grid gap-px bg-white/5 sm:grid-cols-2">
          {BENEFITS.map((benefit) => (
            <li key={benefit.title} className="flex gap-3 bg-[#1a1a1e] px-6 py-5">
              <span className="mt-0.5 text-noir-gold">{benefit.icon}</span>
              <span>
                <strong className="block text-sm text-white">{benefit.title}</strong>
                <span className="mt-1 block text-sm leading-5 text-neutral-500">{benefit.description}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {isSupporter && (
        <section className={`${CARD_CLASS} flex flex-col gap-5 px-6 py-6`}>
          <div>
            <h2 className="text-sm font-bold text-white">{t("stats.seusExtras")}</h2>
            <p className="mt-1 text-sm text-neutral-500">{t("stats.escolhaOTemaDoApp")}</p>
          </div>
          <ThemePicker />
          <div className="flex flex-wrap gap-2">
            <Link to="/stats" className="flex h-10 items-center gap-2 rounded-lg border border-white/10 px-4 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-neutral-300 hover:border-white/25 hover:text-white"><BarChart3 size={14} /> {t("stats.estatisticas")}</Link>
            <Link to="/retrospective" className="flex h-10 items-center gap-2 rounded-lg border border-white/10 px-4 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-neutral-300 hover:border-white/25 hover:text-white"><CalendarHeart size={14} /> {t("stats.retrospectiva")}</Link>
          </div>
        </section>
      )}

      {!isLifetime && (
        <section className={`${CARD_CLASS} flex flex-col gap-4 px-6 py-6`}>
          <h2 className="text-sm font-bold text-white">{isSupporter ? t("stats.trocarParaOVitalicio") : t("stats.escolhaComoApoiar")}</h2>
          {packages.status === "unavailable" ? (
            <p className="text-sm text-neutral-500">{t("stats.osPagamentosAindaNaoEstao")}</p>
          ) : packages.status === "loading" ? (
            <div className="grid gap-3 sm:grid-cols-2">{Array.from({ length: 2 }, (_, index) => <div key={index} className="h-28 animate-pulse rounded-xl bg-white/[0.04]" />)}</div>
          ) : packages.status === "error" || packages.packages.length === 0 ? (
            <p className="text-sm text-neutral-500">{t("stats.naoFoiPossivelCarregarOs")}</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {packages.packages
                .filter((supporterPackage) => !isSupporter || supporterPackage.kind === "lifetime")
                .map((supporterPackage) => (
                  <button
                    key={supporterPackage.id}
                    type="button"
                    disabled={Boolean(busyPackage)}
                    onClick={() => void purchase(supporterPackage)}
                    className={`flex flex-col items-start gap-2 rounded-xl border p-5 text-left transition disabled:opacity-60 ${supporterPackage.kind === "lifetime" ? "border-noir-gold/40 bg-noir-gold/10 hover:bg-noir-gold/15" : "border-white/10 bg-white/[0.02] hover:border-white/25"}`}
                  >
                    <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-noir-gold">{PACKAGE_LABELS[supporterPackage.kind]}</span>
                    <span className="font-serif text-2xl font-extrabold text-white">{supporterPackage.price}</span>
                    <span className="text-xs text-neutral-500">{busyPackage === supporterPackage.id ? t("stats.abrindoOPagamento") : PACKAGE_HINTS[supporterPackage.kind]}</span>
                  </button>
                ))}
            </div>
          )}
          {canRestore && (
            <button type="button" disabled={Boolean(busyPackage)} onClick={() => void restore()} className="w-fit text-xs font-semibold text-neutral-400 underline-offset-4 hover:text-white hover:underline disabled:opacity-50">
              {t("stats.restaurarCompras")}
            </button>
          )}
        </section>
      )}
    </>
  );
}
