export interface CanvasPalette {
  background: string; card: string; muted: string; foreground: string; primary: string;
  cyan: string; pink: string; yellow: string; red: string; border: string;
  ink: string; paper: string; sky: string; skyDeep: string; terrain: string; terrainEdge: string;
  water: string; fruitBackground: string; fruitInk: string;
}
const roles: Record<keyof CanvasPalette, string> = {
  background:'background',card:'card',muted:'muted',foreground:'foreground',primary:'primary',cyan:'game-cyan',pink:'game-pink',yellow:'game-yellow',red:'game-red',border:'border',
  ink:'arcade-ink',paper:'arcade-paper',sky:'arcade-sky',skyDeep:'arcade-sky-deep',terrain:'arcade-terrain',terrainEdge:'arcade-terrain-edge',water:'arcade-water',fruitBackground:'arcade-fruit-background',fruitInk:'arcade-fruit-ink',
};
let palette: CanvasPalette | undefined;
let refreshed = -Infinity;
/** Resolve semantic canvas colors at most once per second, never per draw call. */
export function getCanvasPalette(): CanvasPalette {
  const now=performance.now();
  if(palette && now-refreshed<1000) return palette;
  const css=getComputedStyle(document.documentElement);
  palette=Object.fromEntries(Object.entries(roles).map(([key,role])=>[key,`hsl(${css.getPropertyValue(`--${role}`).trim()})`])) as unknown as CanvasPalette;
  refreshed=now;
  return palette;
}
export function canvasAlpha(color: string, opacity: number) { return color.replace(')', ` / ${opacity})`); }
