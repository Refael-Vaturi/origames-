import { act, renderHook } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { useArcadePause } from "@/games/arcade/useArcadePause";

describe("arcade session controls", () => {
  it("pauses input synchronously and resumes the existing run", () => {
    const { result } = renderHook(() => useArcadePause(true));
    act(() => result.current.pause());
    expect(result.current.pausedRef.current).toBe(true);
    expect(result.current.paused).toBe(true);
    act(() => result.current.resume());
    expect(result.current.pausedRef.current).toBe(false);
  });
  it("automatically pauses on tab hide and does not auto-resume", () => {
    const { result } = renderHook(() => useArcadePause(true));
    const descriptor = Object.getOwnPropertyDescriptor(document, "hidden");
    try {
      Object.defineProperty(document, "hidden", { configurable: true, value: true });
      act(() => document.dispatchEvent(new Event("visibilitychange")));
      expect(result.current.paused).toBe(true);
      Object.defineProperty(document, "hidden", { configurable: true, value: false });
      act(() => document.dispatchEvent(new Event("visibilitychange")));
      expect(result.current.paused).toBe(true);
    } finally {
      if (descriptor) Object.defineProperty(document, "hidden", descriptor);
      else Reflect.deleteProperty(document, "hidden");
    }
  });
  it("pauses on focus loss", () => {
    const { result } = renderHook(() => useArcadePause(true));
    act(() => window.dispatchEvent(new Event("blur")));
    expect(result.current.pausedRef.current).toBe(true);
  });
  it("resets pause when the run ends and cannot pause in menus", () => {
    const { result, rerender } = renderHook(({ playing }) => useArcadePause(playing), { initialProps: { playing: true } });
    act(() => result.current.pause());
    rerender({ playing: false });
    act(() => result.current.pause());
    expect(result.current.paused).toBe(false);
  });
  it("uses Escape/P but ignores repeated keys and typing", () => {
    const { result } = renderHook(() => useArcadePause(true));
    act(() => window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyP", repeat: true })));
    expect(result.current.paused).toBe(false);
    const input = document.createElement("input"); document.body.append(input);
    act(() => input.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyP", bubbles: true })));
    expect(result.current.paused).toBe(false);
    input.remove();
    act(() => window.dispatchEvent(new KeyboardEvent("keydown", { code: "Escape" })));
    expect(result.current.paused).toBe(true);
    act(() => window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyP" })));
    expect(result.current.paused).toBe(false);
  });
});
