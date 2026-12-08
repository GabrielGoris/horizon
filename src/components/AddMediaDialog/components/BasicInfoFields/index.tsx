import { ScanBarcode } from "lucide-react";
import { useState } from "react";
import { isIsbnScannerAvailable, scanIsbn } from "../../../../services/isbnScannerService";
import type { MovieCatalogResult } from "../../../../services/types";
import { useToast } from "../../../ToastProvider/hooks/useToast";
import { fieldCopy } from "../../consts";
import { CatalogTitleField } from "../CatalogTitleField";
import type { BasicInfoFieldsProps } from "../types";
import { t } from "../../../../i18n/index.ts";

export function BasicInfoFields({
  catalogSearch,
  copy,
  errorClass,
  errors,
  getQuickAddState,
  getValues,
  inputClass,
  labelClass,
  onMediaFormatChange,
  onQuickAdd,
  register,
  selectedType,
  setValue,
}: BasicInfoFieldsProps) {
  const titleInput = register("title");
  const { notify } = useToast();
  const [isScanningIsbn, setIsScanningIsbn] = useState(false);
  const canScanIsbn = isIsbnScannerAvailable();

  const scanBookIsbn = async () => {
    setIsScanningIsbn(true);

    try {
      const isbn = await scanIsbn();
      if (!isbn) return;

      setValue("isbn", isbn, { shouldDirty: true, shouldValidate: true });
      catalogSearch.searchBookIsbn(isbn);
    } catch (error) {
      notify({ tone: "error", title: t("addMedia.leituraNaoConcluida"), message: error instanceof Error ? error.message : t("addMedia.tenteDeNovo") });
    } finally {
      setIsScanningIsbn(false);
    }
  };

  const selectMovie = (movie: MovieCatalogResult) => {
    const nextMediaFormat = movie.mediaType === "tv" ? "series" : "movie";

    onMediaFormatChange(nextMediaFormat);
    setValue("media_format", nextMediaFormat, { shouldDirty: true, shouldValidate: true });
    void catalogSearch.handleSelectMovie(movie);
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <CatalogTitleField
          bookSearchError={catalogSearch.bookSearchError}
          bookSearchResults={catalogSearch.bookSearchResults}
          copy={copy}
          error={errors.title}
          errorClass={errorClass}
          gameSearchError={catalogSearch.gameSearchError}
          gameSearchResults={catalogSearch.gameSearchResults}
          inputClass={inputClass}
          isBookSearchLoading={catalogSearch.isBookSearchLoading}
          isGameSearchLoading={catalogSearch.isGameSearchLoading}
          isMovieSearchLoading={catalogSearch.isMovieSearchLoading}
          labelClass={labelClass}
          movieSearchError={catalogSearch.movieSearchError}
          movieSearchResults={catalogSearch.movieSearchResults}
          onBlur={catalogSearch.clearResultsLater}
          onChange={catalogSearch.searchTitle}
          onFocus={() => catalogSearch.searchCurrentTitle(String(getValues("title") ?? ""))}
          onQuickAdd={onQuickAdd}
          getQuickAddState={getQuickAddState}
          onSelectBook={(book) => void catalogSearch.handleSelectBook(book)}
          onSelectGame={(game) => void catalogSearch.handleSelectGame(game)}
          onSelectMovie={selectMovie}
          selectedType={selectedType}
          titleInput={titleInput}
        />

        <label className={labelClass}>
          {copy.creatorLabel}
          <input
            placeholder={copy.creatorPlaceholder}
            {...register("creator")}
            className={inputClass}
          />
        </label>
      </div>

      {(selectedType === "movies" || selectedType === "animes") && (
        <label className={labelClass}>
          {selectedType === "animes" ? fieldCopy.animes.directorLabel : fieldCopy.movies.directorLabel}
          <input
            placeholder={selectedType === "animes" ? fieldCopy.animes.directorPlaceholder : fieldCopy.movies.directorPlaceholder}
            {...register("director")}
            className={inputClass}
          />
        </label>
      )}

      {selectedType === "books" && (
        <label className={labelClass}>
          {t("addMedia.isbnDaEdicao")}
          <span className="relative block">
            <input
              placeholder={t("addMedia.ex9788535909555")}
              {...register("isbn", {
                onChange: (event) => catalogSearch.searchBookIsbn(event.target.value),
              })}
              className={`${inputClass} ${canScanIsbn ? "pr-14" : ""}`}
            />
            {canScanIsbn && (
              <button
                type="button"
                onClick={() => void scanBookIsbn()}
                disabled={isScanningIsbn}
                aria-label={t("addMedia.lerOCodigoDeBarras")}
                title={t("addMedia.lerOCodigoDeBarras")}
                className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md border border-white/10 text-neutral-400 transition hover:border-noir-gold/60 hover:text-noir-gold disabled:opacity-50"
              >
                <ScanBarcode size={17} />
              </button>
            )}
          </span>
          {catalogSearch.bookIsbnSearchError && (
            <span className={errorClass}>{catalogSearch.bookIsbnSearchError}</span>
          )}
          {catalogSearch.isBookIsbnSearchLoading && (
            <span className="text-[10px] text-noir-gold normal-case tracking-normal">
              {t("addMedia.buscandoEdicaoPeloIsbn")}
            </span>
          )}
        </label>
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <label className={labelClass}>
          {t("addMedia.generoCategoria")}
          <input
            placeholder={copy.categoryPlaceholder}
            {...register("category")}
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          {t("addMedia.ano")}
          <input
            placeholder={t("addMedia.ex2024")}
            {...register("release_year")}
            className={inputClass}
          />
        </label>
      </div>
    </>
  );
}
