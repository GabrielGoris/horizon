import type { Session } from "@supabase/supabase-js";
import { useMyProfile } from "../../hooks/useMyProfile";
import { t } from "../../i18n/index.ts";
import { ProfileForm } from "../../screens/profileScreen/components/ProfileForm";

function getSuggestedName(session: Session) {
  const metadata = session.user.user_metadata as { full_name?: unknown; name?: unknown } | undefined;
  const name = metadata?.full_name ?? metadata?.name;
  return typeof name === "string" ? name.trim().slice(0, 60) : "";
}

export function ProfileOnboarding({ session }: { session: Session }) {
  const { isLoading, profile } = useMyProfile();

  if (isLoading || profile || !navigator.onLine) return null;

  return (
    <div className="fixed inset-0 z-[90] overflow-y-auto bg-noir-base/95 px-4 py-10 backdrop-blur-sm sm:py-16">
      <section role="dialog" aria-modal="true" aria-labelledby="profile-onboarding-title" className="mx-auto w-full max-w-2xl overflow-hidden rounded-xl border border-white/10 bg-[#1a1a1e] shadow-2xl shadow-black/60">
        <div className="border-b border-white/5 px-6 py-6">
          <span className="font-serif text-[28px] font-extrabold italic leading-none text-noir-champagne lowercase">horizon<span className="text-noir-gold">.</span></span>
          <h1 id="profile-onboarding-title" className="mt-5 font-serif text-2xl font-extrabold text-white">{t("onboarding.title")}</h1>
          <p className="mt-2 text-sm leading-6 text-neutral-400">{t("onboarding.description")}</p>
          <p className="mt-2 text-sm leading-6 text-neutral-500">{t("onboarding.importHint")}</p>
        </div>
        <ProfileForm profile={null} initialDisplayName={getSuggestedName(session)} submitLabel={t("onboarding.start")} onSaved={() => undefined} />
      </section>
    </div>
  );
}
