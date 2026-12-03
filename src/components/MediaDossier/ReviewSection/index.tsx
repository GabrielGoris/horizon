import { Pencil, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { deleteReview, fetchMyReview, saveReview } from "../../../services/reviewService";
import type { Review } from "../../../services/reviewService/types";
import { getReviewVideoError, parseReviewVideo } from "../../../services/reviewService/utils";
import { HorizonCheckbox } from "../../HorizonCheckbox";
import { ReviewVideoEmbed } from "../../ReviewCard/components/ReviewVideoEmbed";
import { SpoilerText } from "../../ReviewCard/components/SpoilerText";
import { useToast } from "../../ToastProvider/hooks/useToast";
import type { ReviewSectionProps } from "../types";

type Draft = { body: string; hasSpoiler: boolean; videoUrl: string };

const LABEL_CLASS = "font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-500";
const GHOST_BUTTON = "flex h-9 items-center gap-2 rounded-lg border border-white/10 px-3 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-neutral-400 transition hover:border-white/25 hover:text-white disabled:opacity-50";

function toDraft(review: Review | null): Draft {
  return { body: review?.body ?? "", hasSpoiler: review?.has_spoiler ?? false, videoUrl: review?.video_url ?? "" };
}

export function ReviewSection({ mediaItemId }: ReviewSectionProps) {
  const { notify } = useToast();
  const [loaded, setLoaded] = useState<{ mediaItemId: string; review: Review | null } | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let isMounted = true;

    fetchMyReview(mediaItemId)
      .then((review) => {
        if (isMounted) setLoaded({ mediaItemId, review });
      })
      .catch((error) => {
        console.warn("Não foi possível carregar sua review.", error);
        if (isMounted) setLoaded({ mediaItemId, review: null });
      });

    return () => {
      isMounted = false;
    };
  }, [mediaItemId]);

  if (!loaded || loaded.mediaItemId !== mediaItemId) return null;

  const review = loaded.review;
  const reviewVideo = parseReviewVideo(review?.video_url);
  const videoError = draft ? getReviewVideoError(draft.videoUrl) : "";

  const save = async () => {
    if (!draft) return;

    setIsSaving(true);
    try {
      const saved = await saveReview({ ...draft, mediaItemId });
      setLoaded({ mediaItemId, review: saved });
      setDraft(null);
      notify({ tone: "success", title: "Review publicada", message: "Quem segue você já pode ver no feed." });
    } catch (error) {
      notify({ tone: "error", title: "Review não salva", message: error instanceof Error ? error.message : "Tente novamente." });
    } finally {
      setIsSaving(false);
    }
  };

  const remove = async () => {
    if (!review) return;

    setIsSaving(true);
    try {
      await deleteReview(review.id);
      setLoaded({ mediaItemId, review: null });
      notify({ tone: "info", title: "Review apagada", message: "Ela saiu do seu perfil e do feed." });
    } catch (error) {
      notify({ tone: "error", title: "Não foi possível apagar", message: error instanceof Error ? error.message : "Tente novamente." });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="mt-6 rounded-xl border border-white/10 bg-white/[0.025] p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <span className={LABEL_CLASS}>Sua review</span>
        {review && !draft && (
          <div className="flex gap-2">
            <button type="button" aria-label="Editar review" onClick={() => setDraft(toDraft(review))} className={GHOST_BUTTON}><Pencil size={13} /></button>
            <button type="button" aria-label="Apagar review" disabled={isSaving} onClick={() => void remove()} className={GHOST_BUTTON}><Trash2 size={13} /></button>
          </div>
        )}
      </div>

      {draft ? (
        <div className="flex flex-col gap-4">
          <textarea
            autoFocus
            rows={5}
            maxLength={5000}
            value={draft.body}
            onChange={(event) => setDraft({ ...draft, body: event.target.value })}
            placeholder="O que você achou?"
            className="w-full resize-y rounded-lg border border-white/10 bg-black/20 px-3 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-neutral-600 focus:border-noir-gold"
          />
          <label className="flex cursor-pointer items-center gap-3 text-sm text-neutral-300">
            <HorizonCheckbox checked={draft.hasSpoiler} onChange={(event) => setDraft({ ...draft, hasSpoiler: event.target.checked })} />
            Contém spoiler
          </label>
          <label className="flex flex-col gap-2">
            <span className={LABEL_CLASS}>Vídeo (opcional)</span>
            <input
              value={draft.videoUrl}
              onChange={(event) => setDraft({ ...draft, videoUrl: event.target.value })}
              placeholder="Link do YouTube, TikTok ou Instagram"
              inputMode="url"
              className="h-11 rounded-lg border border-white/10 bg-black/20 px-3 text-sm text-white outline-none transition placeholder:text-neutral-600 focus:border-noir-gold"
            />
            {videoError && <span className="text-xs text-red-300">{videoError}</span>}
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={isSaving || !draft.body.trim() || Boolean(videoError)}
              onClick={() => void save()}
              className="flex h-10 flex-1 items-center justify-center rounded-lg bg-noir-gold px-4 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-black transition hover:bg-noir-champagne disabled:cursor-not-allowed disabled:opacity-50"
            >
              {review ? "Salvar review" : "Publicar review"}
            </button>
            <button type="button" disabled={isSaving} onClick={() => setDraft(null)} className={GHOST_BUTTON}>Cancelar</button>
          </div>
        </div>
      ) : review ? (
        <div className="flex flex-col gap-4">
          <SpoilerText key={review.id} hasSpoiler={review.has_spoiler} text={review.body} />
          {reviewVideo && <ReviewVideoEmbed video={reviewVideo} />}
        </div>
      ) : (
        <button type="button" onClick={() => setDraft(toDraft(null))} className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-dashed border-white/15 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-neutral-400 transition hover:border-noir-gold/40 hover:text-noir-champagne">
          <Pencil size={13} /> Escrever review
        </button>
      )}
    </section>
  );
}
