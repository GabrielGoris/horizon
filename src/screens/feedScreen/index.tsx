import { Compass } from "lucide-react";
import { Link } from "react-router-dom";
import { AppLayout } from "../../components/AppLayout";
import { ReviewCard } from "../../components/ReviewCard";
import { useInfiniteList } from "../../hooks/useInfiniteList";
import { useReviewMediaOpener } from "../../hooks/useReviewMediaOpener";
import { useReviewList } from "../../hooks/useReviewList";
import { fetchFeedReviews } from "../../services/reviewService";

export function FeedScreen() {
  const feed = useReviewList("feed", fetchFeedReviews);
  const opener = useReviewMediaOpener();
  const { sentinelRef } = useInfiniteList(feed.entries, feed.entries.length || 1, { hasMore: feed.hasMore, onLoadMore: feed.loadMore });

  return (
    <AppLayout title="Feed">
      <div className="border-b border-white/5 pb-4">
        <h1 className="font-serif text-3xl font-extrabold text-white">Feed</h1>
        <p className="mt-1 text-sm text-neutral-500">Reviews de quem você segue e dos seus amigos.</p>
      </div>

      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
        {feed.status === "loading" ? (
          Array.from({ length: 3 }, (_, index) => <div key={index} className="h-48 animate-pulse rounded-xl bg-white/[0.03]" />)
        ) : feed.status === "error" ? (
          <p className="py-16 text-center text-sm text-neutral-500">Não foi possível carregar o feed agora.</p>
        ) : feed.entries.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-16 text-center">
            <p className="max-w-md text-sm text-neutral-500">Ainda não há reviews por aqui. Siga perfis públicos ou adicione amigos para ver o que eles estão achando das obras.</p>
            <div className="flex flex-wrap justify-center gap-2">
              <Link to="/friends" className="flex h-10 items-center rounded-lg border border-white/10 px-4 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-neutral-300 hover:border-white/25">Encontrar pessoas</Link>
              <Link to="/discover" className="flex h-10 items-center gap-2 rounded-lg border border-noir-gold/35 bg-noir-gold/10 px-4 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-noir-champagne hover:bg-noir-gold/20"><Compass size={14} /> Descobrir</Link>
            </div>
          </div>
        ) : (
          <>
            {feed.entries.map((entry) => <ReviewCard key={entry.review.id} entry={entry} onOpenMedia={() => opener.open(entry)} />)}
            {feed.hasMore && <div ref={sentinelRef} className="h-10" aria-label="Carregando mais reviews" />}
            {feed.isLoadingMore && <p className="text-center font-mono text-[10px] uppercase tracking-widest text-neutral-600">Carregando mais</p>}
          </>
        )}
      </div>
      {opener.sheet}
    </AppLayout>
  );
}
