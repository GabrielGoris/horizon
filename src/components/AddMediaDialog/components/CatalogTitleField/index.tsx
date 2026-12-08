import { Check, Loader2, Plus } from "lucide-react";
import type { ChangeEvent, FocusEvent } from "react";
import { retryWithTmdbFallback } from "../../../../utils/mediaImages";
import type { CatalogTitleFieldProps, SearchErrorProps, SearchResultButtonProps } from "../../types";
import { t } from "../../../../i18n/index.ts";

export function CatalogTitleField({
  bookSearchError,
  bookSearchResults,
  copy,
  error,
  errorClass,
  getQuickAddState,
  gameSearchError,
  gameSearchResults,
  inputClass,
  isBookSearchLoading,
  isGameSearchLoading,
  isMovieSearchLoading,
  labelClass,
  movieSearchError,
  movieSearchResults,
  onBlur,
  onChange,
  onFocus,
  onQuickAdd,
  onSelectBook,
  onSelectGame,
  onSelectMovie,
  selectedType,
  titleInput,
}: CatalogTitleFieldProps) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    void titleInput.onChange(event);
    onChange(event.target.value);
  };

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    void titleInput.onBlur(event);
    onBlur();
  };

  return (
    <label className={`${labelClass} relative`}>
      {copy.nameLabel}
      <input
        autoFocus
        placeholder={copy.namePlaceholder}
        {...titleInput}
        onBlur={handleBlur}
        onChange={handleChange}
        onFocus={onFocus}
        className={`${inputClass} ${error ? "border-red-500/50 focus:border-red-500 focus:ring-red-500" : ""}`}
      />
      {error && <span className={errorClass}>{error.message}</span>}
      {selectedType === "games" && isGameSearchLoading && <SearchLoading />}
      {(selectedType === "movies" || selectedType === "animes") && isMovieSearchLoading && <SearchLoading />}
      {selectedType === "books" && isBookSearchLoading && <SearchLoading />}
      {selectedType === "games" && gameSearchError && <SearchError message={gameSearchError} />}
      {(selectedType === "movies" || selectedType === "animes") && movieSearchError && <SearchError message={movieSearchError} />}
      {selectedType === "books" && bookSearchError && <SearchError message={bookSearchError} />}
      {selectedType === "games" && gameSearchResults.length > 0 && (
        <div
          data-game-search-results
          className="absolute left-0 right-0 top-[74px] z-20 max-h-[28rem] overflow-y-auto rounded-xl border border-white/10 bg-[#111114] p-2 shadow-2xl shadow-black/50"
        >
          {gameSearchResults.map((game) => (
            <SearchResultButton
              key={`${game.source}-${game.id}`}
              cover={game.cover}
              fallbackCover={game.fallbackCover}
              details={[game.source.toUpperCase(), game.releaseYear, game.category].filter(Boolean).join(" - ") || t("addMedia.semDetalhes")}
              title={game.title}
              onClick={() => onSelectGame(game)}
              onQuickAdd={() => onQuickAdd({ kind: "game", result: game })}
              quickAddState={getQuickAddState({ kind: "game", result: game })}
            />
          ))}
        </div>
      )}
      {(selectedType === "movies" || selectedType === "animes") && movieSearchResults.length > 0 && (
        <div
          data-movie-search-results
          className="absolute left-0 right-0 top-[74px] z-20 max-h-[28rem] overflow-y-auto rounded-xl border border-white/10 bg-[#111114] p-2 shadow-2xl shadow-black/50"
        >
          {movieSearchResults.map((movie) => (
            <SearchResultButton
              key={`${movie.source}-${movie.mediaType}-${movie.id}`}
              cover={movie.cover}
              details={[
                selectedType === "animes"
                  ? `ANIME (${movie.mediaType === "movie" ? t("mediaType.movie").toUpperCase() : t("addMedia.serie")})`
                  : movie.mediaType === "movie" ? t("mediaType.movie").toUpperCase() : t("addMedia.serie"),
                movie.releaseYear,
                movie.category,
              ].filter(Boolean).join(" - ") || t("addMedia.semDetalhes")}
              title={movie.title}
              onClick={() => onSelectMovie(movie)}
              onQuickAdd={() => onQuickAdd({ kind: "movie", result: movie })}
              quickAddState={getQuickAddState({ kind: "movie", result: movie })}
            />
          ))}
        </div>
      )}
      {selectedType === "books" && bookSearchResults.length > 0 && (
        <div
          data-book-search-results
          className="absolute left-0 right-0 top-[74px] z-20 max-h-[28rem] overflow-y-auto rounded-xl border border-white/10 bg-[#111114] p-2 shadow-2xl shadow-black/50"
        >
          {bookSearchResults.map((book) => (
            <SearchResultButton
              key={`${book.source}-${book.id}`}
              cover={book.cover}
              details={[book.author, book.releaseYear, book.pageCount ? `${book.pageCount} PAG` : "", book.category].filter(Boolean).join(" - ") || t("addMedia.semDetalhes")}
              title={book.title}
              onClick={() => onSelectBook(book)}
              onQuickAdd={() => onQuickAdd({ kind: "book", result: book })}
              quickAddState={getQuickAddState({ kind: "book", result: book })}
            />
          ))}
        </div>
      )}
    </label>
  );
}

function SearchLoading() {
  return (
    <span className="absolute right-3 top-[35px] font-mono text-[9px] uppercase tracking-widest text-neutral-500">
      {t("addMedia.buscando")}
    </span>
  );
}

function SearchError({ message }: SearchErrorProps) {
  return (
    <span className="text-[10px] text-red-300 normal-case tracking-normal">
      {message}
    </span>
  );
}

const quickAddLabels = {
  added: t("addMedia.adicionadaASuaFila"),
  adding: t("addMedia.adicionando"),
  exists: t("addMedia.jaEstaNaSuaBiblioteca"),
  idle: t("addMedia.adicionarDiretoNaFila"),
};

function SearchResultButton({ cover, fallbackCover, details, onClick, onQuickAdd, quickAddState, title }: SearchResultButtonProps) {
  const isDone = quickAddState === "added" || quickAddState === "exists";

  return (
    <div className="flex items-center gap-1 rounded-lg transition-colors hover:bg-white/[0.055]">
      <button
        type="button"
        onMouseDown={(event) => event.preventDefault()}
        onClick={onClick}
        className="flex min-w-0 flex-1 items-center gap-3 p-2 text-left"
      >
        <div className="h-14 w-10 shrink-0 overflow-hidden rounded bg-white/5">
          {cover && (
            <img
              src={cover}
              alt={title}
              onError={(event) => {
                if (retryWithTmdbFallback(event)) return;

                if (fallbackCover && event.currentTarget.src !== fallbackCover) {
                  event.currentTarget.src = fallbackCover;
                  return;
                }

                event.currentTarget.remove();
              }}
              className="h-full w-full object-cover"
            />
          )}
        </div>
        <div className="min-w-0">
          <strong className="block truncate text-sm text-white">
            {title}
          </strong>
          <span className="mt-1 block truncate font-mono text-[10px] uppercase tracking-wider text-neutral-500">
            {details}
          </span>
        </div>
      </button>
      <button
        type="button"
        aria-label={`${quickAddLabels[quickAddState]}: ${title}`}
        title={quickAddLabels[quickAddState]}
        disabled={quickAddState !== "idle"}
        onMouseDown={(event) => event.preventDefault()}
        onClick={onQuickAdd}
        className={`mr-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition ${
          isDone
            ? "border-noir-gold/40 bg-noir-gold/15 text-noir-gold"
            : "border-white/10 text-neutral-400 hover:border-noir-gold/60 hover:text-noir-gold disabled:opacity-60"
        }`}
      >
        {quickAddState === "adding" ? <Loader2 size={15} className="animate-spin" /> : isDone ? <Check size={15} /> : <Plus size={15} />}
      </button>
    </div>
  );
}
