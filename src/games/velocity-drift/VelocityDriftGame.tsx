import GameArtwork from "@/components/GameArtwork";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Trophy, Sparkles, ChevronLeft, ChevronRight, Wind, Zap } from "lucide-react";
import { VelocityDriftGlyph } from "./MenuArt";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { playClick } from "@/hooks/useSound";
import { useGameFirstVisit } from "@/hooks/useGameFirstVisit";
import ArcadeLeaderboard from "../arcade/ArcadeLeaderboard";
import { useArcadeScore } from "../arcade/useArcadeScore";
import { toast } from "@/hooks/use-toast";
import { createInitialState, update } from "./engine";
import { render } from "./renderer";
import { GameState, InputState, Phase } from "./types";
import { getSafeAreaInsetPx } from "@/lib/safeArea";

const BEST_KEY = "velocityDriftBest";

const VelocityDriftGame = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();
  const { submitScore, userId } = useArcadeScore("velocity_drift");
  const { isFirstVisit, markSeen } = useGameFirstVisit("velocity-drift");

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<GameState>(createInitialState());
  const inputRef = useRef<InputState>({ steer: 0, drift: false, nitro: false });
  const animFrameRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const prevPhaseRef = useRef<Phase>("menu");
  const safeAreaRef = useRef({ top: 0, bottom: 0 });
  const tRef = useRef(t);
  useEffect(() => { tRef.current = t; }, [t]);

  const [phase, setPhase] = useState<Phase>("menu");
  const [finalScore, setFinalScore] = useState(0);
  const [best, setBest] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [safeArea, setSafeArea] = useState({ top: 0, bottom: 0 });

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
    markSeen();
    const s = createInitialState();
    s.best = best;
    s.phase = "playing";
    stateRef.current = s;
    prevPhaseRef.current = "playing";
    setPhase("playing");
  }, [best, markSeen]);

  // Keyboard input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const inp = inputRef.current;
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") inp.steer = -1;
      else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") inp.steer = 1;
      else if (e.key === " " || e.key === "ArrowDown" || e.key === "s" || e.key === "S") inp.drift = true;
      else if (e.key === "Shift") inp.nitro = true;
      else return;
      e.preventDefault();
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const inp = inputRef.current;
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        if (inp.steer === -1) inp.steer = 0;
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        if (inp.steer === 1) inp.steer = 0;
      } else if (e.key === " " || e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
        inp.drift = false;
      } else if (e.key === "Shift") {
        inp.nitro = false;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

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

    const loop = (time: number) => {
      const dtMs = lastTimeRef.current ? Math.min(time - lastTimeRef.current, 50) : 16;
      lastTimeRef.current = time;
      const s = stateRef.current;

      if (s.phase === "playing") {
        update(s, dtMs / 1000, inputRef.current);
        const phaseAfter = s.phase as Phase;
        if (phaseAfter === "gameover" && prevPhaseRef.current === "playing") {
          setFinalScore(s.score);
          if (s.score > best) {
            setBest(s.score);
            try {
              localStorage.setItem(BEST_KEY, String(s.score));
            } catch {
              /* ignore */
            }
          }
          setPhase("gameover");
        }
        prevPhaseRef.current = phaseAfter;
      }

      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.save();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (s.shakeTimer > 0) {
        ctx.translate((Math.random() - 0.5) * 6 * s.shakeTimer * 4, (Math.random() - 0.5) * 6 * s.shakeTimer * 4);
      }
      render(ctx, s, w, h, time, safeAreaRef.current.top, safeAreaRef.current.bottom, {
        combo: tRef.current("hud.combo"),
        offTrack: tRef.current("velocityDrift.offTrack"),
      });
      ctx.restore();

      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [best]);

  const submitToLeaderboard = async () => {
    if (!user) {
      toast({ title: t("arcade.signInToSubmit") });
      navigate("/auth?redirect=/velocity-drift");
      return;
    }
    const r = await submitScore(finalScore, 1, {});
    if (r.ok) {
      toast({ title: t("arcade.scoreSubmittedToast"), description: `${finalScore} points` });
      setRefreshKey((k) => k + 1);
    } else {
      toast({ title: t("arcade.failedToSubmit"), variant: "destructive" });
    }
  };

  // Touch controls
  const setSteer = (v: -1 | 0 | 1) => {
    inputRef.current.steer = v;
  };
  const setDrift = (v: boolean) => {
    inputRef.current.drift = v;
  };
  const setNitro = (v: boolean) => {
    inputRef.current.nitro = v;
  };

  return (
    <div className="arcade-screen fixed inset-0 bg-background overflow-hidden select-none touch-none">
      <canvas ref={canvasRef} className="absolute inset-0" />

      <div className="arcade-back absolute left-3 z-20" style={{ top: `calc(0.75rem + ${safeArea.top}px)` }}>
        <Button variant="ghost" size="sm" onClick={() => { playClick(); navigate("/"); }} className="text-foreground/80 hover:text-foreground">
          <ArrowLeft className="w-4 h-4 mr-1" /> {t("arcade.back")}
        </Button>
      </div>

      {phase === "playing" && (
        <div
          className="absolute inset-x-0 bottom-0 z-20 flex items-end justify-between p-4 pointer-events-none"
          style={{ paddingBottom: `calc(1rem + ${safeArea.bottom}px)` }}
        >
          <div className="flex gap-2 pointer-events-auto">
            <button
              onPointerDown={() => setSteer(-1)}
              onPointerUp={() => setSteer(0)}
              onPointerLeave={() => setSteer(0)}
              className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur flex items-center justify-center text-foreground active:bg-white/20"
            >
              <ChevronLeft className="w-8 h-8" />
            </button>
            <button
              onPointerDown={() => setSteer(1)}
              onPointerUp={() => setSteer(0)}
              onPointerLeave={() => setSteer(0)}
              className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur flex items-center justify-center text-foreground active:bg-white/20"
            >
              <ChevronRight className="w-8 h-8" />
            </button>
          </div>
          <div className="flex gap-2 pointer-events-auto">
            <button
              onPointerDown={() => setNitro(true)}
              onPointerUp={() => setNitro(false)}
              onPointerLeave={() => setNitro(false)}
              className="w-16 h-16 rounded-2xl bg-cyan-500/20 backdrop-blur flex items-center justify-center text-game-cyan active:bg-cyan-500/30"
            >
              <Zap className="w-7 h-7" />
            </button>
            <button
              onPointerDown={() => setDrift(true)}
              onPointerUp={() => setDrift(false)}
              onPointerLeave={() => setDrift(false)}
              className="w-20 h-16 rounded-2xl bg-rose-500/20 backdrop-blur flex items-center justify-center text-rose-300 active:bg-rose-500/30"
            >
              <Wind className="w-7 h-7" />
            </button>
          </div>
        </div>
      )}

      <AnimatePresence>
        {phase === "menu" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="arcade-menu absolute inset-0 z-30 overflow-y-auto p-5"
            style={{
              background: "#0d0a12",
              backgroundImage:
                "repeating-linear-gradient(115deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 2px, transparent 2px, transparent 26px)",
            }}
          >
            <div className="arcade-menu-content max-w-sm w-full mx-auto min-h-full flex flex-col justify-center text-foreground py-8">
              <GameArtwork gameId="velocity-drift" className="arcade-menu-art" priority />
              <VelocityDriftGlyph className="w-full h-20" />
              <h1
                className="text-4xl font-display font-black italic -mt-1"
                style={{ transform: "skewX(-4deg)" }}
              >
                <span className="text-game-red">Velocity</span>{" "}
                <span className="text-game-cyan">Drift</span>
              </h1>
              <p className="text-sm text-muted-foreground mt-3">
                {isFirstVisit ? t("velocityDrift.intro") : t("velocityDrift.tagline")}
              </p>

              <div className="flex items-center gap-2 text-xs text-muted-foreground mt-4">
                <Trophy className="w-4 h-4 text-game-yellow" /> {t("arcade.bestLabel")}: {best}
              </div>

              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} className="mt-6">
                <Button
                  size="lg"
                  className="w-full font-display font-bold text-base"
                  onClick={startGame}
                >
                  {t("velocityDrift.start")}
                </Button>
              </motion.div>

              <div className="mt-6 border-t border-border pt-4">
                <ArcadeLeaderboard gameId="velocity_drift" currentUserId={userId} refreshKey={refreshKey} />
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
            style={{
              background: "#0d0a12",
              backgroundImage:
                "repeating-linear-gradient(115deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 2px, transparent 2px, transparent 26px)",
            }}
          >
            <div className="arcade-menu-content max-w-sm w-full mx-auto min-h-full flex flex-col justify-center text-foreground py-8 text-center">
              <motion.div
                initial={{ scale: 0.5, rotate: -15 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 12 }}
              >
                <VelocityDriftGlyph className="w-full h-16" />
              </motion.div>
              <h2 className="text-2xl font-display font-bold">{t("velocityDrift.gameOver")}</h2>
              <div className="text-5xl font-display font-black italic tabular-nums text-game-red mt-1">
                {finalScore}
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
                  <Button className="w-full font-display font-bold text-base" onClick={startGame}>
                    {t("arcade.retry")}
                  </Button>
                </motion.div>
              </div>
              <div className="mt-5 border-t border-border pt-4">
                <ArcadeLeaderboard gameId="velocity_drift" currentUserId={userId} refreshKey={refreshKey} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default VelocityDriftGame;
