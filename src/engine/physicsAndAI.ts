import { nuAudio } from '../audio/nuMetalAudio.ts';
import { getMagicShotDef } from '../data/magicShots.ts';
import { COURT } from '../graphics/stageRenderer.ts';
import type {
  BallEntity,
  CourtZone,
  Difficulty,
  GameMode,
  Particle,
  PlayerEntity,
  StageConfig,
} from '../types.ts';

export const GRAVITY = 1380; // px / s^2

export function clampPlayerToZone(p: PlayerEntity): void {
  const z: CourtZone = p.zone;
  if (z === 'left_inner') {
    p.x = Math.max(COURT.innerLeftMinX, Math.min(COURT.innerLeftMaxX, p.x));
    p.y = Math.max(COURT.innerMinY, Math.min(COURT.innerMaxY, p.y));
  } else if (z === 'right_inner') {
    p.x = Math.max(COURT.innerRightMinX, Math.min(COURT.innerRightMaxX, p.x));
    p.y = Math.max(COURT.innerMinY, Math.min(COURT.innerMaxY, p.y));
  } else if (z === 'left_outer_top') {
    p.x = Math.max(658, Math.min(1062, p.x));
    p.y = Math.max(COURT.outerTopYMin, Math.min(COURT.outerTopYMax, p.y));
  } else if (z === 'left_outer_bottom') {
    p.x = Math.max(658, Math.min(1062, p.x));
    p.y = Math.max(COURT.outerBottomYMin, Math.min(COURT.outerBottomYMax, p.y));
  } else if (z === 'left_outer_back') {
    p.x = Math.max(COURT.outerBackRightMinX, Math.min(COURT.outerBackRightMaxX, p.x));
    p.y = Math.max(COURT.innerMinY, Math.min(COURT.innerMaxY, p.y));
  } else if (z === 'right_outer_top') {
    p.x = Math.max(218, Math.min(622, p.x));
    p.y = Math.max(COURT.outerTopYMin, Math.min(COURT.outerTopYMax, p.y));
  } else if (z === 'right_outer_bottom') {
    p.x = Math.max(218, Math.min(622, p.x));
    p.y = Math.max(COURT.outerBottomYMin, Math.min(COURT.outerBottomYMax, p.y));
  } else if (z === 'right_outer_back') {
    p.x = Math.max(COURT.outerBackLeftMinX, Math.min(COURT.outerBackLeftMaxX, p.x));
    p.y = Math.max(COURT.innerMinY, Math.min(COURT.innerMaxY, p.y));
  } else {
    // brawl_arena
    p.x = Math.max(COURT.brawlMinX, Math.min(COURT.brawlMaxX, p.x));
    p.y = Math.max(COURT.brawlMinY, Math.min(COURT.brawlMaxY, p.y));
  }
}

export function spawnTerrainDust(
  particles: Particle[],
  x: number,
  y: number,
  stage: StageConfig,
  count = 3
): void {
  for (let i = 0; i < count; i++) {
    const kind: Particle['kind'] =
      stage.terrain === 'mud'
        ? 'mud'
        : stage.terrain === 'ice'
          ? 'ice'
          : stage.terrain === 'snow'
            ? 'snow'
            : 'dust';
    const color =
      kind === 'mud'
        ? '#4a321e'
        : kind === 'ice'
          ? '#e0f2fe'
          : kind === 'snow'
            ? '#f8fafc'
            : 'rgba(226, 200, 165, 0.8)';
    particles.push({
      x: x + (Math.random() - 0.5) * 14,
      y: y + (Math.random() - 0.5) * 6,
      z: 2 + Math.random() * 6,
      vx: (Math.random() - 0.5) * 70,
      vy: (Math.random() - 0.5) * 30,
      vz: 40 + Math.random() * 75,
      life: 0.25 + Math.random() * 0.2,
      maxLife: 0.45,
      size: kind === 'mud' ? 5 : 4,
      color,
      gravity: kind === 'mud' ? 500 : 180,
      kind,
    });
  }
}

export function spawnBurstParticles(
  particles: Particle[],
  x: number,
  y: number,
  z: number,
  color: string,
  count = 14,
  kind: Particle['kind'] = 'spark'
): void {
  particles.push({
    x,
    y,
    z,
    vx: 0,
    vy: 0,
    vz: 0,
    life: 0.32,
    maxLife: 0.32,
    size: 38,
    color,
    gravity: 0,
    kind: 'ring',
  });

  for (let i = 0; i < count; i++) {
    const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const spd = 120 + Math.random() * 260;
    particles.push({
      x,
      y,
      z,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd * 0.5,
      vz: 60 + Math.random() * 220,
      life: 0.3 + Math.random() * 0.3,
      maxLife: 0.6,
      size: 5 + Math.random() * 4,
      color,
      gravity: 650,
      kind,
    });
  }
}

export function findTargetEnemy(
  thrower: PlayerEntity,
  players: PlayerEntity[],
  mode: GameMode,
  aimDirY = 0
): PlayerEntity | null {
  const candidates = players.filter((p) => {
    if (!p.alive || p.eliminated || p.uid === thrower.uid) return false;
    if (mode === 'club_brawl') return true;
    return p.side !== thrower.side && !p.isOuter;
  });

  if (candidates.length === 0) return null;

  // Score candidates based on distance + directional bias
  let best: PlayerEntity | null = null;
  let bestScore = Infinity;

  for (const c of candidates) {
    const dx = c.x - thrower.x;
    const dy = c.y - thrower.y;
    let score = Math.hypot(dx, dy * 1.4);

    if (mode === 'club_brawl') {
      // Prefer opponents roughly in the facing direction
      if (Math.sign(dx) !== thrower.facing && Math.abs(dx) > 40) {
        score += 480;
      }
    }
    if (aimDirY !== 0) {
      if (Math.sign(dy) === aimDirY) score -= 180;
    }
    // Slight bias toward standing targets with lower HP
    score += c.hp * 0.35;

    if (score < bestScore) {
      bestScore = score;
      best = c;
    }
  }
  return best;
}

export function findPassTeammate(
  passer: PlayerEntity,
  players: PlayerEntity[],
  dirX: number,
  dirY: number
): PlayerEntity | null {
  const teammates = players.filter(
    (p) => p.alive && !p.eliminated && p.side === passer.side && p.uid !== passer.uid
  );
  if (teammates.length === 0) return null;

  if (dirX !== 0 || dirY !== 0) {
    // Pick teammate most aligned with player's directional input
    let best: PlayerEntity | null = null;
    let bestDot = -Infinity;
    const len = Math.hypot(dirX, dirY) || 1;
    const nx = dirX / len;
    const ny = dirY / len;

    for (const tm of teammates) {
      const dx = tm.x - passer.x;
      const dy = tm.y - passer.y;
      const dist = Math.hypot(dx, dy) || 1;
      const dot = (dx / dist) * nx + (dy / dist) * ny;
      const score = dot * 1000 - dist * 0.15;
      if (score > bestDot) {
        bestDot = score;
        best = tm;
      }
    }
    if (best) return best;
  }

  // Smart default pass: inner -> back outer fielder (for behind-the-back attack), outer -> best inner ace
  if (!passer.isOuter) {
    const backOuter = teammates.find((t) => t.zone.endsWith('outer_back'));
    if (backOuter) return backOuter;
    const anyOuter = teammates.find((t) => t.isOuter);
    if (anyOuter) return anyOuter;
  } else {
    const inners = teammates.filter((t) => !t.isOuter);
    if (inners.length > 0) {
      inners.sort((a, b) => b.def.stats.pwr - a.def.stats.pwr);
      return inners[0];
    }
  }
  return teammates[0];
}

export function launchBallThrow(
  thrower: PlayerEntity,
  ball: BallEntity,
  players: PlayerEntity[],
  mode: GameMode,
  throwType: 'normal' | 'ground_super' | 'air_super',
  aimDirY: number,
  particles: Particle[]
): { bannerTitle: string; bannerSub: string; bannerColor: string } | null {
  const target = findTargetEnemy(thrower, players, mode, aimDirY);
  const tx = target ? target.x : thrower.x + thrower.facing * 420;
  const ty = target ? target.y : thrower.y;
  const tz = target ? target.z + 24 : 24;

  const dx = tx - thrower.x;
  const dy = ty - thrower.y;
  const dz = tz - (thrower.z + 24);
  const dist = Math.hypot(dx, dy) || 1;

  const baseSpeed = 620 + thrower.def.stats.pwr * 28;
  let speed = baseSpeed;
  let isSuper = false;
  let magicId = throwType === 'ground_super' ? thrower.def.groundSuper : thrower.def.airSuper;
  let damage = 12 + Math.round(thrower.def.stats.pwr * 1.6);
  let knockback = 240 + thrower.def.stats.pwr * 18;
  let ignoreDuck = false;
  let banner: { bannerTitle: string; bannerSub: string; bannerColor: string } | null = null;

  if (throwType === 'ground_super' || throwType === 'air_super') {
    isSuper = true;
    const shotDef = getMagicShotDef(magicId);
    speed = baseSpeed * shotDef.speedMultiplier;
    damage += shotDef.damageBonus;
    knockback *= 1.45;
    ignoreDuck = shotDef.ignoresDuck;
    thrower.supersThrown++;

    nuAudio.playSuperThrow();
    spawnBurstParticles(
      particles,
      thrower.x + thrower.facing * 20,
      thrower.y,
      thrower.z + 32,
      shotDef.primaryColor,
      18,
      'spark'
    );
    banner = {
      bannerTitle: `【${thrower.def.name}】${shotDef.name}！！`,
      bannerSub: shotDef.englishName,
      bannerColor: shotDef.primaryColor,
    };
  } else {
    nuAudio.playThrow(false);
  }

  ball.state = 'thrown';
  ball.holderUid = null;
  ball.throwerUid = thrower.uid;
  ball.throwerSide = thrower.side;
  ball.targetUid = target?.uid ?? null;
  ball.isSuper = isSuper;
  ball.magicId = isSuper ? magicId : null;
  ball.age = 0;
  ball.phase = 0;
  ball.pauseTimer = 0;
  ball.hasPiercedUids = [];
  ball.hasBouncedCount = 0;
  ball.damage = damage;
  ball.powerKnockback = knockback;
  ball.ignoreDuck = ignoreDuck;
  ball.trail = [];

  ball.x = thrower.x + thrower.facing * 22;
  ball.y = thrower.y;
  ball.z = thrower.z + 28;

  // Initial velocity vector
  const timeEst = dist / speed;
  ball.vx = (dx / dist) * speed;
  ball.vy = (dy / dist) * speed;

  if (!isSuper) {
    // Normal throw slight gravity arc
    ball.vz = dz / Math.max(0.15, timeEst) + 95;
  } else if (magicId === 'meteor_dive' || magicId === 'brahma_crush') {
    ball.vz = 420;
  } else if (magicId === 'rocket_boost') {
    ball.vx *= 0.42;
    ball.vy *= 0.42;
    ball.vz = 20;
  } else {
    ball.vz = Math.max(-180, Math.min(180, dz / Math.max(0.12, timeEst)));
  }

  // Face toward target
  if (Math.abs(dx) > 10) {
    thrower.facing = dx >= 0 ? 1 : -1;
  }

  return banner;
}

export function launchBallPass(
  passer: PlayerEntity,
  target: PlayerEntity,
  ball: BallEntity,
  lobPass: boolean
): void {
  const dx = target.x - passer.x;
  const dy = target.y - passer.y;
  const dist = Math.hypot(dx, dy) || 1;
  const speed = lobPass ? 480 : 720;
  const flightTime = Math.max(0.16, dist / speed);

  ball.state = 'passed';
  ball.holderUid = null;
  ball.throwerUid = passer.uid;
  ball.throwerSide = passer.side;
  ball.targetUid = target.uid;
  ball.isSuper = false;
  ball.magicId = null;
  ball.age = 0;
  ball.phase = 0;
  ball.pauseTimer = 0;
  ball.hasPiercedUids = [];
  ball.hasBouncedCount = 0;
  ball.damage = 0;
  ball.powerKnockback = 0;
  ball.ignoreDuck = false;
  ball.trail = [];

  ball.x = passer.x + (dx >= 0 ? 18 : -18);
  ball.y = passer.y;
  ball.z = passer.z + 28;
  ball.vx = dx / flightTime;
  ball.vy = dy / flightTime;
  ball.vz = ((target.z + 24 - ball.z) + 0.5 * GRAVITY * flightTime * flightTime) / flightTime;

  if (Math.abs(dx) > 8) {
    passer.facing = dx >= 0 ? 1 : -1;
  }
  nuAudio.playThrow(true);
}

export function updateBallMotion(
  dt: number,
  ball: BallEntity,
  players: PlayerEntity[],
  stage: StageConfig,
  mode: GameMode,
  particles: Particle[]
): void {
  if (ball.state === 'held' && ball.holderUid) {
    const holder = players.find((p) => p.uid === ball.holderUid);
    if (holder && holder.alive) {
      ball.x = holder.x + holder.facing * 20;
      ball.y = holder.y + 2;
      ball.z = holder.z + (holder.duckTimer > 0 ? 14 : 24);
      ball.vx = 0;
      ball.vy = 0;
      ball.vz = 0;
      ball.trail = [];
      return;
    } else {
      ball.state = 'free';
      ball.holderUid = null;
    }
  }

  ball.age += dt;

  // Trail update
  if (ball.state === 'thrown' || ball.state === 'passed') {
    const color =
      ball.isSuper && ball.magicId ? getMagicShotDef(ball.magicId).primaryColor : '#fca5a5';
    if (ball.isSuper || Math.hypot(ball.vx, ball.vy) > 520) {
      ball.trail.push({
        x: ball.x,
        y: ball.y,
        z: ball.z,
        alpha: ball.isSuper ? 0.85 : 0.4,
        color,
        scale: ball.isSuper ? 1.15 : 0.8,
      });
    }
  }
  for (let i = ball.trail.length - 1; i >= 0; i--) {
    ball.trail[i].alpha -= dt * 3.8;
    if (ball.trail[i].alpha <= 0) {
      ball.trail.splice(i, 1);
    }
  }

  const target = ball.targetUid ? players.find((p) => p.uid === ball.targetUid && p.alive) : null;

  // Special Super Shot Trajectories
  if (ball.state === 'thrown' && ball.isSuper && ball.magicId) {
    const id = ball.magicId;

    if (id === 'cobra_zig') {
      const wave = Math.cos(ball.age * 24) * 420;
      ball.y += wave * dt;
      ball.z = Math.max(12, ball.z + Math.sin(ball.age * 20) * 180 * dt);
    } else if (id === 'upper_sky') {
      if (ball.phase === 0 && target && Math.hypot(target.x - ball.x, target.y - ball.y) < 130) {
        ball.phase = 1;
        ball.vz = 320;
      }
    } else if (id === 'meteor_dive') {
      if (ball.phase === 0 && ball.age > 0.22) {
        ball.phase = 1;
        if (target) {
          const dx = target.x - ball.x;
          const dy = target.y - ball.y;
          const dz = target.z + 20 - ball.z;
          const d = Math.hypot(dx, dy, dz) || 1;
          const spd = 1120;
          ball.vx = (dx / d) * spd;
          ball.vy = (dy / d) * spd;
          ball.vz = (dz / d) * spd;
        } else {
          ball.vz = -720;
        }
      } else if (ball.phase === 0) {
        ball.vz -= GRAVITY * 0.4 * dt;
      }
    } else if (id === 'brahma_crush') {
      if (ball.phase === 0 && target && Math.hypot(target.x - ball.x, target.y - ball.y) < 65) {
        ball.phase = 1;
        ball.vx *= 0.2;
        ball.vy *= 0.2;
        ball.vz = -960;
      } else if (ball.phase === 0) {
        ball.vz -= GRAVITY * 0.35 * dt;
      }
    } else if (id === 'mjolnir_thunder') {
      if (ball.phase === 0 && target && Math.hypot(target.x - ball.x, target.y - ball.y) < 75) {
        ball.phase = 1;
        ball.vx = 0;
        ball.vy = 0;
        ball.z += 110;
        ball.vz = -1250;
        particles.push({
          x: ball.x,
          y: ball.y,
          z: 0,
          vx: 0,
          vy: 0,
          vz: 0,
          life: 0.22,
          maxLife: 0.22,
          size: 4,
          color: '#fde047',
          gravity: 0,
          kind: 'lightning',
        });
      }
    } else if (id === 'rocket_boost') {
      if (ball.phase === 0 && ball.age > 0.36) {
        ball.phase = 1;
        ball.vx *= 3.1;
        ball.vy *= 3.1;
        spawnBurstParticles(particles, ball.x, ball.y, ball.z, '#ef4444', 8, 'spark');
      }
    } else if (id === 'cheetah_stopgo') {
      if (ball.phase === 0 && ball.age > 0.24) {
        ball.phase = 1;
        ball.pauseTimer = 0.28;
      }
      if (ball.phase === 1) {
        ball.pauseTimer -= dt;
        if (ball.pauseTimer <= 0) {
          ball.phase = 2;
          if (target) {
            const dx = target.x - ball.x;
            const dy = target.y - ball.y;
            const d = Math.hypot(dx, dy) || 1;
            const spd = 1280;
            ball.vx = (dx / d) * spd;
            ball.vy = (dy / d) * spd;
            ball.vz = (target.z + 24 - ball.z) * 2.5;
          }
          spawnBurstParticles(particles, ball.x, ball.y, ball.z, '#ff9f1c', 10, 'spark');
        }
        return; // frozen mid-air!
      }
    } else if (id === 'royal_boomerang') {
      if (ball.phase === 0 && ball.age > 0.44) {
        ball.phase = 1;
        ball.vx = -ball.vx * 1.15;
        ball.vy = -ball.vy * 1.15;
        if (target) {
          const dx = target.x - ball.x;
          const dy = target.y - ball.y;
          const d = Math.hypot(dx, dy) || 1;
          const spd = Math.hypot(ball.vx, ball.vy);
          ball.vx = (dx / d) * spd;
          ball.vy = (dy / d) * spd;
        }
      }
    } else if (id === 'homing_fang' || id === 'shadow_omega') {
      if (target) {
        const dx = target.x - ball.x;
        const dy = target.y - ball.y;
        const dz = target.z + 24 - ball.z;
        const d = Math.hypot(dx, dy) || 1;
        const spd = Math.hypot(ball.vx, ball.vy);
        const turnRate = id === 'shadow_omega' ? 5.2 : 4.2;
        ball.vx += ((dx / d) * spd - ball.vx) * turnRate * dt;
        ball.vy += ((dy / d) * spd - ball.vy) * turnRate * dt;
        ball.vz += dz * 2.4 * dt;
      }
    } else if (id === 'taiji_vortex') {
      ball.y += Math.cos(ball.age * 22) * 240 * dt;
      ball.z = Math.max(14, ball.z + Math.sin(ball.age * 22) * 220 * dt);
    }
  }

  // Standard integration
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.z += ball.vz * dt;

  // Gravity
  if (ball.state === 'free' || ball.state === 'passed' || !ball.isSuper) {
    ball.vz -= GRAVITY * dt;
  } else if (ball.age > 0.7) {
    ball.vz -= GRAVITY * 0.65 * dt;
  }

  // Floor bounce
  if (ball.z <= 0) {
    ball.z = 0;
    if (Math.abs(ball.vz) > 95) {
      const bounceRestitution = stage.terrain === 'grass' ? 0.56 : 0.68;
      ball.vz = -ball.vz * bounceRestitution;
      ball.vx *= 0.82;
      ball.vy *= 0.82;
      ball.hasBouncedCount++;
      nuAudio.playBounce();
      if (ball.state === 'thrown') {
        // Once bounced off the ground, super danger dissipates into live free ball
        ball.state = 'free';
        ball.isSuper = false;
        ball.magicId = null;
        ball.throwerUid = null;
        ball.throwerSide = null;
      }
    } else {
      ball.vz = 0;
      const groundDrag = stage.terrain === 'ice' ? 0.985 : 0.91;
      ball.vx *= groundDrag;
      ball.vy *= groundDrag;
      if (Math.hypot(ball.vx, ball.vy) < 18) {
        ball.vx = 0;
        ball.vy = 0;
      }
      if (ball.state === 'thrown' || ball.state === 'passed') {
        ball.state = 'free';
        ball.isSuper = false;
        ball.magicId = null;
        ball.throwerUid = null;
        ball.throwerSide = null;
      }
    }
  }

  // Arena bounds containment
  if (mode === 'club_brawl') {
    if (ball.x < COURT.brawlMinX) {
      ball.x = COURT.brawlMinX;
      ball.vx = Math.abs(ball.vx) * 0.75;
      if (ball.state === 'thrown') {
        ball.state = 'free';
        ball.isSuper = false;
      }
    } else if (ball.x > COURT.brawlMaxX) {
      ball.x = COURT.brawlMaxX;
      ball.vx = -Math.abs(ball.vx) * 0.75;
      if (ball.state === 'thrown') {
        ball.state = 'free';
        ball.isSuper = false;
      }
    }
    if (ball.y < COURT.brawlMinY) {
      ball.y = COURT.brawlMinY;
      ball.vy = Math.abs(ball.vy) * 0.75;
    } else if (ball.y > COURT.brawlMaxY) {
      ball.y = COURT.brawlMaxY;
      ball.vy = -Math.abs(ball.vy) * 0.75;
    }
  } else {
    // Standard dodgeball: outer walls reflect softly into outer-field zones so ball stays playable!
    if (ball.x < 78) {
      ball.x = 78;
      ball.vx = Math.abs(ball.vx) * 0.5;
      if (ball.state === 'thrown') {
        ball.state = 'free';
        ball.isSuper = false;
      }
    } else if (ball.x > 1202) {
      ball.x = 1202;
      ball.vx = -Math.abs(ball.vx) * 0.5;
      if (ball.state === 'thrown') {
        ball.state = 'free';
        ball.isSuper = false;
      }
    }
    if (ball.y < 252) {
      ball.y = 252;
      ball.vy = Math.abs(ball.vy) * 0.5;
      if (ball.state === 'thrown') {
        ball.state = 'free';
        ball.isSuper = false;
      }
    } else if (ball.y > 678) {
      ball.y = 678;
      ball.vy = -Math.abs(ball.vy) * 0.5;
      if (ball.state === 'thrown') {
        ball.state = 'free';
        ball.isSuper = false;
      }
    }
  }
}

export interface AiCommand {
  moveX: number;
  moveY: number;
  dash: boolean;
  throwPress: boolean;
  passPress: boolean;
  jumpPress: boolean;
}

export function computeAiCommand(
  p: PlayerEntity,
  dt: number,
  ball: BallEntity,
  players: PlayerEntity[],
  difficulty: Difficulty,
  mode: GameMode
): AiCommand {
  const cmd: AiCommand = {
    moveX: 0,
    moveY: 0,
    dash: false,
    throwPress: false,
    passPress: false,
    jumpPress: false,
  };

  if (!p.alive || p.hitStunTimer > 0 || p.squashedTimer > 0 || p.frozenTimer > 0) {
    return cmd;
  }

  p.aiActionCooldown = Math.max(0, p.aiActionCooldown - dt);
  p.aiThinkTimer -= dt;

  const reactCatchChance =
    difficulty === 'hell' ? 0.72 : difficulty === 'hotblooded' ? 0.45 : 0.22;
  const superChance =
    difficulty === 'hell' ? 0.88 : difficulty === 'hotblooded' ? 0.65 : 0.38;

  // 1. Defensive reaction when an enemy ball is flying toward this inner player
  if (
    ball.state === 'thrown' &&
    (mode === 'club_brawl' ? ball.throwerUid !== p.uid : ball.throwerSide !== p.side) &&
    !p.isOuter
  ) {
    const distToBall = Math.hypot(ball.x - p.x, ball.y - p.y);
    const ballSpeed = Math.hypot(ball.vx, ball.vy);
    const closingDot = (p.x - ball.x) * ball.vx + (p.y - ball.y) * ball.vy;

    if (closingDot > 0 && distToBall < 230 && ballSpeed > 180) {
      if (p.aiActionCooldown <= 0) {
        p.aiActionCooldown = difficulty === 'hell' ? 0.35 : 0.58;
        const r = Math.random();
        const catchMod = (p.def.stats.cth / 10) * 0.2;
        if (r < reactCatchChance + catchMod) {
          cmd.throwPress = true; // Catch!
          return cmd;
        } else if (!ball.ignoreDuck && r < reactCatchChance + 0.36) {
          cmd.passPress = true; // Duck!
          return cmd;
        } else if (difficulty !== 'normal') {
          cmd.jumpPress = true; // Jump dodge!
          return cmd;
        }
      }
    }
  }

  // 2. Offense when THIS player holds the ball
  if (ball.state === 'held' && ball.holderUid === p.uid) {
    if (p.aiThinkTimer <= 0) {
      p.aiThinkTimer = 0.25 + Math.random() * 0.2;
      p.aiWillJumpSuper = Math.random() < 0.5;
      p.aiDesiredSteps = Math.random() < superChance ? 5 + Math.floor(Math.random() * 3) : 0;
    }

    // Occasional smart pass to outer back fielder or captain!
    if (
      mode !== 'club_brawl' &&
      !p.isOuter &&
      p.runSteps === 0 &&
      p.aiActionCooldown <= 0 &&
      Math.random() < (difficulty === 'normal' ? 0.008 : 0.018)
    ) {
      cmd.passPress = true;
      p.aiActionCooldown = 0.6;
      return cmd;
    }

    if (p.aiDesiredSteps > 0) {
      let moveHoriz = 0;
      let moveVert = 0;
      let nearWall = false;

      if (p.zone === 'left_inner') {
        moveHoriz = 1;
        nearWall = p.x > COURT.innerLeftMaxX - 38;
      } else if (p.zone === 'right_inner') {
        moveHoriz = -1;
        nearWall = p.x < COURT.innerRightMinX + 38;
      } else if (p.zone === 'left_outer_top' || p.zone === 'left_outer_bottom') {
        moveHoriz = p.x > 860 ? -1 : 1;
        nearWall = p.x < 680 || p.x > 1040;
      } else if (p.zone === 'right_outer_top' || p.zone === 'right_outer_bottom') {
        moveHoriz = p.x > 420 ? -1 : 1;
        nearWall = p.x < 240 || p.x > 600;
      } else if (p.zone.endsWith('outer_back')) {
        moveVert = p.y > 460 ? -1 : 1;
        nearWall = p.y < COURT.innerMinY + 32 || p.y > COURT.innerMaxY - 32;
      } else {
        // brawl_arena
        moveHoriz = p.x > COURT.centerX ? -1 : 1;
        nearWall = p.x < COURT.brawlMinX + 45 || p.x > COURT.brawlMaxX - 45;
      }

      if (p.isGroundSweetSpot && !p.aiWillJumpSuper) {
        cmd.throwPress = true;
        return cmd;
      }
      if (p.isGroundSweetSpot && p.aiWillJumpSuper && p.z === 0) {
        cmd.jumpPress = true;
        return cmd;
      }
      if (p.isAirSweetSpot) {
        cmd.throwPress = true;
        return cmd;
      }

      if (nearWall && p.z === 0) {
        cmd.throwPress = true;
        return cmd;
      }

      cmd.moveX = moveHoriz;
      cmd.moveY = moveVert;
      cmd.dash = true;
      return cmd;
    } else {
      // Quick throw
      if (p.aiActionCooldown <= 0) {
        cmd.throwPress = true;
        p.aiActionCooldown = 0.45;
      }
      return cmd;
    }
  }

  // 3. Passing incoming friendly pass -> catch automatically handled, but move to intercept free ball
  if (ball.state === 'free') {
    const canReach =
      mode === 'club_brawl' ||
      (p.side === 'left' && !p.isOuter && ball.x < COURT.centerX && ball.y >= COURT.innerMinY - 12 && ball.y <= COURT.innerMaxY + 12) ||
      (p.side === 'right' && !p.isOuter && ball.x >= COURT.centerX && ball.y >= COURT.innerMinY - 12 && ball.y <= COURT.innerMaxY + 12) ||
      (p.isOuter && (ball.y < COURT.innerMinY || ball.y > COURT.innerMaxY || ball.x < COURT.innerLeftMinX || ball.x > COURT.innerRightMaxX));

    if (canReach) {
      // Check if we're the closest eligible on our team
      const teamEligible = players.filter(
        (o) => o.alive && !o.eliminated && o.side === p.side && o.isOuter === p.isOuter
      );
      teamEligible.sort(
        (a, b) => Math.hypot(a.x - ball.x, a.y - ball.y) - Math.hypot(b.x - ball.x, b.y - ball.y)
      );
      if (mode === 'club_brawl' || teamEligible[0]?.uid === p.uid) {
        const dx = ball.x - p.x;
        const dy = ball.y - p.y;
        const d = Math.hypot(dx, dy);
        if (d > 10) {
          cmd.moveX = Math.abs(dx) > 10 ? Math.sign(dx) : 0;
          cmd.moveY = Math.abs(dy) > 10 ? Math.sign(dy) : 0;
          cmd.dash = d > 90;
        }
        return cmd;
      }
    }
  }

  // 4. Formation roaming / tactical spacing when idle
  if (p.aiThinkTimer <= 0 || !p.aiTargetPos) {
    p.aiThinkTimer = 0.8 + Math.random() * 0.9;
    if (mode === 'club_brawl') {
      p.aiTargetPos = {
        x: 220 + Math.random() * 840,
        y: 310 + Math.random() * 300,
      };
    } else if (!p.isOuter) {
      const baseMinX = p.side === 'left' ? 240 : 690;
      p.aiTargetPos = {
        x: baseMinX + Math.random() * 340,
        y: 330 + Math.random() * 260,
      };
    } else if (p.zone.endsWith('outer_top') || p.zone.endsWith('outer_bottom')) {
      const minX = p.side === 'left' ? 690 : 250;
      p.aiTargetPos = {
        x: minX + Math.random() * 330,
        y: p.y,
      };
    } else {
      p.aiTargetPos = {
        x: p.x,
        y: 330 + Math.random() * 260,
      };
    }
  }

  if (p.aiTargetPos) {
    const dx = p.aiTargetPos.x - p.x;
    const dy = p.aiTargetPos.y - p.y;
    if (Math.hypot(dx, dy) > 18) {
      cmd.moveX = Math.abs(dx) > 12 ? Math.sign(dx) : 0;
      cmd.moveY = Math.abs(dy) > 12 ? Math.sign(dy) : 0;
    }
  }

  return cmd;
}
