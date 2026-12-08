import { Check, ChevronDown, ExternalLink, Images, Pencil, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useConfirmUnsavedChanges, useUnsavedChanges } from "../../hooks/useUnsavedChanges";
import type { CustomEntry, CustomEntryPhoto, CustomEntryStatus, CustomFieldValue, CustomLibraryCategory } from "../../types/customLibrary";
import { formatCustomFieldValue } from "../../utils/customLibrary";
import { toSupabaseDate } from "../../utils/date";
import { getCompletionDateField, getCompletionDateValue } from "../../utils/customLibrary/completionDate";
import { CustomCategoryIcon } from "../CustomCategoryIcon";
import { CompletionArtifact } from "./CompletionArtifact";
import { toCompletionDateInput } from "./CompletionArtifact/utils";
import { Gallery } from "./Gallery";
import { t } from "../../i18n/index.ts";

interface CustomEntryDossierProps {
  category: CustomLibraryCategory;
  entry: CustomEntry;
  onClose: () => void;
  onDelete: (entry: CustomEntry) => void | Promise<void>;
  onDeletePhoto: (entry: CustomEntry, photo: CustomEntryPhoto) => Promise<void>;
  onEdit: (entry: CustomEntry) => void;
  onAddPhotos: (entry: CustomEntry, photos: File[]) => Promise<void>;
  onSaveCompletion: (entry: CustomEntry, values: Record<string, CustomFieldValue>, completedAt: string) => Promise<void>;
  onStatusChange: (entry: CustomEntry, status: CustomEntryStatus) => void | Promise<void>;
}

export function CustomEntryDossier({
  category,
  entry,
  onClose: discard,
  onDelete,
  onDeletePhoto,
  onEdit,
  onAddPhotos,
  onSaveCompletion,
  onStatusChange,
}: CustomEntryDossierProps) {
  const completionDateField = getCompletionDateField(category);
  const initialCompletionDate = getCompletionDateValue(category, entry.values, toCompletionDateInput(entry.completed_at));
  const requestDiscard = useConfirmUnsavedChanges();
  const [draftValues, setDraftValues] = useState<Record<string, CustomFieldValue>>(() => ({ ...entry.values }));
  const [completedAt, setCompletedAt] = useState(initialCompletionDate);
  const [isSavingCompletion, setIsSavingCompletion] = useState(false);
  const [isSavingPhotos, setIsSavingPhotos] = useState(false);
  const [expandedImageUrl, setExpandedImageUrl] = useState("");
  const [actionError, setActionError] = useState("");
  const completionSaveTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [savedCompletion, setSavedCompletion] = useState(() => JSON.stringify({ values: entry.values, date: initialCompletionDate }));
  const dirty = savedCompletion !== JSON.stringify({ values: draftValues, date: completedAt });
  const onClose = useUnsavedChanges(dirty, isSavingCompletion || isSavingPhotos, () => { clearTimeout(completionSaveTimerRef.current); discard(); });
  useEffect(() => () => clearTimeout(completionSaveTimerRef.current), []);
  const coverUrl = entry.cover_url || entry.photos[0]?.signed_url;
  const planningFacts = category.fields
    .filter((field) => field.phase === "planning")
    .map((field) => ({ field, value: formatCustomFieldValue(field, entry.values[field.id]) }))
    .filter((fact) => fact.value);
  const completionFields = category.fields.filter((field) => field.phase === "completion" && field.id !== completionDateField?.id);
  const isCompleted = entry.status === "completed";
  const chipClass = "relative inline-flex h-7 min-w-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] px-3 font-mono text-[10px] leading-none text-neutral-400";

  const saveCompletion = async (
    values: Record<string, CustomFieldValue> = draftValues,
    date: string = completedAt,
  ) => {
    const missingRequiredField = completionFields.find((field) => {
      if (!field.required) return false;
      const value = values[field.id];
      return value === null || value === "" || (Array.isArray(value) && value.length === 0);
    });

    if (missingRequiredField) {
      setActionError(t("custom.requiredField", { field: missingRequiredField.label }));
      return;
    }

    setIsSavingCompletion(true);
    setActionError("");

    try {
      await onSaveCompletion(entry, values, date);
      setSavedCompletion(JSON.stringify({ values, date }));
    } catch (saveError) {
      setActionError(saveError instanceof Error ? saveError.message : t("custom.naoFoiPossivelSalvarA2"));
    } finally {
      setIsSavingCompletion(false);
    }
  };

  const scheduleCompletionSave = (values: Record<string, CustomFieldValue>, date: string) => {
    if (!toSupabaseDate(date)) return;

    if (completionSaveTimerRef.current) clearTimeout(completionSaveTimerRef.current);
    completionSaveTimerRef.current = setTimeout(() => void saveCompletion(values, date), 450);
  };

  const changeCompletionDate = (value: string) => {
    setCompletedAt(value);
    if (completionDateField) setDraftValues((current) => ({ ...current, [completionDateField.id]: value }));
  };

  const commitCompletionDate = (value: string) => {
    const nextValues = completionDateField
      ? { ...draftValues, [completionDateField.id]: value }
      : draftValues;
    setDraftValues(nextValues);
    scheduleCompletionSave(nextValues, value);
  };

  const addPhotos = async (files: File[]) => {
    if (files.length === 0) return;

    setIsSavingPhotos(true);
    setActionError("");

    try {
      await onAddPhotos(entry, files);
    } catch (photoError) {
      setActionError(photoError instanceof Error ? photoError.message : t("custom.naoFoiPossivelAdicionarAs"));
    } finally {
      setIsSavingPhotos(false);
    }
  };

  const removePhoto = async (photo: CustomEntryPhoto) => {
    setIsSavingPhotos(true);
    setActionError("");

    try {
      await onDeletePhoto(entry, photo);
    } catch (photoError) {
      setActionError(photoError instanceof Error ? photoError.message : t("custom.naoFoiPossivelRemoverA"));
    } finally {
      setIsSavingPhotos(false);
    }
  };

  return (
    <div className="animate-dossier-overlay-in fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-[6px]">
      <button type="button" aria-label={t("custom.fecharDossie")} className="absolute inset-0 cursor-default" onMouseDown={onClose} />

      <aside className="animate-dossier-panel-in relative z-10 flex h-full w-full max-w-[430px] flex-col border-l border-white/10 bg-[#17171a] shadow-[-28px_0_80px_rgba(0,0,0,0.65)]">
        <header className="flex h-[70px] items-center justify-between border-b border-white/10 px-7">
          <div className="flex min-w-0 items-center gap-2 font-mono text-[9px] font-bold uppercase tracking-[0.22em] text-noir-gold">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
            <span>{t("custom.dossie")}</span>
            <span className="text-neutral-600">-</span>
            <span className="truncate">{category.name_singular}</span>
          </div>

          <div className="flex items-center gap-2">
            <button type="button" onClick={() => requestDiscard(() => { clearTimeout(completionSaveTimerRef.current); onEdit(entry); })} aria-label={t("custom.editarInformacoes")} title={t("custom.editarInformacoes")} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-neutral-400 transition-colors hover:border-noir-gold/30 hover:text-noir-champagne">
              <Pencil size={15} />
            </button>
            <button type="button" onClick={onClose} aria-label={t("custom.fechar")} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-neutral-400 transition-colors hover:border-white/20 hover:text-white">
              <X size={18} />
            </button>
          </div>
        </header>

        <div className="animate-dossier-content-in flex-1 overflow-y-auto px-7 py-7">
          <div className="relative mx-auto aspect-[4/3] w-full max-w-[360px] overflow-hidden rounded-lg bg-black/25 shadow-[0_18px_45px_rgba(0,0,0,0.38)]">
            {coverUrl ? (
              <button type="button" onClick={() => setExpandedImageUrl(coverUrl)} className="h-full w-full cursor-zoom-in">
                <img src={coverUrl} alt={entry.title} className="h-full w-full object-cover" />
              </button>
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-neutral-700">
                <CustomCategoryIcon name={category.icon} size={34} />
                <span className="font-mono text-[9px] uppercase tracking-widest">{t("custom.semFoto")}</span>
              </div>
            )}
            {coverUrl && <span className="absolute left-3 top-3 rounded bg-black/70 px-2 py-1 font-mono text-[8px] font-bold uppercase tracking-widest text-white/65 backdrop-blur-sm">{t("custom.capa")}</span>}
          </div>

          <Gallery
            photos={entry.photos}
            isSaving={isSavingPhotos}
            onAdd={(files) => void addPhotos(files)}
            onDelete={(photo) => void removePhoto(photo)}
            onExpand={setExpandedImageUrl}
          />

          <div className="mt-8 text-center">
            <h2 className="font-serif text-3xl font-extrabold leading-[1.05] text-white">{entry.title}</h2>
            <p className="mt-3 font-serif text-sm font-bold italic text-noir-gold">{category.name_singular}</p>

            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <span className={chipClass}>
                <CustomCategoryIcon name={category.icon} size={11} className="mr-1.5" />
                {category.name_plural}
              </span>
              <label className={`${chipClass} px-0`}>
                <span className="sr-only">{t("custom.alterarEstado")}</span>
                <select
                  value={entry.status}
                  onChange={(event) => void onStatusChange(entry, event.target.value as CustomEntryStatus)}
                  className="h-full cursor-pointer appearance-none rounded-full border-0 bg-transparent pl-3 pr-7 text-center font-mono text-[10px] text-neutral-400 outline-none transition hover:text-noir-champagne"
                >
                  <option value="planned" className="bg-[#17171a] text-neutral-200">{category.planned_label}</option>
                  <option value="completed" className="bg-[#17171a] text-neutral-200">{category.completed_label}</option>
                </select>
                <ChevronDown size={10} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-500" />
              </label>
            </div>
          </div>

          <FactSection title={t("custom.planejamento")} facts={planningFacts} />

          {isCompleted && (
            <CompletionArtifact
              category={category}
              entry={entry}
              fields={completionFields}
              completedAt={completedAt}
              values={draftValues}
              onChange={(fieldId, value) => {
                const nextValues = { ...draftValues, [fieldId]: value };
                setDraftValues(nextValues);
                scheduleCompletionSave(nextValues, completedAt);
              }}
              onCompletedAtChange={changeCompletionDate}
              onCompletedAtCommit={commitCompletionDate}
            />
          )}

          <section className="mt-8 border-t border-white/10 pt-7">
            <p className="mb-4 font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-neutral-600">{t("custom.resumoArquivo")}</p>
            <p className="text-sm leading-7 text-neutral-200">{entry.description || t("custom.noNotes", { name: category.name_singular.toLowerCase() })}</p>
          </section>

          {actionError && <p role="alert" className="mt-5 rounded-lg border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">{actionError}</p>}
        </div>

        <footer className="flex items-center gap-3 border-t border-white/10 p-5">
          <button
            type="button"
            onClick={() => void onStatusChange(entry, "completed")}
            disabled={isCompleted}
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-noir-gold px-4 font-mono text-xs font-bold uppercase tracking-wide text-black transition-colors hover:bg-noir-champagne disabled:cursor-not-allowed disabled:bg-white/[0.06] disabled:text-neutral-500"
          >
            <Check size={16} />
            {isCompleted ? category.completed_label : `Marcar: ${category.completed_label}`}
          </button>
          <button type="button" onClick={() => void onDelete(entry)} aria-label={t("custom.deleteEntry", { name: category.name_singular.toLowerCase() })} className="flex h-11 w-12 items-center justify-center rounded-lg border border-red-500/25 bg-red-500/10 text-red-400 transition-colors hover:border-red-400/40 hover:bg-red-500/15 hover:text-red-300">
            <Trash2 size={17} />
          </button>
        </footer>
      </aside>

      {expandedImageUrl && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/95 p-6" onClick={() => setExpandedImageUrl("")}>
          <button type="button" aria-label={t("custom.fecharFoto")} onClick={() => setExpandedImageUrl("")} className="absolute right-6 top-6 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/15"><X size={20} /></button>
          <img src={expandedImageUrl} alt={entry.title} className="max-h-full max-w-full object-contain shadow-2xl" />
          <span className="absolute bottom-6 flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-white/50"><Images size={14} /> {entry.title}</span>
        </div>
      )}
    </div>
  );
}

function FactSection({
  facts,
  title,
}: {
  facts: Array<{ field: CustomLibraryCategory["fields"][number]; value: string }>;
  title: string;
}) {
  if (facts.length === 0) return null;

  return (
    <section className="mt-8 border-t border-white/10 pt-7">
      <p className="mb-5 font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-neutral-600">{title}</p>
      <div className="grid grid-cols-2 gap-x-4 gap-y-4">
        {facts.map(({ field, value }) => {
          const externalUrl = field.field_type === "url" ? normalizeExternalUrl(value) : null;

          return (
            <div key={field.id} className={`min-w-0 ${field.field_type === "textarea" ? "col-span-2" : ""}`}>
              <span className="block font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-neutral-600">{field.label}</span>
              {externalUrl ? (
                <a
                  href={externalUrl.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={t("custom.openHost", { host: externalUrl.hostname })}
                  className="group mt-1 inline-flex max-w-full items-center gap-1.5 text-sm font-semibold text-neutral-200 transition-colors hover:text-noir-champagne"
                >
                  <span className="truncate">{externalUrl.hostname.replace(/^www\./, "")}</span>
                  <ExternalLink size={12} className="shrink-0 text-neutral-500 transition-colors group-hover:text-noir-gold" />
                </a>
              ) : (
                <span className="mt-1 block truncate text-sm font-semibold text-neutral-200" title={value}>{value}</span>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function normalizeExternalUrl(value: string) {
  try {
    const normalizedValue = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    const url = new URL(normalizedValue);

    return url.protocol === "http:" || url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}
