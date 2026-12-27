import { useCallback, useEffect, useRef, useState } from "react";

/** Pause is a session control, not a new engine phase. Keep input and updates in sync. */
export function useArcadePause(playing: boolean) {
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const change = useCallback((value: boolean) => {
    pausedRef.current = value;
    setPaused(value);
  }, []);
  const resume = useCallback(() => change(false), [change]);
  const pause = useCallback(() => { if (playing) change(true); }, [playing, change]);

  useEffect(() => {
    if (!playing) { change(false); return; }
    const onHidden = () => { if (document.hidden) change(true); };
    const onBlur = () => change(true);
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
      if (target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      if (event.code === "Escape" || event.code === "KeyP") {
        event.preventDefault();
        change(!pausedRef.current);
      }
    };
    onHidden();
    document.addEventListener("visibilitychange", onHidden);
    window.addEventListener("blur", onBlur);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("visibilitychange", onHidden);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("keydown", onKey);
    };
  }, [playing, change]);

  return { paused, pausedRef, pause, resume };
}
