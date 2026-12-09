import { Navigate, Route, Routes, useParams } from 'react-router-dom'
import { lazy, Suspense, useEffect, useState } from 'react'
import { useAuthSession } from './hooks/useAuthSession'
import { useMfaAssurance } from './hooks/useMfaAssurance'
import type { InitialScreenProps } from './screens/initialScreen/types'
import { ConnectionStatus } from './components/ConnectionStatus'
import { AppSplash } from './components/AppSplash'
import { AppUpdateDialog } from './components/AppUpdateDialog'
import { UnsavedChangesProvider } from './components/UnsavedChangesProvider'
import { initializePushNotifications, unregisterPushNotifications } from './services/pushNotificationService'
import { playStartupSound, prepareStartupSound, stopStartupSound } from './utils/startupSound'
import { parseDiscoverSection, parseDiscoverType } from './screens/discoverScreen/utils'
import { Capacitor } from '@capacitor/core'

const AuthScreen = lazy(() => import('./screens/authScreen').then((module) => ({ default: module.AuthScreen })))
const InitialScreen = lazy(() => import('./screens/initialScreen/index.tsx').then((module) => ({ default: module.InitialScreen })))
const SettingsScreen = lazy(() => import('./screens/settingsScreen').then((module) => ({ default: module.SettingsScreen })))
const ResetPasswordScreen = lazy(() => import('./screens/resetPasswordScreen').then((module) => ({ default: module.ResetPasswordScreen })))
const MfaChallengeScreen = lazy(() => import('./screens/mfaChallengeScreen').then((module) => ({ default: module.MfaChallengeScreen })))
const ProfileScreen = lazy(() => import('./screens/profileScreen').then((module) => ({ default: module.ProfileScreen })))
const FriendsScreen = lazy(() => import('./screens/friendsScreen').then((module) => ({ default: module.FriendsScreen })))
const DiscoverScreen = lazy(() => import('./screens/discoverScreen').then((module) => ({ default: module.DiscoverScreen })))
const StatsScreen = lazy(() => import('./screens/statsScreen').then((module) => ({ default: module.StatsScreen })))
const RetrospectiveScreen = lazy(() => import('./screens/retrospectiveScreen').then((module) => ({ default: module.RetrospectiveScreen })))
const SupporterGuard = lazy(() => import('./components/SupporterGuard').then((module) => ({ default: module.SupporterGuard })))
const FeedScreen = lazy(() => import('./screens/feedScreen').then((module) => ({ default: module.FeedScreen })))
const DiscoverListScreen = lazy(() => import('./screens/discoverListScreen').then((module) => ({ default: module.DiscoverListScreen })))
const RecommendationNotifier = lazy(() => import('./components/RecommendationNotifier').then((module) => ({ default: module.RecommendationNotifier })))
const FriendRequestNotifier = lazy(() => import('./components/FriendRequestNotifier').then((module) => ({ default: module.FriendRequestNotifier })))
const SteamAutoSync = lazy(() => import('./components/SteamAutoSync').then((module) => ({ default: module.SteamAutoSync })))
const LibraryAutoSync = lazy(() => import('./components/LibraryAutoSync').then((module) => ({ default: module.LibraryAutoSync })))
const BookCoverSync = lazy(() => import('./components/BookCoverSync').then((module) => ({ default: module.BookCoverSync })))
const ProfileOnboarding = lazy(() => import('./components/ProfileOnboarding').then((module) => ({ default: module.ProfileOnboarding })))
const ShareTargetHandler = lazy(() => import('./components/ShareTargetHandler').then((module) => ({ default: module.ShareTargetHandler })))

function CustomLibraryRoute({ userEmail }: { userEmail?: string }) {
  const { categorySlug = "" } = useParams();

  return <InitialScreen activeTab="custom" customCategorySlug={categorySlug} userEmail={userEmail} />;
}

function ProfileRoute() {
  const { username = "" } = useParams();

  return <ProfileScreen key={username} username={username} />;
}

function DiscoverListRoute() {
  const { section, type } = useParams();

  return <DiscoverListScreen key={`${type}:${section}`} section={parseDiscoverSection(section)} type={parseDiscoverType(type)} />;
}

function DossierRoute({ userEmail }: { userEmail?: string }) {
  const { mediaId = "" } = useParams();

  return <InitialScreen activeTab="overview" dossierMediaId={mediaId} userEmail={userEmail} />;
}

function App() {
  const { isLoadingSession, session, signOut } = useAuthSession()
  const { isCheckingMfa, isMfaRequired, resetMfaCheck } = useMfaAssurance(session)
  const [isSplashVisible, setIsSplashVisible] = useState(true)
  const [introCompletedForUserId, setIntroCompletedForUserId] = useState<string | null>(null)
  const sessionUserId = session?.user.id ?? null

  useEffect(() => {
    const timeout = window.setTimeout(() => setIsSplashVisible(false), 800)
    return () => window.clearTimeout(timeout)
  }, [])

  useEffect(() => {
    if (sessionUserId) return;

    let prepared = false;
    const prepare = () => {
      if (prepared) return;
      prepared = true;
      window.removeEventListener("pointerdown", prepare, true);
      window.removeEventListener("keydown", prepare, true);
      void prepareStartupSound();
    };

    window.addEventListener("pointerdown", prepare, true);
    window.addEventListener("keydown", prepare, true);
    return () => {
      window.removeEventListener("pointerdown", prepare, true);
      window.removeEventListener("keydown", prepare, true);
    };
  }, [sessionUserId]);

  useEffect(() => {
    if (isLoadingSession || isCheckingMfa || isMfaRequired || !sessionUserId || introCompletedForUserId === sessionUserId) return;

    let active = true;
    void playStartupSound().finally(() => {
      if (active) setIntroCompletedForUserId(sessionUserId);
    });

    return () => {
      active = false;
    };
  }, [introCompletedForUserId, isCheckingMfa, isLoadingSession, isMfaRequired, sessionUserId]);

  useEffect(() => {
    if (sessionUserId) return;
    stopStartupSound();
  }, [sessionUserId]);

  useEffect(() => {
    if (isSplashVisible || isLoadingSession || isCheckingMfa || !session) return;

    void initializePushNotifications(session).catch((error) => {
      console.warn("Não foi possível inicializar as notificações.", error);
    });
  }, [isCheckingMfa, isLoadingSession, isSplashVisible, session]);

  if (isSplashVisible || isLoadingSession || isCheckingMfa || (sessionUserId && !isMfaRequired && introCompletedForUserId !== sessionUserId)) {
    return <AppSplash />
  }

  const isAuthenticated = Boolean(session)
  const handleSignOut = async () => {
    if (session) {
      await unregisterPushNotifications(session).catch((error) => {
        console.warn("Não foi possível remover o dispositivo das notificações.", error);
      });
    }
    await signOut()
  }
  const renderLibraryRoute = (activeTab: InitialScreenProps['activeTab']) => {
    if (!isAuthenticated) {
      return <Navigate to="/auth" replace />
    }

    return <InitialScreen activeTab={activeTab} userEmail={session?.user.email} />
  }

  if (isAuthenticated && isMfaRequired) {
    return (
      <MfaChallengeScreen
        onVerified={resetMfaCheck}
      />
    )
  }

  return (
    <UnsavedChangesProvider>
      {session && <Suspense fallback={null}><SteamAutoSync key={session.user.id} session={session} /></Suspense>}
      {session && <Suspense fallback={null}><FriendRequestNotifier key={session.user.id} session={session} /></Suspense>}
      {session && <Suspense fallback={null}><RecommendationNotifier key={session.user.id} session={session} /></Suspense>}
      {session && <Suspense fallback={null}><SupporterGuard key={session.user.id} /></Suspense>}
      {session && <Suspense fallback={null}><ProfileOnboarding key={session.user.id} session={session} /></Suspense>}
      {session && <Suspense fallback={null}><LibraryAutoSync key={session.user.id} /></Suspense>}
      {session && <Suspense fallback={null}><BookCoverSync key={session.user.id} userId={session.user.id} /></Suspense>}
      {session && Capacitor.getPlatform() === 'android' && <Suspense fallback={null}><ShareTargetHandler key={session.user.id} /></Suspense>}
      <ConnectionStatus />
      <AppUpdateDialog />
      <Suspense fallback={<AppSplash />}>
        <Routes>
          <Route
            path="/auth"
            element={isAuthenticated ? <Navigate to="/" replace /> : <AuthScreen />}
          />
          <Route
            path="/auth/callback"
            element={isAuthenticated ? <Navigate to="/" replace /> : <AuthScreen />}
          />
          <Route
            path="/auth/reset-password"
            element={<ResetPasswordScreen isAuthenticated={isAuthenticated} />}
          />
          <Route path="/" element={renderLibraryRoute("overview")} />
          <Route path="/animes" element={renderLibraryRoute("animes")} />
          <Route path="/movies" element={renderLibraryRoute("movies")} />
          <Route path="/games" element={renderLibraryRoute("games")} />
          <Route path="/books" element={renderLibraryRoute("books")} />
          <Route path="/dossier/:mediaId" element={isAuthenticated ? <DossierRoute userEmail={session?.user.email} /> : <Navigate to="/auth" replace />} />
          <Route path="/settings/profile" element={<Navigate to="/profile" replace />} />
          <Route path="/profile" element={isAuthenticated ? <ProfileScreen key="me" /> : <Navigate to="/auth" replace />} />
          <Route path="/u/:username" element={isAuthenticated ? <ProfileRoute /> : <Navigate to="/auth" replace />} />
          <Route path="/friends" element={isAuthenticated ? <FriendsScreen /> : <Navigate to="/auth" replace />} />
          <Route path="/stats" element={isAuthenticated ? <StatsScreen /> : <Navigate to="/auth" replace />} />
          <Route path="/retrospective" element={isAuthenticated ? <RetrospectiveScreen /> : <Navigate to="/auth" replace />} />
          <Route path="/feed" element={isAuthenticated ? <FeedScreen /> : <Navigate to="/auth" replace />} />
          <Route path="/discover" element={isAuthenticated ? <DiscoverScreen /> : <Navigate to="/auth" replace />} />
          <Route path="/discover/:type/:section" element={isAuthenticated ? <DiscoverListRoute /> : <Navigate to="/auth" replace />} />
          <Route path="/c/:categorySlug" element={isAuthenticated ? <CustomLibraryRoute userEmail={session?.user.email} /> : <Navigate to="/auth" replace />} />
          <Route
            path="/settings"
            element={isAuthenticated && session ? <SettingsScreen onSignOut={handleSignOut} session={session} /> : <Navigate to="/auth" replace />}
          />
          <Route
            path="/settings/*"
            element={isAuthenticated && session ? <SettingsScreen onSignOut={handleSignOut} session={session} /> : <Navigate to="/auth" replace />}
          />
          <Route path="*" element={<Navigate to={isAuthenticated ? "/" : "/auth"} replace />} />
        </Routes>
      </Suspense>
    </UnsavedChangesProvider>
  )
}

export default App
