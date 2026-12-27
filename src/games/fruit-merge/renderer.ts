import { getCanvasPalette, canvasAlpha } from "../arcade/palette";
import { GameState } from "./types";
import { DANGER_LINE_RATIO, TIERS } from "./config";

export const TOP_MARGIN = 112;

export function computeContainer(w: number, h: number, topInset = 0) {
  const top = TOP_MARGIN + topInset;
  return { width: w, height: h - top, top };
}

function drawFruit(ctx: CanvasRenderingContext2D, x: number, y: number, tier: number, scale = 1) {
  const p = getCanvasPalette();
  const info = TIERS[tier];
  const r = info.radius * scale;
  ctx.save();
  ctx.translate(x, y);
  ctx.shadowColor = canvasAlpha(p.fruitInk, 0.2);
  ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
  const skin = ctx.createRadialGradient(-r * 0.3, -r * 0.4, 0, 0, 0, r);
  skin.addColorStop(0, info.color); skin.addColorStop(0.7, info.color); skin.addColorStop(1, info.color);
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = canvasAlpha(p.fruitInk, 0.18);
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const shine = ctx.createRadialGradient(-r * 0.35, -r * 0.35, 0, -r * 0.35, -r * 0.35, r * 0.9);
  shine.addColorStop(0, "rgba(255,255,255,0.5)");
  shine.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = shine;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // Leaves and distinct skin patterns reinforce tier identity without changing fruit size.
  if (tier !== 2 && tier < 8) {
    ctx.fillStyle = p.terrainEdge;
    ctx.beginPath(); ctx.ellipse(r * 0.16, -r * 0.8, r * 0.22, r * 0.09, -0.6, 0, Math.PI * 2); ctx.fill();
  }
  if (tier === 1 || tier === 7) {
    ctx.fillStyle = canvasAlpha(p.yellow, 0.6);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      ctx.beginPath(); ctx.ellipse(Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.65, r * 0.035, r * 0.06, a, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (tier >= 8) {
    ctx.strokeStyle = canvasAlpha(p.fruitInk, 0.23); ctx.lineWidth = r * 0.06;
    for (const offset of [-0.5, 0.5]) {
      ctx.beginPath(); ctx.ellipse(offset * r * 0.4, 0, r * 0.22, r * 0.85, 0, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    }
  }
  if (r > 16) {
    ctx.fillStyle = "rgba(0,0,0,0.7)";
    ctx.beginPath();
    ctx.arc(-r * 0.28, -r * 0.05, Math.max(1.5, r * 0.07), 0, Math.PI * 2);
    ctx.arc(r * 0.28, -r * 0.05, Math.max(1.5, r * 0.07), 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.6)";
    ctx.lineWidth = Math.max(1, r * 0.05);
    ctx.beginPath();
    ctx.arc(0, r * 0.12, r * 0.22, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }
  ctx.restore();
}

export function render(ctx: CanvasRenderingContext2D, state: GameState, w: number, h: number, topInset = 0, bestLabel = "BEST", nextLabel = "NEXT") {
  const p = getCanvasPalette();
  const container = computeContainer(w, h, topInset);

  const background = ctx.createLinearGradient(0, 0, 0, h);
  background.addColorStop(0, p.fruitBackground); background.addColorStop(1, p.paper);
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = canvasAlpha(p.terrain, 0.045);
  for (let y = 130; y < h; y += 28) for (let x = 14; x < w; x += 28) {
    ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.save();
  ctx.translate(0, container.top);

  // Danger line
  const dangerY = container.height * DANGER_LINE_RATIO;
  ctx.strokeStyle = state.dangerTimer > 0 ? "rgba(239,68,68,0.7)" : "rgba(251,146,60,0.35)";
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(0, dangerY);
  ctx.lineTo(container.width, dangerY);
  ctx.stroke();
  ctx.setLineDash([]);

  // Container walls
  ctx.strokeStyle = canvasAlpha(p.fruitInk, 0.18);
  ctx.lineWidth = 4;
  ctx.strokeRect(2, -20, container.width - 4, container.height + 20);

  for (const f of state.fruits) {
    const scale = f.justMerged > 0 ? 1 + (f.justMerged / 0.25) * 0.15 : 1;
    drawFruit(ctx, f.x, f.y, f.tier, scale);
  }

  ctx.textAlign = "center";
  for (const ft of state.floatingTexts) {
    ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
    ctx.fillStyle = p.fruitInk;
    ctx.font = "bold 15px sans-serif";
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  // Next-fruit preview + HUD (drawn in screen space, above the container).
  // Score/best sit top-center so they never collide with the Back button
  // (top-left) or the "next" queue preview (top-right).
  ctx.textAlign = "center";
  ctx.font = "bold 26px Space Grotesk, sans-serif";
  ctx.fillStyle = p.fruitInk;
  ctx.fillText(`${state.score}`, w / 2, topInset + 26);
  ctx.font = "11px sans-serif";
  ctx.fillStyle = canvasAlpha(p.fruitInk, 0.6);
  ctx.fillText(`${bestLabel} ${state.best}`, w / 2, topInset + 41);

  const previewY = topInset + 80;
  drawFruit(ctx, w / 2, previewY, state.currentTier, Math.min(1, 24 / TIERS[state.currentTier].radius));
  ctx.textAlign = "left";
  ctx.font = "11px sans-serif";
  ctx.fillStyle = canvasAlpha(p.fruitInk, 0.55);
  ctx.fillText(nextLabel, w - 74, topInset + 30);
  drawFruit(ctx, w - 40, topInset + 50, state.queuedTier, Math.min(0.55, 16 / TIERS[state.queuedTier].radius));
}
