import GameArtwork from "@/components/GameArtwork";
import { useCallback, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Flame, Trophy, Delete, CornerDownLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { playClick, playSuccess, playError, playPop } from "@/hooks/useSound";
import { useGameFirstVisit } from "@/hooks/useGameFirstVisit";
import ArcadeLeaderboard from "../arcade/ArcadeLeaderboard";
import { useArcadeScore } from "../arcade/useArcadeScore";
import { toast } from "@/hooks/use-toast";
import { MAX_GUESSES, getKeyboardLayout, getLetterPattern, getWordLength } from "./words";
import { WordLadderGlyph } from "./MenuArt";
import {
  DailyRecord,
  LetterStatus,
  evaluateGuess,
  isValidGuess,
  loadStreak,
  loadTodayRecord,
  pickDailyWord,
  saveTodayRecord,
  scoreForRecord,
  todayKey,
} from "./logic";

const STATUS_BG: Record<LetterStatus, string> = {
  correct: "bg-primary text-primary-foreground border-primary",
  present: "bg-game-yellow text-primary-foreground border-game-yellow",
  absent: "bg-muted text-muted-foreground border-muted",
};

const WordLadderGame = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t, tf, language } = useLanguage();
  const { submitScore, userId } = useArcadeScore("word_ladder");
  const { isFirstVisit, markSeen } = useGameFirstVisit("word-ladder");

  const dateKey = useMemo(() => todayKey(), []);
  const answer = useMemo(() => pickDailyWord(language, dateKey), [language, dateKey]);
  const wordLength = useMemo(() => getWordLength(language), [language]);
  const keyRows = useMemo(() => getKeyboardLayout(language), [language]);

  const [guesses, setGuesses] = useState<string[]>([]);
  const [results, setResults] = useState<LetterStatus[][]>([]);
  const [current, setCurrent] = useState("");
  const [finished, setFinished] = useState(false);
  const [won, setWon] = useState(false);
  const [shake, setShake] = useState(false);
  const [streak, setStreak] = useState(loadStreak());
  const [refreshKey, setRefreshKey] = useState(0);
  const [showIntro, setShowIntro] = useState(isFirstVisit);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const record = loadTodayRecord(language, dateKey);
    if (record && record.finished) {
      setGuesses(record.guesses);
      setResults(record.results);
      setFinished(true);
      setWon(record.won);
    } else {
      setGuesses([]);
      setResults([]);
      setFinished(false);
      setWon(false);
    }
    setCurrent("");
  }, [language, dateKey]);

  const keyStatus = useMemo(() => {
    const map: Record<string, LetterStatus> = {};
    results.forEach((row, i) => {
      const g = guesses[i];
      row.forEach((status, j) => {
        const letter = g[j];
        const existing = map[letter];
        if (!existing || (existing !== "correct" && status === "correct") || (existing === "absent" && status === "present")) {
          map[letter] = status;
        }
      });
    });
    return map;
  }, [guesses, results]);

  const submitGuess = useCallback(() => {
    if (finished) return;
    if (!isValidGuess(current, language)) {
      setShake(true);
      playError();
      setTimeout(() => setShake(false), 400);
      return;
    }
    const evalResult = evaluateGuess(current, answer);
    const newGuesses = [...guesses, current];
    const newResults = [...results, evalResult];
    setGuesses(newGuesses);
    setResults(newResults);
    setCurrent("");

    const isWin = current === answer;
    const isDone = isWin || newGuesses.length >= MAX_GUESSES;
    if (isWin) playSuccess();
    else playPop();

    if (isDone) {
      setFinished(true);
      setWon(isWin);
      const record: DailyRecord = { dateKey, guesses: newGuesses, results: newResults, won: isWin, finished: true };
      saveTodayRecord(record, language);
      setStreak(loadStreak());
    }
  }, [answer, current, dateKey, finished, guesses, results, language]);

  const handleKey = useCallback(
    (key: string) => {
      if (finished) return;
      if (key === "ENTER") {
        submitGuess();
      } else if (key === "BACK") {
        setCurrent((c) => c.slice(0, -1));
      } else if (current.length < wordLength) {
        playClick();
        setCurrent((c) => c + key);
      }
    },
    [current.length, finished, submitGuess, wordLength],
  );

  useEffect(() => {
    const pattern = getLetterPattern(language);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter") handleKey("ENTER");
      else if (e.key === "Backspace") handleKey("BACK");
      else if (pattern.test(e.key)) handleKey(e.key.toUpperCase());
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleKey, language]);

  const finalScore = finished ? scoreForRecord({ dateKey, guesses, results, won, finished }) : 0;

  const submitToLeaderboard = async () => {
    if (!user) {
      toast({ title: t("arcade.signInToSubmit") });
      navigate("/auth?redirect=/word-ladder");
      return;
    }
    const r = await submitScore(finalScore, 1, { won, guesses: guesses.length });
    if (r.ok) {
      setSubmitted(true);
      toast({ title: t("arcade.scoreSubmittedToast"), description: `${finalScore} points` });
      setRefreshKey((k) => k + 1);
    } else {
      toast({ title: t("arcade.failedToSubmit"), variant: "destructive" });
    }
  };

  const rows = Array.from({ length: MAX_GUESSES }, (_, i) => {
    if (i < guesses.length) return { letters: guesses[i].split(""), status: results[i] };
    if (i === guesses.length && !finished) return { letters: current.padEnd(wordLength, " ").split(""), status: null };
    return { letters: Array(wordLength).fill(""), status: null };
  });

  return (
    <div className="arcade-page min-h-screen bg-background flex flex-col items-center">
      <div className="w-full max-w-sm flex flex-col items-center px-4 pt-4 pb-8" style={{ paddingBottom: "calc(2rem + env(safe-area-inset-bottom))" }}>
        <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-6">
          <Button variant="ghost" size="sm" onClick={() => { playClick(); navigate("/"); }}>
            <ArrowLeft className="w-4 h-4 mr-1" /> {t("arcade.back")}
          </Button>
          <GameArtwork gameId="word-ladder" className="arcade-header-art" /><h1 className="font-display font-bold text-foreground">Word Ladder</h1>
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <Flame className={`w-4 h-4 ${streak.streak > 0 ? "text-orange-500" : ""}`} />
            {streak.streak}
          </div>
        </div>

        <motion.div
          className="grid w-full max-w-80 grid-rows-6 gap-1.5 mb-5"
          animate={shake ? { x: [0, -8, 8, -8, 8, 0] } : {}}
          transition={{ duration: 0.35 }}
        >
          {rows.map((row, i) => (
            <div key={i} className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${wordLength}, minmax(0, 1fr))` }}>
              {row.letters.map((letter, j) => (
                <div
                  key={j}
                  className={`w-full aspect-square flex items-center justify-center rounded-md border-2 font-display font-bold text-xl uppercase ${
                    row.status ? STATUS_BG[row.status[j]] : letter.trim() ? "border-foreground/40 text-foreground" : "border-border text-foreground"
                  }`}
                >
                  {letter.trim()}
                </div>
              ))}
            </div>
          ))}
        </motion.div>

        {!finished && (
          <div className="w-full space-y-1.5">
            {keyRows.map((row, i) => (
              <div key={i} className="flex justify-center gap-1">
                {row.map((key) => {
                  const status = keyStatus[key];
                  const isSpecial = key === "ENTER" || key === "BACK";
                  return (
                    <Button
                      variant="ghost"
                      aria-label={key === "BACK" ? t("portal.clearSearch") : key === "ENTER" ? t("wordLadder.start") : key}
                      key={key}
                      onClick={() => handleKey(key)}
                      className={`h-11 min-w-0 flex-1 px-0 rounded-md font-display font-semibold text-xs flex items-center justify-center active:scale-95 transition ${
                        isSpecial ? "flex-[1.4] bg-muted text-foreground" : ""
                      } ${!isSpecial && status ? STATUS_BG[status] : !isSpecial ? "bg-card border border-border text-foreground" : ""}`}
                    >
                      {key === "BACK" ? <Delete className="w-4 h-4" /> : key === "ENTER" ? <CornerDownLeft className="w-4 h-4" /> : key}
                    </Button>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        <AnimatePresence>
          {finished && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full mt-2 space-y-4 text-center"
            >
              <h2 className="font-display font-bold text-xl">
                {won ? t("wordLadder.niceOne") : tf("wordLadder.theWordWas", { word: answer })}
              </h2>
              <div className="text-3xl font-black tabular-nums text-primary">{finalScore}</div>
              <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-orange-500" /> {t("wordLadder.streak")} {streak.streak}
                </span>
                <span className="flex items-center gap-1">
                  <Trophy className="w-3.5 h-3.5 text-amber-500" /> {t("arcade.bestLabel")} {streak.best}
                </span>
              </div>
              <Button
                className="w-full"
                onClick={submitToLeaderboard}
                disabled={submitted}
              >
                {submitted ? t("arcade.submitted") : t("arcade.submitScore")}
              </Button>
              <ArcadeLeaderboard gameId="word_ladder" currentUserId={userId} refreshKey={refreshKey} />
              <p className="text-xs text-muted-foreground">{t("wordLadder.comeBackTomorrow")}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {showIntro && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          >
            <div className="max-w-sm w-full text-center text-foreground space-y-5">
              <WordLadderGlyph />
              <h1 className="text-2xl font-display font-bold">Word Ladder</h1>
              <p className="text-sm text-muted-foreground">{t("wordLadder.intro")}</p>
              <Button
                size="lg"
                className="w-full font-bold"
                onClick={() => {
                  playClick();
                  markSeen();
                  setShowIntro(false);
                }}
              >
                {t("wordLadder.start")}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default WordLadderGame;
