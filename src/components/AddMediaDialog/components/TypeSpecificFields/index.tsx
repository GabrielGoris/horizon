import { getMediaStatusLabel, getMediaStatusOptions } from "../../../../consts/mediaStatus";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { formatDateInput } from "../../../../utils/date";
import { CompletionRatingField } from "../CompletionRatingField";
import { GamePlatformField } from "../GamePlatformField";
import type { TypeSpecificFieldsProps } from "../../types";
import { t } from "../../../../i18n/index.ts";

function getCompletionLabel(selectedType: TypeSpecificFieldsProps["selectedType"], statusValue: string) {
  if (selectedType === "games") return statusValue === "complete" ? t("addMedia.dataEmQueZerou") : t("addMedia.dataEmQueJogou");
  if (selectedType === "movies" || selectedType === "animes") return t("addMedia.dataAssistida");

  return t("addMedia.dataEmQueLeu");
}

export function TypeSpecificFields({
  copy,
  errors,
  inputClass,
  isCampaignHoursLoading,
  labelClass,
  errorClass,
  register,
  selectedType,
  mediaFormat,
  metaValue,
  onMediaFormatChange,
  ratingValue,
  statusValue,
  setValue,
}: TypeSpecificFieldsProps) {
  const [isStatusSelectOpen, setIsStatusSelectOpen] = useState(false);
  const isFinished = statusValue === "complete";
  const canRate = isFinished || statusValue === "dropped" || statusValue === "incomplete";
  const shouldShowCompletionDate = isFinished || statusValue === "dropped" || (selectedType === "games" && statusValue === "incomplete");
  const ratingSectionClass = shouldShowCompletionDate
    ? selectedType === "games"
      ? isFinished
        ? "grid gap-4 md:grid-cols-3"
        : "grid gap-4 md:grid-cols-2"
      : "grid gap-4 md:grid-cols-2"
    : "";
  const statusOptions = getMediaStatusOptions(selectedType, mediaFormat);
  const getStatusLabel = (status: typeof statusOptions[number]) => (
    status === "unplanned" ? getMediaStatusLabel(status, selectedType) : copy.statusOptions[status]
  );

  return (
    <>
      <div className="flex flex-col gap-6">
        {(selectedType === "movies" || selectedType === "animes") && (
          <>
            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                {t("addMedia.tipo")}
              </span>
              <div className="grid grid-cols-2 gap-2 rounded-lg border border-white/10 bg-[#131315] p-1">
                {[
                  { label: t("mediaType.movie"), value: "movie" },
                  { label: t("addMedia.serie3"), value: "series" },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => onMediaFormatChange(option.value as "movie" | "series")}
                    className={`rounded-md px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-widest transition-colors ${
                      mediaFormat === option.value
                        ? "bg-noir-gold text-black"
                        : "text-neutral-500 hover:bg-white/[0.04] hover:text-white"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {mediaFormat === "series" && (
              <div className="grid grid-cols-2 gap-3">
                <label className={labelClass}>
                  {t("addMedia.temporadas")}
                  <input
                    placeholder={t("addMedia.ex5")}
                    inputMode="numeric"
                    {...register("season_count")}
                    className={inputClass}
                  />
                </label>

                <label className={labelClass}>
                  {t("addMedia.episodios")}
                  <input
                    placeholder={t("addMedia.ex62")}
                    inputMode="numeric"
                    {...register("episode_count")}
                    className={inputClass}
                  />
                </label>
              </div>
            )}
          </>
        )}

        {selectedType === "books" && (
          <>
            <div className="grid grid-cols-2 gap-6">
              <label className={labelClass}>
                {t("addMedia.tipo")}
                <span className="relative">
                  <select {...register("book_format")} className={`${inputClass} w-full appearance-none pr-10 normal-case tracking-normal`}>
                    <option value="">{t("dossier.automatico")}</option>
                    <option value="book">{t("mediaType.book")}</option>
                    <option value="manga">{t("mediaType.manga")}</option>
                    <option value="comic">{t("mediaType.comic")}</option>
                  </select>
                  <ChevronDown aria-hidden="true" size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500" />
                </span>
              </label>
              <label className={labelClass}>
                {t("dossier.volume")}
                <input
                  placeholder={t("addMedia.ex5")}
                  inputMode="numeric"
                  {...register("volume_number")}
                  className={inputClass}
                />
                {errors.volume_number && <span className={errorClass}>{errors.volume_number.message}</span>}
              </label>
            </div>
            <label className={labelClass}>
              {t("addMedia.paginasDaEdicao")}
              <input
                placeholder={t("addMedia.ex416")}
                inputMode="numeric"
                {...register("page_count")}
                className={inputClass}
              />
            </label>
          </>
        )}

        {selectedType === "games" && (
          <label className={labelClass}>
            <span className="flex items-center justify-between gap-3">
              {t("addMedia.tempoDaCampanha")}
              {isCampaignHoursLoading && (
                <span className="animate-pulse font-mono text-[10px] font-normal normal-case tracking-normal text-noir-gold">
                  {t("addMedia.buscandoCampanha")}
                </span>
              )}
            </span>
            <input
              aria-busy={isCampaignHoursLoading}
              placeholder={isCampaignHoursLoading ? t("addMedia.buscandoTempoDaCampanha") : t("addMedia.ex48h30Min")}
              {...register("campaign_hours")}
              className={inputClass}
            />
          </label>
        )}

      </div>

      {(selectedType === "movies" || selectedType === "animes") && mediaFormat === "movie" ? (
        <div className="grid gap-4 md:grid-cols-2">
          <label className={labelClass}>
            {t("addMedia.duracao")}
            <input
              placeholder={t("addMedia.ex2h28Min")}
              {...register("runtime_minutes")}
              className={inputClass}
            />
          </label>
          <label className={labelClass}>
            {copy.metaLabel}
            <input
              placeholder={copy.metaPlaceholder}
              {...register("meta")}
              className={inputClass}
            />
          </label>
        </div>
      ) : selectedType === "games" ? (
        <GamePlatformField metaValue={metaValue} setValue={setValue} />
      ) : (
        <label className={labelClass}>
          {copy.metaLabel}
          <input
            placeholder={copy.metaPlaceholder}
            {...register("meta")}
            className={inputClass}
          />
        </label>
      )}

      <div className={labelClass}>
        <span>{t("addMedia.estadoNaBiblioteca")}</span>
        <div className="relative">
          <button type="button" aria-haspopup="listbox" aria-expanded={isStatusSelectOpen} onClick={() => setIsStatusSelectOpen((current) => !current)} className={`${inputClass} flex items-center justify-between text-left`}>
            <span>{statusValue ? getStatusLabel(statusValue) : t("addMedia.selecioneUmEstado")}</span>
            <ChevronDown size={16} className={`text-neutral-500 transition-transform ${isStatusSelectOpen ? "rotate-180" : ""}`} />
          </button>
          {isStatusSelectOpen && (
            <div role="listbox" className="absolute left-0 right-0 top-[calc(100%+0.4rem)] z-50 overflow-hidden rounded-xl border border-white/10 bg-[#17171a] p-1 shadow-2xl shadow-black/60">
              {statusOptions.map((status) => (
                <button key={status} type="button" role="option" aria-selected={statusValue === status} onClick={() => {
                  setValue("status", status, { shouldDirty: true, shouldValidate: true });
                  setIsStatusSelectOpen(false);
                }} className={`flex w-full rounded-lg px-3 py-2.5 text-left font-mono text-[10px] uppercase tracking-wide transition ${statusValue === status ? "bg-noir-gold/15 text-noir-champagne" : "text-neutral-400 hover:bg-white/[0.05] hover:text-white"}`}>
                  {getStatusLabel(status)}
                </button>
              ))}
            </div>
          )}
        </div>
        {errors.status && <span className={errorClass}>{errors.status.message}</span>}
      </div>

      {canRate && (
        <div className={ratingSectionClass}>
          {shouldShowCompletionDate && (
            <label className={labelClass}>
              {getCompletionLabel(selectedType, statusValue)}
              <input
                placeholder={t("addMedia.ex2026Ou0607")}
                inputMode="numeric"
                {...register(selectedType === "movies" || selectedType === "animes" ? "watched_at" : "completed_year", {
                  onChange: (event) => {
                    event.target.value = formatDateInput(event.target.value);
                  },
                })}
                className={inputClass}
              />
            </label>
          )}

          {isFinished && selectedType === "games" && (
            <label className={labelClass}>
              {t("addMedia.tempoJogado")}
              <input
                placeholder={t("addMedia.ex42")}
                inputMode="decimal"
                {...register("hours_played")}
                className={inputClass}
              />
            </label>
          )}

          <CompletionRatingField ratingValue={ratingValue} setValue={setValue} />
        </div>
      )}
    </>
  );
}
