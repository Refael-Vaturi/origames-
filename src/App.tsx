import { lazy, Suspense, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import LevelUpCelebration from "@/components/LevelUpCelebration";
import { useAuth } from "@/contexts/AuthContext";
import { applyTheme, getStoredTheme } from "@/lib/theme";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useLanguage, LanguageProvider } from "@/contexts/LanguageContext";
import { AuthProvider } from "@/contexts/AuthContext";
import PortalScreen from "./pages/PortalScreen";
const IronDomeGame = lazy(() => import("./games/iron-dome/IronDomeGame"));
const ClickerGame = lazy(() => import("./games/clicker/ClickerGame"));
const ColorIdentifyGame = lazy(() => import("./games/color-identify/ColorIdentifyGame"));
const CityFindGame = lazy(() => import("./games/city-find/CityFindGame"));
const GravityFlipGame = lazy(() => import("./games/gravity-flip/GravityFlipGame"));
const RhythmBladeGame = lazy(() => import("./games/rhythm-blade/RhythmBladeGame"));
const VelocityDriftGame = lazy(() => import("./games/velocity-drift/VelocityDriftGame"));
const CyberShieldGame = lazy(() => import("./games/cyber-shield/CyberShieldGame"));
const FruitMergeGame = lazy(() => import("./games/fruit-merge/FruitMergeGame"));
const MergeTycoonGame = lazy(() => import("./games/merge-tycoon/MergeTycoonGame"));
const WobbleRaceGame = lazy(() => import("./games/wobble-race/WobbleRaceGame"));
const RopeSwingGame = lazy(() => import("./games/rope-swing/RopeSwingGame"));
const WordLadderGame = lazy(() => import("./games/word-ladder/WordLadderGame"));
const DailyTriviaGame = lazy(() => import("./games/daily-trivia/DailyTriviaGame"));
import WelcomeScreen from "./pages/WelcomeScreen";
import HomeScreen from "./pages/HomeScreen";
import JoinByCodeScreen from "./pages/JoinByCodeScreen";
import CreateRoomScreen from "./pages/CreateRoomScreen";
import LobbyScreen from "./pages/LobbyScreen";
import MatchmakingScreen from "./pages/MatchmakingScreen";
import TutorialScreen from "./pages/TutorialScreen";
import GameScreen from "./pages/GameScreen";
import ResultsScreen from "./pages/ResultsScreen";
import AuthScreen from "./pages/AuthScreen";
import ProfileScreen from "./pages/ProfileScreen";
import SettingsScreen from "./pages/SettingsScreen";
import FriendsScreen from "./pages/FriendsScreen";
import PracticeScreen from "./pages/PracticeScreen";
import NotFound from "./pages/NotFound";
import AdminGuard from "./components/AdminGuard";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminPlayerActions from "./pages/admin/AdminPlayerActions";
import AdminLivePlayers from "./pages/admin/AdminLivePlayers";
import AdminLogs from "./pages/admin/AdminLogs";
import AdminDownload from "./pages/admin/AdminDownload";
import AdminAnnouncements from "./pages/admin/AdminAnnouncements";
import AdminLiveRooms from "./pages/admin/AdminLiveRooms";
import AdminGameRecordings from "./pages/admin/AdminGameRecordings";
import AdminAI from "./pages/admin/AdminAI";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import ContactUs from "./pages/ContactUs";
import About from "./pages/About";
import TermsOfService from "./pages/TermsOfService";
import Guides from "./pages/Guides";
import GuideDetail from "./pages/GuideDetail";
import FAQ from "./pages/FAQ";
const OrifoeGame = lazy(() => import("./games/orifoe/OrifoeGame"));
const SlipperEscapeGame = lazy(() => import("./games/slipper-escape/SlipperEscapeGame"));

const queryClient = new QueryClient();

const GameLoading = () => {
  const { t } = useLanguage();
  return <div role="status" className="min-h-screen flex flex-col items-center justify-center gap-4 bg-background text-muted-foreground">
    <div className="h-10 w-10 rounded-full border-2 border-primary/20 border-t-primary motion-safe:animate-spin" aria-hidden="true" />
    <span className="font-display">{t("game.loading")}</span>
  </div>;
};

const LevelUpWrapper = () => {
  const { profile } = useAuth();
  return <LevelUpCelebration level={profile?.level || 0} />;
};

const App = () => {
  useEffect(() => {
    applyTheme(getStoredTheme());
  }, []);

  return (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <LanguageProvider>
        <AuthProvider>
          <LevelUpWrapper />
          <BrowserRouter>
            <Suspense fallback={<GameLoading />}><Routes>
              {/* Portal - Main hub */}
              <Route path="/" element={<PortalScreen />} />

              {/* Iron Dome game */}
              <Route path="/iron-dome" element={<IronDomeGame />} />

              {/* New arcade games */}
              <Route path="/clicker" element={<ClickerGame />} />
              <Route path="/color-identify" element={<ColorIdentifyGame />} />
              <Route path="/city-find" element={<CityFindGame />} />
              <Route path="/gravity-flip" element={<GravityFlipGame />} />
              <Route path="/rhythm-blade" element={<RhythmBladeGame />} />
              <Route path="/velocity-drift" element={<VelocityDriftGame />} />
              <Route path="/cyber-shield" element={<CyberShieldGame />} />
              <Route path="/fruit-merge" element={<FruitMergeGame />} />
              <Route path="/merge-tycoon" element={<MergeTycoonGame />} />
              <Route path="/wobble-race" element={<WobbleRaceGame />} />
              <Route path="/rope-swing" element={<RopeSwingGame />} />
              <Route path="/word-ladder" element={<WordLadderGame />} />
              <Route path="/daily-trivia" element={<DailyTriviaGame />} />
              <Route
                path="/orifoe"
                element={
                  <Suspense fallback={<GameLoading />}>
                    <OrifoeGame />
                  </Suspense>
                }
              />
              <Route
                path="/slipper-escape"
                element={
                  <Suspense fallback={<GameLoading />}>
                    <SlipperEscapeGame />
                  </Suspense>
                }
              />

              {/* Fake It Fast game routes */}
              <Route path="/fake-it-fast" element={<HomeScreen />} />
              <Route path="/fake-it-fast/welcome" element={<WelcomeScreen />} />
              <Route path="/fake-it-fast/join" element={<JoinByCodeScreen />} />
              <Route path="/fake-it-fast/create-room" element={<CreateRoomScreen />} />
              <Route path="/fake-it-fast/lobby" element={<LobbyScreen />} />
              <Route path="/fake-it-fast/matchmaking" element={<MatchmakingScreen />} />
              <Route path="/fake-it-fast/tutorial" element={<TutorialScreen />} />
              <Route path="/fake-it-fast/practice" element={<PracticeScreen />} />
              <Route path="/fake-it-fast/game" element={<GameScreen />} />
              <Route path="/fake-it-fast/results" element={<ResultsScreen />} />

              {/* Shared routes */}
              <Route path="/auth" element={<AuthScreen />} />
              <Route path="/profile" element={<ProfileScreen />} />
              <Route path="/settings" element={<SettingsScreen />} />
              <Route path="/friends" element={<FriendsScreen />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="/contact" element={<ContactUs />} />
              <Route path="/about" element={<About />} />
              <Route path="/terms" element={<TermsOfService />} />
              <Route path="/privacy" element={<PrivacyPolicy />} />
              <Route path="/guides" element={<Guides />} />
              <Route path="/guides/:slug" element={<GuideDetail />} />
              <Route path="/faq" element={<FAQ />} />

              {/* Legacy redirects */}
              <Route path="/welcome" element={<WelcomeScreen />} />
              <Route path="/join" element={<JoinByCodeScreen />} />
              <Route path="/create-room" element={<CreateRoomScreen />} />
              <Route path="/lobby" element={<LobbyScreen />} />
              <Route path="/matchmaking" element={<MatchmakingScreen />} />
              <Route path="/tutorial" element={<TutorialScreen />} />
              <Route path="/practice" element={<PracticeScreen />} />
              <Route path="/game" element={<GameScreen />} />
              <Route path="/results" element={<ResultsScreen />} />

              {/* Admin */}
              <Route element={<AdminGuard />}>
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<AdminDashboard />} />
                  <Route path="users" element={<AdminUsers />} />
                  <Route path="player-actions" element={<AdminPlayerActions />} />
                  <Route path="live" element={<AdminLivePlayers />} />
                  <Route path="logs" element={<AdminLogs />} />
                  <Route path="download" element={<AdminDownload />} />
                  <Route path="announcements" element={<AdminAnnouncements />} />
                  <Route path="rooms" element={<AdminLiveRooms />} />
                  <Route path="recordings" element={<AdminGameRecordings />} />
                  <Route path="ai" element={<AdminAI />} />
                </Route>
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes></Suspense>
          </BrowserRouter>
        </AuthProvider>
      </LanguageProvider>
    </TooltipProvider>
  </QueryClientProvider>
  );
};

export default App;
