import { getMagicShotDef } from '../data/magicShots.ts';
import type {
  BallEntity,
  FloatingText,
  GameMode,
  Particle,
  PlayerAnimState,
  PlayerEntity,
  StageConfig,
  SuperBanner,
} from '../types.ts';
import { getPlayerSprite } from './pixelSprites.ts';

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

export const COURT = {
  centerX: 640,
  innerLeftMinX: 205,
  innerLeftMaxX: 626,
  innerRightMinX: 654,
  innerRightMaxX: 1075,
  innerMinY: 302,
  innerMaxY: 622,

  outerTopYMin: 256,
  outerTopYMax: 288,
  outerBottomYMin: 636,
  outerBottomYMax: 672,
  outerBackLeftMinX: 88,
  outerBackLeftMaxX: 185,
  outerBackRightMinX: 1095,
  outerBackRightMaxX: 1192,

  brawlMinX: 140,
  brawlMaxX: 1140,
  brawlMinY: 278,
  brawlMaxY: 654,
};

export interface CameraState {
  x: number;
  zoom: number;
  targetX: number;
  targetZoom: number;
  shakeTimer: number;
  shakeMag: number;
  crowdCheerTimer: number;
  hitFlashTimer: number;
}

export function createCameraState(): CameraState {
  return {
    x: 0,
    zoom: 1,
    targetX: 0,
    targetZoom: 1,
    shakeTimer: 0,
    shakeMag: 0,
    crowdCheerTimer: 0,
    hitFlashTimer: 0,
  };
}

export function renderMatchFrame(
  ctx: CanvasRenderingContext2D,
  stage: StageConfig,
  mode: GameMode,
  players: PlayerEntity[],
  ball: BallEntity,
  particles: Particle[],
  floatingTexts: FloatingText[],
  banner: SuperBanner | null,
  cam: CameraState,
  elapsedSec: number,
  activeLeftUid: string | null,
  activeRightUid: string | null,
  hasHumanRight: boolean
): void {
  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // Apply Camera micro-pan, zoom, and impact shake
  let shakeX = 0;
  let shakeY = 0;
  if (cam.shakeTimer > 0) {
    const power = cam.shakeMag * Math.min(1, cam.shakeTimer * 4);
    shakeX = (Math.random() - 0.5) * 2 * power;
    shakeY = (Math.random() - 0.5) * 2 * power;
  }

  ctx.translate(CANVAS_W / 2 + shakeX, CANVAS_H / 2 + shakeY);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-CANVAS_W / 2 - cam.x, -CANVAS_H / 2);

  // 1. Sky & Arena Horizon (Overdrawn by 100px each side for safe zoom/shake)
  drawStageBackdrop(ctx, stage, cam, elapsedSec);

  // 2. Court Surface & Markings
  drawCourtFloor(ctx, stage, mode, elapsedSec);

  // 3. Collect all depth-sorted entities (players + ball)
  const renderList: Array<{ y: number; draw: () => void }> = [];

  for (const p of players) {
    if (p.eliminated) continue;
    renderList.push({
      y: p.y,
      draw: () =>
        drawPlayer(
          ctx,
          p,
          elapsedSec,
          p.uid === activeLeftUid,
          p.uid === activeRightUid,
          hasHumanRight
        ),
    });
  }

  renderList.push({
    y: ball.y + 1,
    draw: () => drawBall(ctx, ball, elapsedSec),
  });

  renderList.sort((a, b) => a.y - b.y);
  for (const item of renderList) {
    item.draw();
  }

  // 4. Particles (Dust, Mud, Sparks, Ice, Lightning)
  drawParticles(ctx, particles);

  // 5. Floating World Texts (NICE CATCH!, AIR COMBO!, -24!)
  drawFloatingTexts(ctx, floatingTexts);

  ctx.restore();

  // 6. Screen-space Hit Impact Flash
  if (cam.hitFlashTimer > 0) {
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.45, cam.hitFlashTimer * 3.5)})`;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }

  // 7. Super Shot Cut-in Banner (screen-space)
  if (banner && banner.timer > 0) {
    drawSuperBanner(ctx, banner);
  }
}

function drawStageBackdrop(
  ctx: CanvasRenderingContext2D,
  stage: StageConfig,
  cam: CameraState,
  elapsedSec: number
): void {
  const skyGrad = ctx.createLinearGradient(0, -80, 0, 255);
  skyGrad.addColorStop(0, stage.skyTop);
  skyGrad.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(-100, -80, CANVAS_W + 200, 340);

  // Thematic Pixel Landmarks per stage terrain
  if (stage.terrain === 'ice') {
    // Shimmering Aurora Borealis waves
    for (let i = 0; i < 6; i++) {
      const waveY = 36 + Math.sin(elapsedSec * 1.4 + i * 0.9) * 14;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.22)' : 'rgba(52, 211, 153, 0.18)';
      ctx.fillRect(-40 + i * 220, waveY, 260, 48);
    }
    // Snowy jagged peaks
    ctx.fillStyle = '#0f3554';
    for (let x = -60; x < 1340; x += 140) {
      ctx.beginPath();
      ctx.moveTo(x, 190);
      ctx.lineTo(x + 70, 82 + ((x * 13) % 36));
      ctx.lineTo(x + 140, 190);
      ctx.fill();
    }
  } else if (stage.terrain === 'wood') {
    // Japanese school gym high windows & wall panels
    ctx.fillStyle = '#3b2419';
    ctx.fillRect(-100, 10, CANVAS_W + 200, 185);
    for (let x = 20; x < 1260; x += 160) {
      ctx.fillStyle = '#93c5fd';
      ctx.fillRect(x, 26, 96, 62);
      ctx.fillStyle = '#3b2419';
      ctx.fillRect(x + 46, 26, 4, 62);
      ctx.fillRect(x, 55, 96, 4);
    }
    // School pennant banner
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(480, 18, 320, 46);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.strokeRect(482, 20, 316, 42);
    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 20px "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('必勝！熱血高校躲避球部', 640, 49);
  } else if (stage.terrain === 'dirt') {
    // Sunset river bridge & glowing sun
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.arc(640, 125, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#431407';
    ctx.fillRect(-100, 132, CANVAS_W + 200, 8);
    for (let x = -40; x < 1320; x += 110) {
      ctx.fillRect(x, 106, 8, 32);
    }
  } else if (stage.terrain === 'grass') {
    // Big Ben silhouette + drifting fog
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(980, 12, 62, 180);
    ctx.beginPath();
    ctx.moveTo(975, 12);
    ctx.lineTo(1011, -30);
    ctx.lineTo(1047, 12);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(994, 34, 34, 34);
    ctx.fillStyle = 'rgba(203, 213, 225, 0.14)';
    ctx.fillRect(-80 + ((elapsedSec * 22) % 160), 120, 460, 26);
  } else if (stage.terrain === 'sandstone') {
    // Taj Mahal dome silhouettes
    ctx.fillStyle = '#7c2d12';
    ctx.beginPath();
    ctx.arc(640, 120, 56, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(584, 120, 112, 70);
    ctx.fillRect(490, 62, 16, 128);
    ctx.fillRect(774, 62, 16, 128);
  } else if (stage.terrain === 'stone') {
    // Red Chinese lanterns hanging across courtyard
    for (let x = 90; x < 1200; x += 180) {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x - 18, 28, 36, 42);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x - 10, 22, 20, 6);
      ctx.fillRect(x - 10, 70, 20, 6);
    }
  } else if (stage.terrain === 'snow') {
    // Red square spires & drifting snowflakes
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(590, 20, 100, 170);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(628, 12, 24, 24);
    ctx.fillStyle = 'rgba(241, 245, 249, 0.65)';
    for (let i = 0; i < 24; i++) {
      const sx = ((i * 97 + elapsedSec * 36) % 1320) - 20;
      const sy = ((i * 53 + elapsedSec * 62) % 210) - 20;
      ctx.fillRect(sx, sy, 4, 4);
    }
  } else if (stage.terrain === 'mud') {
    // Savanna acacia tree silhouettes
    ctx.fillStyle = '#1f2918';
    ctx.fillRect(140, 88, 18, 100);
    ctx.fillRect(88, 72, 122, 18);
    ctx.fillRect(1080, 96, 18, 92);
    ctx.fillRect(1030, 80, 118, 16);
  } else if (stage.terrain === 'neon') {
    // NYC skyscrapers with lit pixel windows
    const heights = [140, 95, 165, 120, 155, 88, 172, 130, 148, 108];
    heights.forEach((h, idx) => {
      const bx = idx * 135 - 20;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(bx, 190 - h, 110, h);
      ctx.fillStyle = idx % 2 === 0 ? '#38bdf8' : '#fbbf24';
      for (let wy = 198 - h; wy < 175; wy += 18) {
        for (let wx = bx + 12; wx < bx + 95; wx += 22) {
          if ((wx + wy) % 3 !== 0) ctx.fillRect(wx, wy, 8, 8);
        }
      }
    });
  } else if (stage.terrain === 'lava') {
    // Underworld crimson pillars & pulsing magma
    for (let x = 60; x < 1260; x += 220) {
      ctx.fillStyle = '#18181b';
      ctx.fillRect(x, 0, 48, 190);
      ctx.fillStyle = '#e11d48';
      ctx.fillRect(x + 18, 0, 12, 190);
    }
    const pulse = 0.25 + 0.15 * Math.sin(elapsedSec * 4);
    ctx.fillStyle = `rgba(244, 63, 94, ${pulse})`;
    ctx.fillRect(-100, 130, CANVAS_W + 200, 65);
  }

  // Crowd Stands Wall (y: 162 .. 244)
  ctx.fillStyle = stage.crowdBg;
  ctx.fillRect(-100, 162, CANVAS_W + 200, 86);
  ctx.fillStyle = stage.accentColor;
  ctx.fillRect(-100, 238, CANVAS_W + 200, 8);

  // Cheering 16-bit Pixel Spectators
  const cheering = cam.crowdCheerTimer > 0;
  for (let i = 0; i < 36; i++) {
    const sx = 24 + i * 35;
    const hop = cheering
      ? Math.abs(Math.sin(elapsedSec * 18 + i)) * 9
      : Math.sin(elapsedSec * 2.5 + i * 1.3) * 1.5;
    const sy = 196 - hop;
    const jacketColors = ['#e63946', '#3b82f6', '#eab308', '#22c55e', '#f8fafc', '#f97316'];
    ctx.fillStyle = jacketColors[i % jacketColors.length];
    ctx.fillRect(sx, sy + 12, 16, 18);
    ctx.fillStyle = '#f3c59c';
    ctx.fillRect(sx + 2, sy, 12, 12);
    ctx.fillStyle = '#18181b';
    ctx.fillRect(sx + 2, sy - 2, 12, 4);
    if (cheering && i % 2 === 0) {
      // Raised cheering arms
      ctx.fillStyle = '#f3c59c';
      ctx.fillRect(sx - 3, sy + 4, 4, 9);
      ctx.fillRect(sx + 15, sy + 4, 4, 9);
    }
  }
}

function drawCourtFloor(
  ctx: CanvasRenderingContext2D,
  stage: StageConfig,
  mode: GameMode,
  elapsedSec: number
): void {
  // Apron surround
  ctx.fillStyle = '#18181b';
  ctx.fillRect(-100, 246, CANVAS_W + 200, 560);

  // Outer perimeter ground apron
  ctx.fillStyle = stage.floorSecondary;
  ctx.fillRect(46, 250, 1188, 444);

  // Main inner court planks / tiles
  ctx.fillStyle = stage.floorPrimary;
  ctx.fillRect(200, 294, 880, 338);

  // Subtle floor texture strips
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  for (let y = 294; y < 632; y += 28) {
    ctx.fillRect(200, y, 880, 2);
  }

  // Terrain-specific surface details
  if (stage.terrain === 'ice') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    for (let i = 0; i < 8; i++) {
      const gx = 240 + ((i * 113) % 780);
      const gy = 315 + ((i * 71) % 280);
      ctx.fillRect(gx, gy, 44, 4);
      ctx.fillRect(gx + 16, gy + 8, 22, 3);
    }
  } else if (stage.terrain === 'mud') {
    ctx.fillStyle = 'rgba(42, 26, 12, 0.5)';
    const puddles = [
      [290, 360, 96, 38],
      [480, 510, 110, 44],
      [740, 390, 120, 40],
      [900, 540, 95, 36],
    ];
    for (const [px, py, pw, ph] of puddles) {
      ctx.beginPath();
      ctx.ellipse(px, py, pw / 2, ph / 2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage.terrain === 'lava') {
    const glow = 0.2 + 0.1 * Math.sin(elapsedSec * 5);
    ctx.strokeStyle = `rgba(244, 63, 94, ${glow})`;
    ctx.lineWidth = 3;
    ctx.strokeRect(202, 296, 876, 334);
  }

  // Court Chalk Lines
  ctx.strokeStyle = stage.lineColor;
  ctx.lineWidth = 4;

  if (mode === 'club_brawl') {
    // 6-Player Club Brawl: open arena boundary only, no center divide!
    ctx.strokeRect(130, 270, 1020, 396);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.setLineDash([14, 12]);
    ctx.beginPath();
    ctx.arc(640, 468, 92, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  } else {
    // Standard 3-inner / 3-outer Dodgeball court
    ctx.strokeRect(200, 294, 880, 338);
    // Center line
    ctx.beginPath();
    ctx.moveTo(640, 294);
    ctx.lineTo(640, 632);
    ctx.stroke();

    // Center jump-ball circle
    ctx.beginPath();
    ctx.arc(640, 463, 46, 0, Math.PI * 2);
    ctx.stroke();

    // Outer perimeter outer-field lines (subtle dashed)
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 8]);
    ctx.strokeRect(72, 252, 1136, 434);
    ctx.restore();
  }
}

function resolvePlayerAnim(p: PlayerEntity, elapsedSec: number): PlayerAnimState {
  if (!p.alive) return 'angel';
  if (p.squashedTimer > 0) return 'squashed';
  if (p.hitStunTimer > 0) return p.z > 24 ? 'tumble' : 'hit_bulge';
  if (p.throwWindupTimer > 0) return 'throw_windup';
  if (p.throwReleaseTimer > 0) return 'throw_release';
  if (p.catchSkidTimer > 0 || p.catchTimer > 0) return 'catch_skid';
  if (p.duckTimer > 0) return 'duck';
  if (p.z > 4) return 'jump';

  const speed = Math.hypot(p.vx, p.vy);
  if (speed > 26) {
    return Math.floor(p.animTimer * 12) % 2 === 0 ? 'run1' : 'run2';
  }
  if (p.hp <= p.maxHp * 0.3 && !p.isOuter) {
    return Math.floor(elapsedSec * 3.5) % 2 === 0 ? 'pant' : 'idle';
  }
  return 'idle';
}

function drawPlayer(
  ctx: CanvasRenderingContext2D,
  p: PlayerEntity,
  elapsedSec: number,
  isP1Controlled: boolean,
  isP2Controlled: boolean,
  hasHumanRight: boolean
): void {
  const anim = resolvePlayerAnim(p, elapsedSec);

  // 1. Ground shadow
  const shadowScale = Math.max(0.4, 1 - p.z / 240);
  ctx.fillStyle = p.alive ? 'rgba(0, 0, 0, 0.36)' : 'rgba(255, 255, 255, 0.16)';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 4, 22 * shadowScale, 8 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Controller Ground Halo Ring (1P / 2P)
  if (p.alive && (isP1Controlled || (isP2Controlled && hasHumanRight))) {
    const ringColor = isP1Controlled ? '#ffb703' : '#38bdf8';
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 4, 26, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 3. Sweet Spot Spark Aura (Ground 5-8 steps = Gold, Air Apex = Cyan/White)
  if (p.alive && (p.isGroundSweetSpot || p.isAirSweetSpot)) {
    const auraColor = p.isAirSweetSpot ? '#38bdf8' : '#ffb703';
    const pulse = 36 + Math.sin(elapsedSec * 38) * 6;
    ctx.save();
    ctx.strokeStyle = auraColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(p.x, p.y - p.z - 38, pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 4. Pixel Sprite
  const sprite = getPlayerSprite(
    p.def,
    p.teamColorMain,
    p.teamColorTrim,
    p.teamPantsColor,
    anim,
    p.frozenTimer > 0,
    p.flashTimer > 0
  );

  const scale = 2.9;
  const drawW = sprite.width * scale;
  const drawH = sprite.height * scale;

  const yPos = p.y - p.z - (p.alive ? 0 : p.angelYOffset);

  ctx.save();
  ctx.translate(p.x, yPos);

  if (!p.alive) {
    ctx.globalAlpha = Math.max(0.15, 1 - p.angelYOffset / 280);
  } else if (p.invulnTimer > 0 && Math.floor(elapsedSec * 24) % 2 === 0) {
    ctx.globalAlpha = 0.6;
  }

  if (anim === 'tumble') {
    ctx.translate(0, -drawH * 0.45);
    ctx.rotate(elapsedSec * 16 * p.facing);
    ctx.translate(0, drawH * 0.45);
  }

  ctx.scale(p.facing, 1);
  ctx.drawImage(sprite, -drawW / 2, -drawH + 8, drawW, drawH);
  ctx.restore();

  // 5. Status badge above head (1P / 2P / Frozen / Sweet Spot Hint)
  if (p.alive) {
    const headTopY = yPos - drawH + 2;
    if (isP1Controlled || (isP2Controlled && hasHumanRight)) {
      const label = isP1Controlled ? '1P' : '2P';
      const badgeColor = isP1Controlled ? '#e63946' : '#0284c7';
      ctx.fillStyle = badgeColor;
      ctx.fillRect(p.x - 15, headTopY - 24, 30, 16);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(p.x - 15, headTopY - 24, 30, 16);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, p.x, headTopY - 12);
    }

    // Mini overhead HP bar for inner fielders (or brawl players)
    if (!p.isOuter) {
      const ratio = Math.max(0, p.hp / p.maxHp);
      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      ctx.fillRect(p.x - 21, headTopY - 6, 42, 6);
      ctx.fillStyle = ratio > 0.5 ? '#22c55e' : ratio > 0.25 ? '#eab308' : '#ef4444';
      ctx.fillRect(p.x - 20, headTopY - 5, 40 * ratio, 4);
    }

    if (p.isGroundSweetSpot || p.isAirSweetSpot) {
      ctx.fillStyle = p.isAirSweetSpot ? '#38bdf8' : '#ffb703';
      ctx.font = 'bold 13px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('★魔球!!', p.x, headTopY - 28);
    }
  }
}

function drawBall(ctx: CanvasRenderingContext2D, ball: BallEntity, elapsedSec: number): void {
  // Phantom Vanish alpha check
  let ballAlpha = 1;
  if (ball.isSuper && ball.magicId === 'phantom_vanish' && ball.state === 'thrown') {
    if (ball.age > 0.14 && ball.age < 0.42) {
      ballAlpha = 0.08;
    }
  }

  // Ground shadow
  const shadowScale = Math.max(0.35, 1 - ball.z / 260);
  ctx.fillStyle = `rgba(0, 0, 0, ${0.38 * ballAlpha})`;
  ctx.beginPath();
  ctx.ellipse(ball.x, ball.y + 4, 15 * shadowScale, 6 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  const bx = ball.x;
  const by = ball.y - ball.z - 14;

  // Motion trail
  for (const t of ball.trail) {
    ctx.save();
    ctx.globalAlpha = t.alpha * 0.55 * ballAlpha;
    ctx.fillStyle = t.color;
    ctx.beginPath();
    ctx.arc(t.x, t.y - t.z - 14, 12 * t.scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Mirage triple fake balls!
  if (ball.isSuper && ball.magicId === 'mirage_triple' && ball.state === 'thrown') {
    const spread = Math.min(48, ball.age * 160);
    for (const dy of [-spread, spread]) {
      ctx.save();
      ctx.globalAlpha = 0.72;
      drawSingleBallGraphic(ctx, bx, by + dy, ball, elapsedSec);
      ctx.restore();
    }
  }

  ctx.save();
  ctx.globalAlpha = ballAlpha;
  drawSingleBallGraphic(ctx, bx, by, ball, elapsedSec);
  ctx.restore();
}

function drawSingleBallGraphic(
  ctx: CanvasRenderingContext2D,
  bx: number,
  by: number,
  ball: BallEntity,
  elapsedSec: number
): void {
  const def = ball.isSuper && ball.magicId ? getMagicShotDef(ball.magicId) : null;

  ctx.save();
  ctx.translate(bx, by);

  if (def) {
    // Super glow halo
    ctx.fillStyle = def.glowColor;
    ctx.beginPath();
    ctx.arc(0, 0, 22 + Math.sin(elapsedSec * 40) * 3, 0, Math.PI * 2);
    ctx.fill();

    if (def.shape === 'compressed') {
      // Classic Kunio compressed pancake oval!
      ctx.scale(1.55, 0.52);
    } else if (def.shape === 'lightning') {
      ctx.rotate(elapsedSec * 25);
      ctx.strokeStyle = def.secondaryColor;
      ctx.lineWidth = 3;
      ctx.strokeRect(-15, -15, 30, 30);
    } else if (def.shape === 'vortex') {
      ctx.rotate(elapsedSec * 20);
    }

    ctx.fillStyle = def.primaryColor;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = def.secondaryColor;
    ctx.beginPath();
    ctx.arc(-4, -4, 6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Classic Red/Gold leather dodgeball
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Seam stripes
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 10, -0.5, 1.4);
    ctx.stroke();

    // Highlight
    ctx.fillStyle = '#fca5a5';
    ctx.beginPath();
    ctx.arc(-4, -4, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]): void {
  for (const pt of particles) {
    const alpha = Math.max(0, pt.life / pt.maxLife);
    const py = pt.y - pt.z;
    ctx.save();
    ctx.globalAlpha = alpha;
    if (pt.kind === 'ring') {
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(pt.x, py, pt.size * (1.8 - alpha), 0, Math.PI * 2);
      ctx.stroke();
    } else if (pt.kind === 'lightning') {
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(pt.x, py - 140);
      ctx.lineTo(pt.x - 14, py - 85);
      ctx.lineTo(pt.x + 12, py - 45);
      ctx.lineTo(pt.x, py);
      ctx.stroke();
    } else {
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - pt.size / 2, py - pt.size / 2, pt.size, pt.size);
    }
    ctx.restore();
  }
}

function drawFloatingTexts(ctx: CanvasRenderingContext2D, texts: FloatingText[]): void {
  for (const ft of texts) {
    const alpha = Math.min(1, (ft.life / ft.maxLife) * 1.5);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `900 ${Math.round(22 * ft.scale)}px "Chakra Petch", "Noto Sans TC", sans-serif`;
    ctx.textAlign = 'center';
    const py = ft.y - ft.z;
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#09090b';
    ctx.strokeText(ft.text, ft.x, py);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, py);
    ctx.restore();
  }
}

function drawSuperBanner(ctx: CanvasRenderingContext2D, banner: SuperBanner): void {
  const progress = 1 - banner.timer / banner.maxTimer;
  const alpha = progress < 0.12 ? progress / 0.12 : progress > 0.8 ? (1 - progress) / 0.2 : 1;

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.fillStyle = 'rgba(9, 9, 11, 0.86)';
  ctx.fillRect(0, 128, CANVAS_W, 74);

  ctx.fillStyle = banner.accentColor;
  ctx.fillRect(0, 128, CANVAS_W, 4);
  ctx.fillRect(0, 198, CANVAS_W, 4);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 32px "Chakra Petch", "Noto Sans TC", sans-serif';
  ctx.fillText(banner.title, CANVAS_W / 2, 168);

  ctx.fillStyle = banner.accentColor;
  ctx.font = '700 14px "Chakra Petch", sans-serif';
  ctx.fillText(banner.subtitle, CANVAS_W / 2, 190);
  ctx.restore();
}
