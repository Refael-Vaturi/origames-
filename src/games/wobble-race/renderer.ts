import { getCanvasPalette, canvasAlpha } from "../arcade/palette";
import { GameState } from "./types";
import { COURSE_LENGTH, FLOOR_Y_RATIO, PLAYER_RADIUS } from "./config";

const CAMERA_X_RATIO = 0.32;

export function render(ctx: CanvasRenderingContext2D, state: GameState, w: number, h: number, time: number, topInset = 0) {
  const p = getCanvasPalette();
  const floorY = h * FLOOR_Y_RATIO;
  const camX = state.playerX - w * CAMERA_X_RATIO;
  const toScreenX = (worldX: number) => worldX - camX;

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, p.sky);
  bg.addColorStop(1, p.skyDeep);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Clouds (parallax)
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  for (let i = 0; i < 8; i++) {
    const cx = ((i * 340 - camX * 0.3) % (w + 400)) - 200;
    const cy = 40 + (i % 3) * 30;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 40, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant island skyline and soft sun glow.
  const sun = ctx.createRadialGradient(w * 0.78, h * 0.2, 8, w * 0.78, h * 0.2, h * 0.26);
  sun.addColorStop(0, canvasAlpha(p.yellow, 0.35)); sun.addColorStop(1, canvasAlpha(p.yellow, 0));
  ctx.fillStyle = sun; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = canvasAlpha(p.terrain, 0.22);
  for (let i = 0; i < 10; i++) {
    const x = ((i * 210 - camX * 0.15) % (w + 420) + w + 420) % (w + 420) - 210;
    ctx.beginPath(); ctx.ellipse(x, floorY + 20, 160, 65 + (i % 3) * 22, 0, Math.PI, Math.PI * 2); ctx.fill();
  }

  // Floor with gaps
  ctx.fillStyle = p.terrain;
  let segStart = 0;
  const gaps = state.obstacles.filter((o) => o.type === "gap").sort((a, b) => a.x - b.x);
  for (const gap of gaps) {
    ctx.fillRect(toScreenX(segStart), floorY, toScreenX(gap.x) - toScreenX(segStart), h - floorY);
    segStart = gap.x + gap.width;
  }
  ctx.fillRect(toScreenX(segStart), floorY, toScreenX(COURSE_LENGTH + 200) - toScreenX(segStart), h - floorY);
  // Raised platform lips stop at each gap, rather than painting across holes.
  ctx.fillStyle = p.terrainEdge;
  let lipStart = 0;
  for (const gap of gaps) {
    ctx.fillRect(toScreenX(lipStart), floorY, gap.x - lipStart, 6);
    lipStart = gap.x + gap.width;
  }
  ctx.fillRect(toScreenX(lipStart), floorY, COURSE_LENGTH + 200 - lipStart, 6);
  ctx.fillStyle = canvasAlpha(p.paper, 0.09);
  for (let x = Math.floor(camX / 32) * 32; x < camX + w; x += 32) {
    if (!gaps.some(g => x >= g.x - 8 && x <= g.x + g.width)) ctx.fillRect(toScreenX(x), floorY + 16, 8, 3);
  }

  // Finish line
  const finishSx = toScreenX(COURSE_LENGTH);
  if (finishSx > -40 && finishSx < w + 40) {
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#1e293b" : "#f8fafc";
      ctx.fillRect(finishSx, floorY - i * 18 - 18, 14, 18);
    }
  }

  // Spinners
  for (const o of state.obstacles) {
    if (o.type !== "spinner") continue;
    const sx = toScreenX(o.x);
    if (sx < -140 || sx > w + 140) continue;
    const pivotY = floorY - 70;
    const tipX = sx + Math.cos(o.angle) * o.armLength;
    const tipY = pivotY + Math.sin(o.angle) * o.armLength;
    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(sx - Math.cos(o.angle) * o.armLength, pivotY - Math.sin(o.angle) * o.armLength);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();
    ctx.fillStyle = p.yellow;
    ctx.beginPath();
    ctx.arc(sx, pivotY, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = p.red;
    ctx.beginPath();
    ctx.arc(tipX, tipY, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.3)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Player (wobble blob)
  const px = w * CAMERA_X_RATIO;
  const py = floorY + state.playerY;
  const squish = state.grounded ? 1 + Math.sin(time * 0.012) * 0.06 : 1;
  const stretchY = state.velY < 0 ? 1.2 : state.velY > 400 ? 0.85 : 1;
  const flash = state.invuln > 0 && Math.floor(time / 90) % 2 === 0;

  ctx.save();
  ctx.translate(px, py);
  ctx.scale(1 / stretchY * squish, stretchY * squish);
  ctx.globalAlpha = flash ? 0.4 : 1;
  const grad = ctx.createRadialGradient(-6, -8, 2, 0, 0, PLAYER_RADIUS + 4);
  grad.addColorStop(0, p.yellow);
  grad.addColorStop(1, p.pink);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, PLAYER_RADIUS, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(120,53,15,0.4)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = p.ink;
  ctx.beginPath();
  ctx.arc(-7, -3, 3, 0, Math.PI * 2);
  ctx.arc(7, -3, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 6, 8, 0.1, Math.PI - 0.1);
  ctx.stroke();
  // Cheek highlights and a headband make the runner readable at phone sizes.
  ctx.fillStyle = canvasAlpha(p.paper, 0.35);
  ctx.beginPath(); ctx.ellipse(-PLAYER_RADIUS * 0.38, -PLAYER_RADIUS * 0.45, PLAYER_RADIUS * 0.23, PLAYER_RADIUS * 0.12, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = p.cyan; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, 0, PLAYER_RADIUS * 0.94, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.restore();

  // HUD
  const hudY = topInset + 26;
  ctx.textAlign = "center";
  ctx.font = "bold 20px Space Grotesk, sans-serif";
  ctx.fillStyle = "#fff";
  const pct = Math.min(100, Math.round((state.playerX / COURSE_LENGTH) * 100));
  ctx.fillText(`${pct}%`, w / 2, hudY);

  ctx.textAlign = "right";
  ctx.font = "bold 18px monospace";
  ctx.fillStyle = state.timeLeft <= 10 ? "#fca5a5" : "#fff";
  ctx.fillText(`${Math.max(0, state.timeLeft).toFixed(0)}s`, w - 16, hudY);
}
