import { AlertTriangle, ArrowLeft, Bell, CreditCard, Import, LayoutGrid, LogOut, Plug, Shield, Trash2, User, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Trans } from 'react-i18next';
import { NavLink, useLocation } from 'react-router-dom';
import { useGoBack } from '../../hooks/useGoBack';
import { getLanguage, t } from '../../i18n/index.ts';
import { getApiUrl } from '../../services/apiUrl';
import { ConfirmationDialog } from '../../components/ConfirmationDialog';
import { AccountMenu } from '../../components/Header/components/AccountMenu';
import { ImportSettings } from './components/ImportSettings';
import { DismissalSettings } from './components/DismissalSettings';
import { LibrarySettings } from './components/LibrarySettings';
import { PlanSettings } from './components/PlanSettings';
import { RegionSettings } from './components/RegionSettings';
import { SocialShortcuts } from './components/SocialShortcuts';
import { SecuritySettings } from './components/SecuritySettings';
import { SteamIntegrationSettings } from './components/SteamIntegrationSettings';
import { CartuchoIntegrationSettings } from './components/CartuchoIntegrationSettings';
import { getPushPermissionState, sendPushNotificationTest } from '../../services/pushNotificationService';
import type {
  AccountSettingsProps,
  DeleteAccountDialogProps,
  SettingsRowProps,
  SettingsScreenProps,
} from './types';

const settingsLinks = [
  { label: t('settings.sections.account.title'), icon: <User size={15} strokeWidth={2.3} />, to: '/settings', end: true },
  { label: t('settings.sections.library.title'), icon: <LayoutGrid size={15} strokeWidth={2.3} />, to: '/settings/library' },
  { label: t('settings.sections.security.title'), icon: <Shield size={15} strokeWidth={2.3} />, to: '/settings/security' },
  { label: t('settings.sections.integrations.title'), icon: <Plug size={15} strokeWidth={2.3} />, to: '/settings/integrations' },
  { label: t('settings.sections.import.title'), icon: <Import size={15} strokeWidth={2.3} />, to: '/settings/import' },
  { label: t('settings.sections.notifications.title'), icon: <Bell size={15} strokeWidth={2.3} />, to: '/settings/notifications' },
  { label: t('settings.sections.billing.title'), icon: <CreditCard size={15} strokeWidth={2.3} />, to: '/settings/billing' },
];

export function SettingsScreen({ onSignOut, session }: SettingsScreenProps) {
  const location = useLocation();
  const [isDeleteDialogRequested, setIsDeleteDialogRequested] = useState(false);
  const [isSignOutDialogRequested, setIsSignOutDialogRequested] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const userEmail = session.user.email ?? t('header.accountFallback');
  const isLibrarySection = location.pathname === '/settings/library';
  const isSecuritySection = location.pathname === '/settings/security';
  const isIntegrationsSection = location.pathname === '/settings/integrations';
  const isNotificationsSection = location.pathname === '/settings/notifications';
  const isBillingSection = location.pathname === '/settings/billing';
  const isImportSection = location.pathname === '/settings/import';
  const sectionKey = isLibrarySection ? 'library' : isSecuritySection ? 'security' : isIntegrationsSection ? 'integrations' : isImportSection ? 'import' : isNotificationsSection ? 'notifications' : isBillingSection ? 'billing' : 'account';
  const sectionTitle = t(`settings.sections.${sectionKey}.title`);
  const sectionDescription = t(`settings.sections.${sectionKey}.description`);

  const handleDeleteAccount = async (email: string, password: string) => {
    setIsDeletingAccount(true);
    setErrorMessage(null);

    try {
      const response = await fetch(getApiUrl('/api/delete-account'), {
        method: 'POST',
        headers: {
          'Accept-Language': getLanguage(),
          Authorization: `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json() as { message?: string };

      if (!response.ok) throw new Error(result.message ?? t('settings.account.deleteError'));
      await onSignOut();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : t('settings.account.deleteError'));
      setIsDeletingAccount(false);
    }
  };

  const closeDeleteDialog = () => {
    if (isDeletingAccount) return;
    setIsDeleteDialogRequested(false);
  };

  return (
    <div className="flex min-h-[100dvh] w-full bg-noir-base font-sans text-white md:h-screen md:overflow-hidden">
      <SettingsSidebar />

      <main className="flex-1 overflow-y-auto px-4 py-5 pb-24 sm:px-6 sm:py-10 lg:px-14">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
          <SettingsMobileTopBar userEmail={userEmail} />
          <header className="border-b border-white/5 pb-7">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.28em] text-noir-gold">{t('settings.eyebrow')}</p>
            <h1 className="mt-3 text-3xl font-bold text-white">{sectionTitle}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-400">{sectionDescription}</p>
          </header>

          {isLibrarySection ? (
            <div className="space-y-6">
              <LibrarySettings />
              <DismissalSettings />
            </div>
          ) : isSecuritySection ? (
            <SecuritySettings session={session} />
          ) : isIntegrationsSection ? (
            <div className="space-y-6">
              <SteamIntegrationSettings session={session} />
              <CartuchoIntegrationSettings session={session} />
            </div>
          ) : isImportSection ? (
            <ImportSettings />
          ) : isNotificationsSection ? (
            <NotificationSettings session={session} />
          ) : isBillingSection ? (
            <PlanSettings userId={session.user.id} />
          ) : (
            <AccountSettings
              onOpenDelete={() => {
                setErrorMessage(null);
                setIsDeleteDialogRequested(true);
              }}
              onRequestSignOut={() => setIsSignOutDialogRequested(true)}
              userEmail={userEmail}
            />
          )}
        </div>
      </main>

      {isDeleteDialogRequested && (
        <DeleteAccountDialog
          errorMessage={errorMessage}
          isDeleting={isDeletingAccount}
          onCancel={closeDeleteDialog}
          onConfirm={handleDeleteAccount}
          userEmail={userEmail}
        />
      )}
      <ConfirmationDialog
        isOpen={isSignOutDialogRequested}
        title={t('settings.account.signOutTitle')}
        description={t('settings.account.signOutDescription')}
        eyebrow={t('settings.account.signOutEyebrow')}
        confirmLabel={t('common.signOut')}
        confirmIcon={<LogOut size={14} />}
        onCancel={() => setIsSignOutDialogRequested(false)}
        onConfirm={() => void onSignOut()}
      />
    </div>
  );
}

function SettingsMobileTopBar({ userEmail }: { userEmail: string }) {
  const goBack = useGoBack();

  return (
    <div className="flex items-center justify-between md:hidden">
      <button type="button" onClick={goBack} aria-label={t('common.back')} className="flex h-10 w-10 items-center justify-center rounded-lg border border-transparent text-neutral-400 transition hover:border-white/10 hover:bg-white/[0.04] hover:text-noir-champagne"><ArrowLeft size={20} /></button>
      <AccountMenu userEmail={userEmail} />
    </div>
  );
}

function NotificationSettings({ session }: { session: SettingsScreenProps['session'] }) {
  const [permission, setPermission] = useState<"checking" | "unsupported" | "prompt" | "prompt-with-rationale" | "granted" | "denied">("checking");
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [testMessage, setTestMessage] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    void getPushPermissionState()
      .then((state) => {
        if (isMounted) setPermission(state);
      })
      .catch(() => {
        if (isMounted) setPermission("denied");
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const isGranted = permission === "granted";
  const permissionLabel = permission === "checking"
    ? t("settings.notifications.checking")
    : permission === "unsupported"
      ? t("settings.notifications.unsupported")
      : isGranted
        ? t("settings.notifications.enabled")
        : t("settings.notifications.disabled");
  const permissionDescription = isGranted
    ? t("settings.notifications.enabledDescription")
    : t("settings.notifications.disabledDescription");

  const handleSendTest = async () => {
    setIsSendingTest(true);
    setTestMessage(null);

    try {
      await sendPushNotificationTest(session);
      setTestMessage(t("settings.notificacaoEnviadaParaEsteDispositivo"));
    } catch (error) {
      setTestMessage(error instanceof Error ? error.message : t("settings.naoFoiPossivelEnviarA"));
    } finally {
      setIsSendingTest(false);
    }
  };

  return (
    <section className="overflow-hidden rounded-xl border border-white/10 bg-[#1a1a1e]">
      <div className="flex items-center justify-between gap-5 px-6 py-5">
        <div>
          <h2 className="text-sm font-bold text-white">{t('settings.notifications.title')}</h2>
          <p className="mt-1 max-w-xl text-sm leading-5 text-neutral-500">{permissionDescription}</p>
        </div>
        <span className={`shrink-0 rounded-full border px-3 py-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em] ${isGranted ? 'border-emerald-300/25 bg-emerald-400/10 text-emerald-200' : 'border-white/10 bg-white/[0.03] text-neutral-400'}`}>{permissionLabel}</span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/5 px-6 py-4">
        <p className={`text-xs ${testMessage === t('settings.notificacaoEnviadaParaEsteDispositivo') ? 'text-emerald-200' : 'text-neutral-500'}`} aria-live="polite">
          {testMessage ?? t('settings.notifications.testHint')}
        </p>
        <button
          type="button"
          disabled={!isGranted || isSendingTest}
          onClick={() => void handleSendTest()}
          className="flex h-10 items-center justify-center rounded-lg border border-noir-gold/35 bg-noir-gold/10 px-4 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-noir-champagne transition hover:bg-noir-gold/20 disabled:cursor-not-allowed disabled:opacity-45"
        >
          {isSendingTest ? t('settings.notifications.sending') : t('settings.notifications.sendTest')}
        </button>
      </div>
    </section>
  );
}

function AccountSettings({ onOpenDelete, onRequestSignOut, userEmail }: AccountSettingsProps) {
  return (
    <>
      <SocialShortcuts />

      <RegionSettings />

      <section className="overflow-hidden rounded-xl border border-white/10 bg-[#1a1a1e]">
        <SettingsRow label={t('settings.account.email')} description={t('settings.account.emailDescription')} value={userEmail} />
        <SettingsRow
          label={t('settings.account.session')}
          description={t('settings.account.sessionDescription')}
          action={(
            <button
              type="button"
              onClick={onRequestSignOut}
              className="flex h-10 items-center justify-center gap-2 rounded-lg border border-white/10 px-4 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-neutral-300 hover:border-white/20 hover:bg-white/[0.04] hover:text-white"
            >
              <LogOut size={15} /> {t('common.signOut')}
            </button>
          )}
        />
      </section>

      <section className="overflow-hidden rounded-xl border border-white/10 bg-[#1a1a1e]">
        <SettingsRow
          label={t('settings.account.deleteAccount')}
          description={t('settings.account.deleteAccountDescription')}
          action={(
            <button
              type="button"
              onClick={onOpenDelete}
              className="flex h-10 items-center justify-center gap-2 rounded-lg border border-red-400/25 bg-red-500/10 px-4 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-red-100 hover:bg-red-500/20"
            >
              <Trash2 size={15} /> {t('common.delete')}
            </button>
          )}
        />
      </section>
    </>
  );
}

function SettingsSidebar() {
  return (
    <aside className="hidden h-screen w-[324px] shrink-0 flex-col border-r border-white/5 bg-noir-base px-[34px] py-9 md:flex">
      <NavLink to="/" aria-label={t('nav.shelf')} className="flex w-fit items-center gap-2">
        <span className="font-serif text-[31px] font-extrabold italic leading-none text-noir-champagne lowercase">
          horizon<span className="text-noir-gold">.</span>
        </span>
        <span className="mt-1 rounded border border-noir-gold/25 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.24em] text-noir-gold/70">Noir</span>
      </NavLink>

      <nav className="mt-[66px] flex flex-col gap-[14px]" aria-label={t('settings.eyebrow')}>
        <span className="mb-1 ml-4 text-[10px] font-bold uppercase tracking-[0.28em] text-neutral-600">{t('settings.eyebrow')}</span>
        {settingsLinks.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) => `relative flex h-[44px] w-full items-center gap-3 rounded-lg px-[18px] text-[12px] font-semibold uppercase tracking-[0.07em] transition-colors ${isActive ? 'bg-[linear-gradient(90deg,rgba(212,175,55,0.12)_0%,rgba(255,255,255,0.045)_44%,rgba(255,255,255,0.02)_100%)] text-white' : 'text-neutral-500 hover:bg-white/[0.035] hover:text-noir-champagne'}`}
          >
            {link.icon}<span>{link.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

function SettingsRow({ action, description, label, value }: SettingsRowProps) {
  return (
    <div className="grid gap-5 border-b border-white/5 px-6 py-5 last:border-b-0 md:grid-cols-[220px_1fr_auto] md:items-center">
      <div><h2 className="text-sm font-bold text-white">{label}</h2><p className="mt-1 text-sm leading-5 text-neutral-500">{description}</p></div>
      <div className="min-w-0">{value && <p className="truncate rounded-lg border border-white/10 bg-[#131315] px-4 py-3 text-sm font-semibold text-neutral-200">{value}</p>}</div>
      {action && <div className="flex md:justify-end">{action}</div>}
    </div>
  );
}

function DeleteAccountDialog({
  errorMessage,
  isDeleting,
  onCancel,
  onConfirm,
  userEmail,
}: DeleteAccountDialogProps) {
  const [emailConfirmation, setEmailConfirmation] = useState('');
  const [password, setPassword] = useState('');
  const isEmailConfirmed = emailConfirmation.trim().toLowerCase() === userEmail.trim().toLowerCase();
  const canDelete = isEmailConfirmed && Boolean(password);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 px-5 backdrop-blur-[5px]">
      <button type="button" aria-label={t('settings.account.deleteCancel')} className="absolute inset-0 cursor-default" onClick={onCancel} />
      <section role="dialog" aria-modal="true" aria-labelledby="delete-account-title" className="relative z-10 w-full max-w-[460px] overflow-hidden rounded-2xl border border-white/10 bg-[#1a1a1e] shadow-[0_28px_90px_rgba(0,0,0,0.72)]">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-red-400/20 bg-red-500/10 text-red-300"><AlertTriangle size={18} /></span>
            <div><p className="font-mono text-[9px] font-bold uppercase tracking-[0.24em] text-red-300">{t('settings.account.deleteAccount')}</p><h2 id="delete-account-title" className="mt-1 font-serif text-xl font-extrabold text-white">{t('settings.account.deleteTitle')}</h2></div>
          </div>
          <button type="button" onClick={onCancel} aria-label={t('common.close')} disabled={isDeleting} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-neutral-400 disabled:opacity-60"><X size={18} /></button>
        </div>

        <div className="px-6 py-6">
          <p className="text-sm leading-6 text-neutral-300"><Trans i18nKey="settings.account.deleteWarning" values={{ email: userEmail }} components={{ strong: <strong className="font-semibold text-white" /> }} /></p>
          <label className="mt-5 flex flex-col gap-2">
            <span className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-neutral-500">{t('settings.account.deleteConfirmEmail')}</span>
            <input type="email" value={emailConfirmation} onChange={(event) => setEmailConfirmation(event.target.value)} autoComplete="off" className="h-11 rounded-lg border border-white/10 bg-[#101012] px-4 text-sm outline-none focus:border-red-300/50" />
          </label>

          <label className="mt-4 flex flex-col gap-2">
            <span className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-neutral-500">{t('settings.account.deleteCurrentPassword')}</span>
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" className="h-11 rounded-lg border border-white/10 bg-[#101012] px-4 text-sm outline-none focus:border-red-300/50" />
          </label>

          {errorMessage && <p className="mt-4 rounded-lg border border-red-300/20 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-100">{errorMessage}</p>}
        </div>

        <footer className="flex gap-3 border-t border-white/10 bg-black/10 p-5">
          <button type="button" onClick={onCancel} disabled={isDeleting} className="flex h-11 flex-1 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] px-4 font-mono text-xs font-bold uppercase tracking-wide text-neutral-300 disabled:opacity-60">{t('common.cancel')}</button>
          <button type="button" onClick={() => onConfirm(emailConfirmation, password)} disabled={isDeleting || !canDelete} className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-red-400/30 bg-red-500/15 px-4 font-mono text-xs font-bold uppercase tracking-wide text-red-200 disabled:opacity-40"><Trash2 size={16} />{isDeleting ? t('common.deleting') : t('common.delete')}</button>
        </footer>
      </section>
    </div>
  );
}
