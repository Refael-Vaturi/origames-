import { Pause, Play, RotateCcw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useLanguage } from "@/contexts/LanguageContext";

type Props = {
  playing: boolean; paused: boolean; onPause: () => void; onResume: () => void;
  onRestart: () => void; onExit: () => void; bottomInset: number;
};
export default function ArcadePauseControls({ playing, paused, onPause, onResume, onRestart, onExit, bottomInset }: Props) {
  const { t, dir } = useLanguage();
  if (!playing) return null;
  return <>
    <Button size="icon" variant="outline" onClick={onPause} aria-label={t("arcade.pause")}
      className="absolute end-3 z-40 h-12 w-12 rounded-2xl border-border bg-card/90 shadow-lg"
      style={{ bottom: `calc(1rem + ${bottomInset}px)` }}><Pause className="h-5 w-5" /></Button>
    <Dialog open={paused} onOpenChange={open => { if (!open) onResume(); }}>
      <DialogContent dir={dir} className="w-[calc(100%-2rem)] max-w-sm rounded-2xl border-border bg-card [&>button]:hidden"
        onPointerDownOutside={event => event.preventDefault()}
        onEscapeKeyDown={event => { event.preventDefault(); onResume(); }}>
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Pause /></div>
        <DialogTitle className="text-center text-2xl font-display">{t("arcade.paused")}</DialogTitle>
        <DialogDescription className="text-center">{t("arcade.pauseHint")}</DialogDescription>
        <Button size="lg" onClick={onResume} className="w-full gap-2"><Play className="h-4 w-4" />{t("arcade.resume")}</Button>
        <Button size="lg" variant="outline" onClick={onRestart} className="w-full gap-2"><RotateCcw className="h-4 w-4" />{t("arcade.restart")}</Button>
        <Button variant="ghost" onClick={onExit} className="w-full gap-2"><Home className="h-4 w-4" />{t("arcade.back")}</Button>
      </DialogContent>
    </Dialog>
  </>;
}
