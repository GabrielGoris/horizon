import { ProfileForm } from "../ProfileForm";
import type { ProfileSetupProps } from "../types";

export function ProfileSetup({ onSaved }: ProfileSetupProps) {
  return (
    <section className="mx-auto w-full max-w-2xl overflow-hidden rounded-xl border border-white/10 bg-[#1a1a1e]">
      <div className="border-b border-white/5 px-6 py-5">
        <p className="font-mono text-[9px] font-bold uppercase tracking-[0.24em] text-noir-gold">Meu perfil</p>
        <h1 className="mt-1 font-serif text-2xl font-extrabold text-white">Crie seu perfil</h1>
        <p className="mt-2 text-sm leading-6 text-neutral-400">Escolha um @ para seus amigos encontrarem você e para compartilhar sua biblioteca.</p>
      </div>
      <ProfileForm profile={null} submitLabel="Criar perfil" onSaved={onSaved} />
    </section>
  );
}
