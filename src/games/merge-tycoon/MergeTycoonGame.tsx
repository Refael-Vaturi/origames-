import { useArcadePause } from "../arcade/useArcadePause";
import ArcadePauseControls from "../arcade/ArcadePauseControls";
import GameArtwork from "@/components/GameArtwork";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Trophy, Sparkles, PlusCircle } from "lucide-react";
import { MergeTycoonGlyph } from "./MenuArt";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { playClick, playSuccess, playError } from "@/hooks/useSound";
import { useGameFirstVisit } from "@/hooks/useGameFirstVisit";
import ArcadeLeaderboard from "../arcade/ArcadeLeaderboard";
import { useArcadeScore } from "../arcade/useArcadeScore";
import { toast } from "@/hooks/use-toast";
import { buyGenerator, createInitialState, tapCell, update } from "./engine";
import { computeGridMetrics, render, screenToGrid } from "./renderer";
import { buyCost } from "./config";
import { GameState, Phase } from "./types";
import { getSafeAreaInsetPx } from "@/lib/safeArea";

const BEST_KEY = "mergeTycoonBest";

const MergeTycoonGame = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();
  const { submitScore, userId } = useArcadeScore("merge_tycoon");
  const { isFirstVisit, markSeen } = useGameFirstVisit("merge-tycoon");

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<GameState>(createInitialState());
  const animFrameRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const prevPhaseRef = useRef<Phase>("menu");
  const safeAreaRef = useRef({ top: 0, bottom: 0 });
  const tRef = useRef(t);
  useEffect(() => { tRef.current = t; }, [t]);

  const [phase, setPhase] = useState<Phase>("menu");
  const { paused, pausedRef, pause, resume } = useArcadePause(phase === "playing");
  const [finalScore, setFinalScore] = useState(0);
  const [best, setBest] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [safeArea, setSafeArea] = useState({ top: 0, bottom: 0 });
  const [ui, setUi] = useState({ currency: 0, purchaseCount: 0 });

  useEffect(() => {
    try {
      const saved = parseInt(localStorage.getItem(BEST_KEY) || "0", 10);
      if (saved > 0) setBest(saved);
    } catch {
      /* ignore */
    }
  }, []);

  const startGame = useCallback(() => {
    playClick();
    resume();
    markSeen();
    const s = createInitialState();
    s.best = best;
    s.phase = "playing";
    stateRef.current = s;
    prevPhaseRef.current = "playing";
    setUi({ currency: s.currency, purchaseCount: s.purchaseCount });
    setPhase("playing");
  }, [best, markSeen, resume]);

  // Resize
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.scale(dpr, dpr);

      const insets = { top: getSafeAreaInsetPx("top"), bottom: getSafeAreaInsetPx("bottom") };
      safeAreaRef.current = insets;
      setSafeArea(insets);
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  // Game loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let uiThrottle = 0;
    const loop = (time: number) => {
      const dtMs = lastTimeRef.current ? Math.min(time - lastTimeRef.current, 50) : 16;
      lastTimeRef.current = time;
      const s = stateRef.current;

      if (s.phase === "playing" && !pausedRef.current) {
        update(s, dtMs / 1000);
        const phaseAfter = s.phase as Phase;
        if (phaseAfter === "gameover" && prevPhaseRef.current === "playing") {
          const score = Math.floor(s.totalEarned);
          setFinalScore(score);
          if (score > best) {
            setBest(score);
            try {
              localStorage.setItem(BEST_KEY, String(score));
            } catch {
              /* ignore */
            }
          }
          setPhase("gameover");
        }
        prevPhaseRef.current = phaseAfter;

        uiThrottle += dtMs;
        if (uiThrottle > 150) {
          uiThrottle = 0;
          setUi({ currency: s.currency, purchaseCount: s.purchaseCount });
        }
      }

      const w = window.innerWidth;
      const h = window.innerHeight;
      render(ctx, s, w, h, safeAreaRef.current.top, safeAreaRef.current.bottom, tRef.current("mergeTycoon.totalEarned"));
      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [best]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (phase !== "playing" || pausedRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const m = computeGridMetrics(window.innerWidth, window.innerHeight, safeAreaRef.current.top, safeAreaRef.current.bottom);
    const cell = screenToGrid(x, y, m);
    tapCell(stateRef.current, cell.row, cell.col);
  };

  const handleBuy = () => {
    if (phase !== "playing" || pausedRef.current) return;
    const ok = buyGenerator(stateRef.current);
    if (ok) {
      playSuccess();
      setUi({ currency: stateRef.current.currency, purchaseCount: stateRef.current.purchaseCount });
    } else {
      playError();
    }
  };

  const submitToLeaderboard = async () => {
    if (!user) {
      toast({ title: t("arcade.signInToSubmit") });
      navigate("/auth?redirect=/merge-tycoon");
      return;
    }
    const r = await submitScore(finalScore, 1, {});
    if (r.ok) {
      toast({ title: t("arcade.scoreSubmittedToast"), description: `$${finalScore} earned` });
      setRefreshKey((k) => k + 1);
    } else {
      toast({ title: t("arcade.failedToSubmit"), variant: "destructive" });
    }
  };

  const cost = buyCost(ui.purchaseCount);
  const canAfford = ui.currency >= cost;

  return (
    <div className="arcade-screen fixed inset-0 bg-background overflow-hidden select-none touch-none">
      <canvas data-testid="merge-tycoon-canvas" ref={canvasRef} className="absolute inset-0" onPointerDown={handlePointerDown} />

      {phase !== "playing" && <div className="arcade-back absolute left-3 z-20" style={{ top: `calc(0.75rem + ${safeArea.top}px)` }}>
        <Button variant="ghost" size="sm" onClick={() => { playClick(); navigate("/"); }} className="text-foreground/80 hover:text-foreground">
          <ArrowLeft className="w-4 h-4 mr-1" /> {t("arcade.back")}
        </Button>
      </div>}

      {phase === "playing" && (
        <div
          className="absolute inset-x-0 bottom-0 z-20 flex justify-center p-3 pointer-events-none"
          style={{ paddingBottom: `calc(0.75rem + ${safeArea.bottom}px)` }}
        >
          <motion.div whileTap={{ scale: 0.95 }} className="pointer-events-auto">
            <Button
              size="lg"
              disabled={!canAfford}
              onClick={handleBuy}
              className={`font-bold shadow-lg ${
                canAfford
                  ? "bg-gradient-to-r from-amber-500 to-orange-500 text-foreground"
                  : "bg-white/10 text-muted-foreground"
              }`}
            >
              <PlusCircle className="w-4 h-4 mr-1.5" /> {t("mergeTycoon.buyStand")} (${cost})
            </Button>
          </motion.div>
        </div>
      )}

      <ArcadePauseControls playing={phase === "playing"} paused={paused} onPause={pause} onResume={resume}
        onRestart={startGame} onExit={() => navigate("/")} bottomInset={safeArea.bottom} />
      <AnimatePresence>
        {phase === "menu" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="arcade-menu absolute inset-0 z-30 overflow-y-auto p-5"
            style={{ background: "linear-gradient(180deg, #1a1206 0%, #0b0803 60%)" }}
          >
            <div className="arcade-menu-content max-w-sm w-full mx-auto min-h-full flex flex-col justify-center text-foreground py-8">
              <GameArtwork gameId="merge-tycoon" className="arcade-menu-art" priority />
              <MergeTycoonGlyph className="w-32 h-[76px] mx-auto" />
              <h1 className="text-4xl font-display font-black text-center -mt-2">
                <span className="text-amber-300">Merge</span> <span className="text-orange-500">Tycoon</span>
              </h1>
              <p className="text-sm text-muted-foreground text-center mt-3">
                {isFirstVisit ? t("mergeTycoon.intro") : t("mergeTycoon.tagline")}
              </p>

              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground mt-4">
                <Trophy className="w-4 h-4 text-game-yellow" /> {t("arcade.bestLabel")}: ${best}
              </div>

              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} className="mt-6">
                <Button
                  size="lg"
                  className="w-full bg-orange-500 hover:bg-orange-400 text-foreground font-display font-bold text-base shadow-[0_0_40px_rgba(251,146,60,0.4)]"
                  onClick={startGame}
                >
                  {t("mergeTycoon.start")}
                </Button>
              </motion.div>

              <div className="mt-6 border-t border-amber-400/10 pt-4">
                <ArcadeLeaderboard gameId="merge_tycoon" currentUserId={userId} refreshKey={refreshKey} />
              </div>
            </div>
          </motion.div>
        )}

        {phase === "gameover" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="arcade-menu absolute inset-0 z-30 overflow-y-auto p-5"
            style={{ background: "linear-gradient(180deg, #1a1206 0%, #0b0803 60%)" }}
          >
            <div className="arcade-menu-content max-w-sm w-full mx-auto min-h-full flex flex-col justify-center text-foreground py-8 text-center">
              <motion.div
                className="mx-auto"
                initial={{ scale: 0.5, rotate: -15 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 12 }}
              >
                <MergeTycoonGlyph className="w-24 h-[58px]" />
              </motion.div>
              <h2 className="text-2xl font-display font-bold">{t("mergeTycoon.gameOver")}</h2>
              <div className="text-5xl font-display font-black tabular-nums text-orange-400 mt-1">
                ${finalScore}
              </div>
              {finalScore >= best && finalScore > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center justify-center gap-1.5 text-game-yellow text-sm font-semibold mt-2"
                >
                  <Sparkles className="w-4 h-4" /> {t("arcade.newBest")}
                </motion.div>
              )}
              <div className="flex gap-2 mt-5">
                <motion.div className="flex-1" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}>
                  <Button variant="outline" className="w-full border-border text-foreground" onClick={submitToLeaderboard}>
                    {t("arcade.submitScore")}
                  </Button>
                </motion.div>
                <motion.div className="flex-1" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}>
                  <Button className="w-full bg-orange-500 hover:bg-orange-400 text-foreground font-bold" onClick={startGame}>
                    {t("arcade.retry")}
                  </Button>
                </motion.div>
              </div>
              <div className="mt-5 border-t border-amber-400/10 pt-4">
                <ArcadeLeaderboard gameId="merge_tycoon" currentUserId={userId} refreshKey={refreshKey} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MergeTycoonGame;
