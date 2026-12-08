import { ExternalLink, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { t } from "../../../../../../i18n/index.ts";
import type { SourceDefinition } from "../../types";

type SourceCardProps = {
  disabled: boolean;
  onFiles: (files: File[]) => void;
  onUserName: (userName: string) => void;
  source: SourceDefinition;
};

export function SourceCard({ disabled, onFiles, onUserName, source }: SourceCardProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [userName, setUserName] = useState("");

  return (
    <article className="flex flex-col gap-4 rounded-xl border border-white/10 bg-[#1a1a1e] p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-white">{source.label}</h2>
          <p className="mt-1 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-noir-gold">{source.types}</p>
        </div>
        <a href={source.link} target="_blank" rel="noreferrer" aria-label={t("importer.open", { name: source.label })} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-neutral-500 transition hover:bg-white/[0.04] hover:text-noir-champagne">
          <ExternalLink size={14} />
        </a>
      </div>

      <p className="text-sm leading-6 text-neutral-400">{source.description}</p>
      <p className="text-xs leading-5 text-neutral-500">{source.howTo}</p>

      {source.kind === "file" ? (
        <>
          <input
            ref={inputRef}
            type="file"
            accept={source.accept}
            multiple={source.multiple}
            className="hidden"
            onChange={(event) => {
              const files = Array.from(event.target.files ?? []);
              event.target.value = "";
              if (files.length) onFiles(files);
            }}
          />
          <button
            type="button"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
            className="mt-auto flex h-10 items-center justify-center gap-2 rounded-lg border border-noir-gold/35 bg-noir-gold/10 px-4 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-noir-champagne transition hover:bg-noir-gold/20 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Upload size={14} /> {source.multiple ? t("importer.chooseFiles") : t("importer.chooseFile")}
          </button>
        </>
      ) : (
        <form
          className="mt-auto flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (userName.trim()) onUserName(userName);
          }}
        >
          <input
            value={userName}
            onChange={(event) => setUserName(event.target.value)}
            placeholder={t("importer.yourUser")}
            autoCapitalize="none"
            autoCorrect="off"
            className="h-10 min-w-0 flex-1 rounded-lg border border-white/10 bg-[#101012] px-3 text-sm outline-none focus:border-noir-gold"
          />
          <button
            type="submit"
            disabled={disabled || !userName.trim()}
            className="flex h-10 shrink-0 items-center justify-center rounded-lg border border-noir-gold/35 bg-noir-gold/10 px-4 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-noir-champagne transition hover:bg-noir-gold/20 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {t("common.search")}
          </button>
        </form>
      )}
    </article>
  );
}
