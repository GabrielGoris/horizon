import { Send, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useFriendships } from "../../hooks/useFriendships";
import { sendRecommendations } from "../../services/recommendationService";
import { useToast } from "../ToastProvider/hooks/useToast";
import { FriendOption } from "./components/FriendOption";
import type { RecommendDialogProps } from "./types";

const MESSAGE_LIMIT = 280;

export function RecommendDialog({ item, onClose }: RecommendDialogProps) {
  const { notify } = useToast();
  const { friends, isLoading } = useFriendships();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    const handleBack = (event: Event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!isSending) onClose();
    };

    window.addEventListener("horizon:back", handleBack, true);
    return () => window.removeEventListener("horizon:back", handleBack, true);
  }, [isSending, onClose]);

  const toggleFriend = (userId: string) => setSelectedIds((current) => current.includes(userId)
    ? current.filter((id) => id !== userId)
    : [...current, userId]);

  const handleSend = async () => {
    setIsSending(true);
    try {
      await sendRecommendations(item, selectedIds, message);
      notify({
        tone: "success",
        title: "Recomendação enviada",
        message: selectedIds.length === 1 ? `“${item.title}” foi recomendada.` : `“${item.title}” foi recomendada para ${selectedIds.length} amigos.`,
      });
      onClose();
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: "Recomendação não enviada", message: "Não foi possível enviar agora. Tente novamente." });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[130] flex items-end justify-center bg-black/75 backdrop-blur-[6px] sm:items-center sm:px-5">
      <button type="button" aria-label="Fechar recomendação" className="absolute inset-0 cursor-default" onClick={() => !isSending && onClose()} />
      <section role="dialog" aria-modal="true" aria-labelledby="recommend-title" className="relative z-10 flex max-h-[90vh] w-full max-w-[520px] flex-col overflow-hidden rounded-t-2xl border border-white/10 bg-[#1a1a1e] shadow-[0_28px_90px_rgba(0,0,0,0.72)] sm:rounded-2xl">
        <header className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5">
          <div className="min-w-0">
            <p className="font-mono text-[9px] font-bold uppercase tracking-[0.24em] text-noir-gold">Recomendar</p>
            <h2 id="recommend-title" className="mt-1 truncate font-serif text-2xl font-extrabold text-white">{item.title}</h2>
          </div>
          <button type="button" onClick={onClose} disabled={isSending} aria-label="Fechar" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-neutral-400 hover:text-white disabled:opacity-50"><X size={18} /></button>
        </header>

        <div className="flex flex-col gap-5 overflow-y-auto px-6 py-5">
          <div className="flex flex-col gap-2">
            <span className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-neutral-500">Para quem</span>
            {isLoading ? (
              <p className="text-sm text-neutral-500">Carregando amigos...</p>
            ) : friends.length === 0 ? (
              <p className="text-sm text-neutral-500">Você ainda não tem amigos no Horizon. <Link to="/friends" onClick={onClose} className="text-noir-gold hover:text-noir-champagne">Adicionar amigos</Link></p>
            ) : (
              <div className="flex flex-col gap-2">
                {friends.map((friendship) => (
                  <FriendOption key={friendship.profile.user_id} profile={friendship.profile} isSelected={selectedIds.includes(friendship.profile.user_id)} onToggle={toggleFriend} />
                ))}
              </div>
            )}
          </div>

          <label className="flex flex-col gap-2">
            <span className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-neutral-500">Mensagem (opcional)</span>
            <textarea
              value={message}
              onChange={(event) => setMessage(event.target.value.slice(0, MESSAGE_LIMIT))}
              rows={3}
              placeholder="Por que essa pessoa vai gostar?"
              className="resize-none rounded-lg border border-white/10 bg-[#101012] px-4 py-3 text-sm text-white outline-none placeholder:text-neutral-600 focus:border-noir-gold"
            />
            <span className="text-right text-xs text-neutral-600">{message.length}/{MESSAGE_LIMIT}</span>
          </label>
        </div>

        <footer className="flex items-center justify-end gap-3 border-t border-white/10 px-6 py-4">
          <button type="button" onClick={onClose} disabled={isSending} className="px-3 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-neutral-400 hover:text-white disabled:opacity-50">Cancelar</button>
          <button
            type="button"
            onClick={() => void handleSend()}
            disabled={isSending || selectedIds.length === 0}
            className="flex h-10 items-center gap-2 rounded-lg bg-noir-gold px-5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-black transition hover:bg-noir-champagne disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send size={14} />
            {isSending ? "Enviando..." : selectedIds.length > 1 ? `Enviar para ${selectedIds.length}` : "Enviar"}
          </button>
        </footer>
      </section>
    </div>
  );
}
