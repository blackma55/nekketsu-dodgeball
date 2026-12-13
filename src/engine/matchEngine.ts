import { nuAudio } from '../audio/nuMetalAudio.ts';
import { getMagicShotDef } from '../data/magicShots.ts';
import { getTeamById } from '../data/teams.ts';
import {
  CANVAS_W,
  COURT,
  createCameraState,
  renderMatchFrame,
  type CameraState,
} from '../graphics/stageRenderer.ts';
import type {
  BallEntity,
  CharacterDef,
  ControllerType,
  CourtZone,
  FloatingText,
  GameMode,
  MatchConfig,
  MatchSummary,
  Particle,
  PlayerEntity,
  StageConfig,
  SuperBanner,
  TeamSide,
} from '../types.ts';
import { InputManager, type PlayerInput } from './input.ts';
import {
  clampPlayerToZone,
  computeAiCommand,
  findPassTeammate,
  GRAVITY,
  launchBallPass,
  launchBallThrow,
  spawnBurstParticles,
  spawnTerrainDust,
  updateBallMotion,
} from './physicsAndAI.ts';

export interface HudSnapshot {
  elapsedSeconds: number;
  timeRemaining: number; // -1 if unlimited
  leftTeamName: string;
  rightTeamName: string;
  leftShort: string;
  rightShort: string;
  leftColor: string;
  rightColor: string;
  crisisActive: boolean;
  mode: GameMode;
  stageName: string;
  terrainLabel: string;
  leftInners: Array<{
    id: string;
    name: string;
    hp: number;
    maxHp: number;
    alive: boolean;
    teamId: string;
    isActive: boolean;
  }>;
  rightInners: Array<{
    id: string;
    name: string;
    hp: number;
    maxHp: number;
    alive: boolean;
    teamId: string;
    isActive: boolean;
  }>;
  brawlPlayers: Array<{
    id: string;
    name: string;
    hp: number;
    maxHp: number;
    alive: boolean;
    controller: ControllerType;
    color: string;
  }>;
  activeLeftCharacter: {
    name: string;
    groundSuperName: string;
    airSuperName: string;
  } | null;
}

export class MatchEngine {
  private ctx: CanvasRenderingContext2D;
  private input: InputManager;
  private config: MatchConfig;
  private stage: StageConfig;

  private players: PlayerEntity[] = [];
  private ball: BallEntity;
  private particles: Particle[] = [];
  private floatingTexts: FloatingText[] = [];
  private banner: SuperBanner | null = null;
  private cam: CameraState = createCameraState();

  private activeLeftUid: string | null = null;
  private activeRightUid: string | null = null;

  private elapsedSec = 0;
  private matchClockSec = 0;
  private hitstopTimer = 0;
  private openingDelay = 0.65;
  private paused = false;
  private ended = false;
  private rafId: number | null = null;
  private lastTimestamp = 0;
  private accumulator = 0;

  private onHudUpdate: (hud: HudSnapshot) => void;
  private onMatchEnd: (summary: MatchSummary) => void;
  private hudThrottle = 0;

  constructor(
    canvas: HTMLCanvasElement,
    config: MatchConfig,
    input: InputManager,
    onHudUpdate: (hud: HudSnapshot) => void,
    onMatchEnd: (summary: MatchSummary) => void
  ) {
    this.ctx = canvas.getContext('2d')!;
    this.config = config;
    this.input = input;
    this.onHudUpdate = onHudUpdate;
    this.onMatchEnd = onMatchEnd;

    const stageTeam = getTeamById(config.stageTeamId);
    this.stage = stageTeam.stage;

    this.ball = {
      x: COURT.centerX,
      y: 462,
      z: 190,
      vx: 0,
      vy: 0,
      vz: 0,
      state: 'free',
      holderUid: null,
      throwerUid: null,
      throwerSide: null,
      targetUid: null,
      isSuper: false,
      magicId: null,
      age: 0,
      phase: 0,
      pauseTimer: 0,
      hasPiercedUids: [],
      hasBouncedCount: 0,
      damage: 0,
      powerKnockback: 0,
      ignoreDuck: false,
      trail: [],
    };

    this.setupRoster();
  }

  private setupRoster(): void {
    const leftTeam = getTeamById(this.config.leftTeamId);
    const rightTeam = getTeamById(this.config.rightTeamId);

    if (this.config.mode === 'club_brawl') {
      // 6-Player Free-for-All! Use leftRoster[0..5]
      const brawlColors = [
        ['#f8fafc', '#e63946', '#1e293b'],
        ['#1d4ed8', '#facc15', '#0f172a'],
        ['#15803d', '#fde047', '#14532d'],
        ['#d97706', '#ffffff', '#451a03'],
        ['#0284c7', '#e0f2fe', '#0c4a6e'],
        ['#991b1b', '#fbbf24', '#18181b'],
      ];
      const spawnPts = [
        { x: 260, y: 340, face: 1 as const },
        { x: 1020, y: 340, face: -1 as const },
        { x: 260, y: 580, face: 1 as const },
        { x: 1020, y: 580, face: -1 as const },
        { x: 640, y: 315, face: 1 as const },
        { x: 640, y: 605, face: -1 as const },
      ];

      this.config.leftRoster.forEach((def, idx) => {
        const pal = brawlColors[idx % brawlColors.length];
        const pt = spawnPts[idx % spawnPts.length];
        this.players.push(
          this.createPlayerEntity(
            `brawl_${idx}`,
            def,
            pal[0],
            pal[1],
            pal[2],
            'brawl',
            'brawl_arena',
            idx,
            false,
            pt.x,
            pt.y,
            pt.face
          )
        );
      });
      this.activeLeftUid = this.players[0]?.uid ?? null;
      const p2Idx = this.config.brawlControllers?.indexOf('p2') ?? -1;
      this.activeRightUid = p2Idx >= 0 ? this.players[p2Idx]?.uid ?? null : null;
      return;
    }

    // Standard 3 Inner + 3 Outer per side
    const leftZones: Array<{ zone: CourtZone; isOuter: boolean; x: number; y: number; face: 1 | -1 }> = [
      { zone: 'left_inner', isOuter: false, x: 485, y: 375, face: 1 },
      { zone: 'left_inner', isOuter: false, x: 380, y: 465, face: 1 },
      { zone: 'left_inner', isOuter: false, x: 485, y: 555, face: 1 },
      { zone: 'left_outer_top', isOuter: true, x: 860, y: 272, face: -1 },
      { zone: 'left_outer_back', isOuter: true, x: 1140, y: 465, face: -1 },
      { zone: 'left_outer_bottom', isOuter: true, x: 860, y: 656, face: -1 },
    ];

    const rightZones: Array<{ zone: CourtZone; isOuter: boolean; x: number; y: number; face: 1 | -1 }> = [
      { zone: 'right_inner', isOuter: false, x: 795, y: 375, face: -1 },
      { zone: 'right_inner', isOuter: false, x: 900, y: 465, face: -1 },
      { zone: 'right_inner', isOuter: false, x: 795, y: 555, face: -1 },
      { zone: 'right_outer_top', isOuter: true, x: 420, y: 272, face: 1 },
      { zone: 'right_outer_back', isOuter: true, x: 140, y: 465, face: 1 },
      { zone: 'right_outer_bottom', isOuter: true, x: 420, y: 656, face: 1 },
    ];

    this.config.leftRoster.forEach((def, idx) => {
      const slot = leftZones[idx];
      this.players.push(
        this.createPlayerEntity(
          `L_${idx}`,
          def,
          leftTeam.uniformMain,
          leftTeam.uniformTrim,
          leftTeam.pantsColor,
          'left',
          slot.zone,
          idx,
          slot.isOuter,
          slot.x,
          slot.y,
          slot.face
        )
      );
    });

    this.config.rightRoster.forEach((def, idx) => {
      const slot = rightZones[idx];
      this.players.push(
        this.createPlayerEntity(
          `R_${idx}`,
          def,
          rightTeam.uniformMain,
          rightTeam.uniformTrim,
          rightTeam.pantsColor,
          'right',
          slot.zone,
          idx,
          slot.isOuter,
          slot.x,
          slot.y,
          slot.face
        )
      );
    });

    this.activeLeftUid = this.players.find((p) => p.side === 'left' && !p.isOuter)?.uid ?? null;
    this.activeRightUid = this.players.find((p) => p.side === 'right' && !p.isOuter)?.uid ?? null;
  }

  private createPlayerEntity(
    uid: string,
    def: CharacterDef,
    teamColorMain: string,
    teamColorTrim: string,
    teamPantsColor: string,
    side: TeamSide,
    zone: CourtZone,
    slotIndex: number,
    isOuter: boolean,
    x: number,
    y: number,
    facing: 1 | -1
  ): PlayerEntity {
    return {
      uid,
      def,
      teamColorMain,
      teamColorTrim,
      teamPantsColor,
      side,
      zone,
      slotIndex,
      isOuter,
      x,
      y,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      facing,
      hp: def.stats.hp,
      maxHp: def.stats.hp,
      alive: true,
      eliminated: false,
      isDashing: false,
      dashDistAccum: 0,
      runSteps: 0,
      animTimer: 0,
      isGroundSweetSpot: false,
      isAirSweetSpot: false,
      throwWindupTimer: 0,
      pendingThrowType: null,
      pendingPassTargetUid: null,
      pendingPassLob: false,
      throwReleaseTimer: 0,
      catchTimer: 0,
      catchCooldown: 0,
      catchSkidTimer: 0,
      duckTimer: 0,
      hitStunTimer: 0,
      squashedTimer: 0,
      frozenTimer: 0,
      invulnTimer: 0,
      juggleCount: 0,
      inAirHit: false,
      angelTimer: 0,
      angelYOffset: 0,
      flashTimer: 0,
      damageDealt: 0,
      knockouts: 0,
      catches: 0,
      supersThrown: 0,
      aiThinkTimer: Math.random() * 0.4,
      aiActionCooldown: 0.25,
      aiDesiredSteps: 0,
      aiWillJumpSuper: false,
      aiTargetPos: null,
    };
  }

  public start(): void {
    const stageTeam = getTeamById(this.config.stageTeamId);
    nuAudio.startBgm(this.config.mode === 'club_brawl' ? 10 : stageTeam.musicTrackIndex);
    nuAudio.setCrisisMode(false);
    nuAudio.playWhistle();
    this.addFloatingText(COURT.centerX, 390, 60, 'PLAY BALL!!', '#ffb703', 1.45);
    this.lastTimestamp = performance.now();
    const tick = (now: number) => {
      this.rafId = requestAnimationFrame(tick);
      const rawDt = Math.min(0.05, Math.max(0, (now - this.lastTimestamp) / 1000));
      this.lastTimestamp = now;

      if (!this.paused && !this.ended) {
        this.accumulator += rawDt;
        const fixedDt = 1 / 60;
        while (this.accumulator >= fixedDt) {
          this.step(fixedDt, now);
          this.accumulator -= fixedDt;
          this.input.endFrame();
        }
      }

      this.render();
    };
    this.rafId = requestAnimationFrame(tick);
    this.emitHud();
  }

  public destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    nuAudio.setCrisisMode(false);
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public isPaused(): boolean {
    return this.paused;
  }

  public getActiveLeftFacing(): -1 | 1 {
    const p = this.players.find((pl) => pl.uid === this.activeLeftUid && pl.alive);
    return p?.facing ?? 1;
  }

  private step(dt: number, nowMs: number): void {
    this.elapsedSec += dt;

    // Update camera timers even during hitstop
    this.cam.shakeTimer = Math.max(0, this.cam.shakeTimer - dt);
    this.cam.crowdCheerTimer = Math.max(0, this.cam.crowdCheerTimer - dt);
    this.cam.hitFlashTimer = Math.max(0, this.cam.hitFlashTimer - dt);

    if (this.banner) {
      this.banner.timer -= dt;
      if (this.banner.timer <= 0) this.banner = null;
    }

    // Smooth camera pan & zoom
    const ballOffset = ((this.ball.x - COURT.centerX) / (CANVAS_W / 2)) * 46;
    this.cam.targetX = Math.max(-46, Math.min(46, ballOffset));
    this.cam.targetZoom =
      this.ball.isSuper && this.ball.state === 'thrown' ? 1.045 : 1.0;
    this.cam.x += (this.cam.targetX - this.cam.x) * Math.min(1, dt * 6);
    this.cam.zoom += (this.cam.targetZoom - this.cam.zoom) * Math.min(1, dt * 7);

    // Hitstop freeze frames for heavy impact punch!
    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      this.updateParticlesAndTexts(dt * 0.4);
      return;
    }

    if (this.openingDelay > 0) {
      this.openingDelay -= dt;
      updateBallMotion(dt, this.ball, this.players, this.stage, this.config.mode, this.particles);
      this.updateParticlesAndTexts(dt);
      return;
    }

    this.matchClockSec += dt;

    // Sample human inputs
    const hasTwoHumans =
      this.config.rightController === 'p2' ||
      (this.config.mode === 'club_brawl' &&
        (this.config.brawlControllers?.includes('p2') ?? false));
    const p1Input = this.input.samplePlayer(0, hasTwoHumans, nowMs);
    const p2Input = this.input.samplePlayer(1, hasTwoHumans, nowMs);

    // Update active player cursors
    this.updateActiveCursors();

    // Update all players
    for (const p of this.players) {
      if (p.eliminated) continue;
      this.updatePlayer(p, dt, p1Input, p2Input);
    }

    // Ball motion & collisions
    updateBallMotion(dt, this.ball, this.players, this.stage, this.config.mode, this.particles);
    this.checkBallPickupsAndCollisions();

    // Particles & floating texts
    this.updateParticlesAndTexts(dt);

    // Check Crisis Mode & Victory / Time Limit
    this.evaluateMatchState();

    // Throttled HUD updates (~15Hz)
    this.hudThrottle += dt;
    if (this.hudThrottle >= 0.065) {
      this.hudThrottle = 0;
      this.emitHud();
    }
  }

  private updateActiveCursors(): void {
    if (this.config.mode === 'club_brawl') {
      // Brawl cursors remain on the human players
      return;
    }

    // Helper for either side
    const pickActive = (side: 'left' | 'right', currentUid: string | null): string | null => {
      // 1. If our team holds the ball, control the holder
      if (this.ball.state === 'held' && this.ball.holderUid) {
        const holder = this.players.find((p) => p.uid === this.ball.holderUid);
        if (holder && holder.side === side && holder.alive) {
          return holder.uid;
        }
      }
      // 2. If pass in flight to our player, switch control to receiver for alley-oop!
      if (this.ball.state === 'passed' && this.ball.throwerSide === side && this.ball.targetUid) {
        const rec = this.players.find((p) => p.uid === this.ball.targetUid && p.alive);
        if (rec) return rec.uid;
      }
      // 3. If enemy ball thrown at our inner court, focus on targeted defender!
      if (this.ball.state === 'thrown' && this.ball.throwerSide !== side) {
        if (this.ball.targetUid) {
          const tgt = this.players.find((p) => p.uid === this.ball.targetUid && p.alive && !p.isOuter);
          if (tgt) return tgt.uid;
        }
        const aliveInners = this.players.filter((p) => p.side === side && !p.isOuter && p.alive);
        if (aliveInners.length > 0) {
          aliveInners.sort(
            (a, b) => Math.hypot(a.x - this.ball.x, a.y - this.ball.y) - Math.hypot(b.x - this.ball.x, b.y - this.ball.y)
          );
          return aliveInners[0].uid;
        }
      }
      // 4. Free ball: select closest alive player on our team in that zone
      if (this.ball.state === 'free') {
        const ballInPerimeter =
          this.ball.y < COURT.innerMinY - 4 ||
          this.ball.y > COURT.innerMaxY + 4 ||
          this.ball.x < COURT.innerLeftMinX - 4 ||
          this.ball.x > COURT.innerRightMaxX + 4;
        const ballOnMyInner =
          !ballInPerimeter &&
          ((side === 'left' && this.ball.x < COURT.centerX) ||
            (side === 'right' && this.ball.x >= COURT.centerX));

        const pool = this.players.filter((p) => {
          if (p.side !== side || !p.alive) return false;
          if (ballOnMyInner) return !p.isOuter;
          if (ballInPerimeter) return p.isOuter;
          return !p.isOuter;
        });
        if (pool.length > 0) {
          pool.sort(
            (a, b) => Math.hypot(a.x - this.ball.x, a.y - this.ball.y) - Math.hypot(b.x - this.ball.x, b.y - this.ball.y)
          );
          return pool[0].uid;
        }
      }

      // Fallback keep existing if alive, else first alive inner
      const cur = this.players.find((p) => p.uid === currentUid && p.alive);
      if (cur) return cur.uid;
      return this.players.find((p) => p.side === side && p.alive && !p.isOuter)?.uid ?? null;
    };

    this.activeLeftUid = pickActive('left', this.activeLeftUid);
    this.activeRightUid = pickActive('right', this.activeRightUid);
  }

  private getPlayerController(p: PlayerEntity): ControllerType {
    if (this.config.mode === 'club_brawl') {
      const ctrl = this.config.brawlControllers?.[p.slotIndex] ?? 'cpu';
      return ctrl;
    }
    if (p.side === 'left' && this.config.leftController === 'p1' && p.uid === this.activeLeftUid) {
      return 'p1';
    }
    if (p.side === 'right' && this.config.rightController === 'p2' && p.uid === this.activeRightUid) {
      return 'p2';
    }
    return 'cpu';
  }

  private updatePlayer(
    p: PlayerEntity,
    dt: number,
    p1Input: PlayerInput,
    p2Input: PlayerInput
  ): void {
    // Angel ascending state
    if (!p.alive) {
      p.angelTimer -= dt;
      p.angelYOffset += 95 * dt;
      if (p.angelTimer <= 0) {
        p.eliminated = true;
      }
      return;
    }

    // Timers tick down
    p.throwReleaseTimer = Math.max(0, p.throwReleaseTimer - dt);
    p.catchTimer = Math.max(0, p.catchTimer - dt);
    p.catchCooldown = Math.max(0, p.catchCooldown - dt);
    p.catchSkidTimer = Math.max(0, p.catchSkidTimer - dt);
    p.duckTimer = Math.max(0, p.duckTimer - dt);
    p.hitStunTimer = Math.max(0, p.hitStunTimer - dt);
    p.squashedTimer = Math.max(0, p.squashedTimer - dt);
    p.frozenTimer = Math.max(0, p.frozenTimer - dt);
    p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    p.flashTimer = Math.max(0, p.flashTimer - dt);

    // Pending throw windup
    if (p.throwWindupTimer > 0) {
      p.throwWindupTimer -= dt;
      if (p.throwWindupTimer <= 0 && p.pendingThrowType) {
        this.executePendingThrow(p);
      }
    }

    // Decide input source (Human vs AI)
    const ctrl = this.getPlayerController(p);
    let moveX = 0;
    let moveY = 0;
    let dash = false;
    let throwPress = false;
    let passPress = false;
    let jumpPress = false;

    if (ctrl === 'p1') {
      moveX = p1Input.moveX;
      moveY = p1Input.moveY;
      dash = p1Input.dash;
      throwPress = p1Input.throwJustPressed;
      passPress = p1Input.passJustPressed;
      jumpPress = p1Input.jumpJustPressed;
    } else if (ctrl === 'p2') {
      moveX = p2Input.moveX;
      moveY = p2Input.moveY;
      dash = p2Input.dash;
      throwPress = p2Input.throwJustPressed;
      passPress = p2Input.passJustPressed;
      jumpPress = p2Input.jumpJustPressed;
    } else {
      const ai = computeAiCommand(
        p,
        dt,
        this.ball,
        this.players,
        this.config.difficulty,
        this.config.mode
      );
      moveX = ai.moveX;
      moveY = ai.moveY;
      dash = ai.dash;
      throwPress = ai.throwPress;
      passPress = ai.passPress;
      jumpPress = ai.jumpPress;
    }

    const locked =
      p.hitStunTimer > 0 ||
      p.squashedTimer > 0 ||
      p.frozenTimer > 0 ||
      p.catchSkidTimer > 0 ||
      p.throwWindupTimer > 0;

    const holdingBall = this.ball.state === 'held' && this.ball.holderUid === p.uid;

    // Trigger Actions
    if (!locked) {
      // Jump
      if (jumpPress && p.z === 0) {
        p.vz = 565 * this.stage.jumpMod;
        p.duckTimer = 0;
        nuAudio.playJump();
      }

      if (holdingBall) {
        if (throwPress) {
          // Determine normal vs ground super vs air super!
          let tType: 'normal' | 'ground_super' | 'air_super' = 'normal';
          if (p.z > 12 && p.isAirSweetSpot) {
            tType = 'air_super';
          } else if (p.z === 0 && p.isGroundSweetSpot) {
            tType = 'ground_super';
          }
          p.pendingThrowType = tType;
          p.throwWindupTimer = tType === 'normal' ? 0.06 : 0.08;
        } else if (passPress && this.config.mode !== 'club_brawl') {
          const target = findPassTeammate(p, this.players, moveX, moveY);
          if (target) {
            p.pendingThrowType = 'pass';
            p.pendingPassTargetUid = target.uid;
            p.pendingPassLob = p.z > 8 || (p.isDashing && moveY < 0);
            p.throwWindupTimer = 0.05;
          }
        }
      } else {
        // Defense! Catch or Duck
        if (throwPress && p.catchCooldown <= 0 && !p.isOuter) {
          const baseCatchWin = 0.24 + (p.def.stats.cth / 10) * 0.11;
          const superFactor =
            this.ball.isSuper && this.ball.magicId
              ? getMagicShotDef(this.ball.magicId).catchWindowMult
              : 1.0;
          p.catchTimer = baseCatchWin * superFactor;
          p.catchCooldown = 0.34;
        } else if (passPress && p.z === 0 && !p.isOuter) {
          p.duckTimer = 0.38;
        }
      }
    }

    // Horizontal & Depth Movement
    const walkSpeed = (165 + p.def.stats.spd * 12) * this.stage.speedMod;
    const dashSpeed = walkSpeed * 1.72;

    if (!locked && p.duckTimer <= 0) {
      const allowVerticalDash = p.zone.endsWith('outer_back');
      const movingEnough = moveX !== 0 || (allowVerticalDash && moveY !== 0);

      if (dash && movingEnough) {
        p.isDashing = true;
      } else if (!movingEnough && p.z === 0) {
        p.isDashing = false;
      } else if (!dash && p.z === 0) {
        p.isDashing = false;
      }

      const spd = p.isDashing ? dashSpeed : walkSpeed;
      const len = Math.hypot(moveX, moveY) || 1;
      const targetVx = (moveX / len) * (moveX === 0 && moveY === 0 ? 0 : spd);
      const targetVy = (moveY / len) * (moveX === 0 && moveY === 0 ? 0 : spd * 0.72);

      // Ice terrain friction inertia!
      const accel = p.z > 0 ? 6 : 22 * this.stage.friction;
      p.vx += (targetVx - p.vx) * Math.min(1, dt * accel);
      p.vy += (targetVy - p.vy) * Math.min(1, dt * accel);

      if (moveX !== 0 && !holdingBall) {
        p.facing = moveX > 0 ? 1 : -1;
      } else if (moveX !== 0 && holdingBall) {
        p.facing = moveX > 0 ? 1 : -1;
      }
    } else {
      // Friction slide when stunned, skidding, or ducking
      const slideDrag = p.catchSkidTimer > 0 ? 3.8 / this.stage.skidMult : 8 * this.stage.friction;
      p.vx *= Math.max(0, 1 - dt * slideDrag);
      p.vy *= Math.max(0, 1 - dt * slideDrag);
      p.isDashing = false;
    }

    // Integrate X, Y, Z
    const prevX = p.x;
    const prevY = p.y;
    p.x += p.vx * dt;
    p.y += p.vy * dt;

    if (p.z > 0 || p.vz !== 0) {
      p.z += p.vz * dt;
      p.vz -= GRAVITY * dt;
      if (p.z <= 0) {
        p.z = 0;
        p.vz = 0;
        p.juggleCount = 0;
        p.inAirHit = false;
        if (p.hp <= 0) {
          this.triggerAngelKnockout(p);
        }
      }
    } else if (p.hp <= 0 && p.hitStunTimer <= 0 && p.squashedTimer <= 0) {
      this.triggerAngelKnockout(p);
    }

    clampPlayerToZone(p);

    // Outer fielders face inward when standing still
    if (p.isOuter && Math.abs(p.vx) < 20 && Math.abs(p.vy) < 20) {
      p.facing = p.side === 'left' ? -1 : 1;
      if (p.zone.endsWith('outer_top') || p.zone.endsWith('outer_bottom')) {
        p.facing = p.x > COURT.centerX ? -1 : 1;
      }
    }

    // Dash step counting & sweet spots
    const movedDist = Math.hypot(p.x - prevX, p.y - prevY);
    if (Math.hypot(p.vx, p.vy) > 26) {
      p.animTimer += dt * (p.isDashing ? 1.55 : 1.0);
    }

    if (p.isDashing && p.z === 0) {
      p.dashDistAccum += movedDist;
      if (p.dashDistAccum >= 27) {
        p.dashDistAccum -= 27;
        p.runSteps++;
        spawnTerrainDust(this.particles, p.x, p.y, this.stage, 2);
        nuAudio.playStep(this.stage.terrain);
        if (p.runSteps === 5 && holdingBall) {
          nuAudio.playSweetSpot(false);
          if (ctrl === 'p1') nuAudio.haptic(12);
        }
      }
    } else if (!p.isDashing && p.z === 0) {
      p.runSteps = 0;
      p.dashDistAccum = 0;
    }

    const prevAirSpot = p.isAirSweetSpot;
    p.isGroundSweetSpot = holdingBall && p.z === 0 && p.runSteps >= 5 && p.runSteps <= 8;
    p.isAirSweetSpot = holdingBall && p.z > 24 && Math.abs(p.vz) < 165 && (p.isDashing || p.runSteps >= 2);
    if (!prevAirSpot && p.isAirSweetSpot) {
      nuAudio.playSweetSpot(true);
      if (ctrl === 'p1') nuAudio.haptic(14);
    }
  }

  private executePendingThrow(p: PlayerEntity): void {
    const tType = p.pendingThrowType;
    p.pendingThrowType = null;
    if (!tType) return;

    if (tType === 'pass') {
      const target = this.players.find((t) => t.uid === p.pendingPassTargetUid && t.alive);
      if (target) {
        launchBallPass(p, target, this.ball, p.pendingPassLob);
        p.throwReleaseTimer = 0.16;
      }
      p.runSteps = 0;
      p.isDashing = false;
      return;
    }

    const bannerInfo = launchBallThrow(
      p,
      this.ball,
      this.players,
      this.config.mode,
      tType,
      0,
      this.particles
    );

    p.throwReleaseTimer = 0.2;
    p.runSteps = 0;
    p.isDashing = false;
    p.isGroundSweetSpot = false;
    p.isAirSweetSpot = false;

    if (bannerInfo) {
      this.banner = {
        title: bannerInfo.bannerTitle,
        subtitle: bannerInfo.bannerSub,
        accentColor: bannerInfo.bannerColor,
        timer: 1.45,
        maxTimer: 1.45,
      };
      this.cam.shakeTimer = 0.22;
      this.cam.shakeMag = 7;
      this.cam.crowdCheerTimer = 1.3;
      nuAudio.haptic([18, 20, 26]);
    }
  }

  private checkBallPickupsAndCollisions(): void {
    // 1. Free ball pickup
    if (this.ball.state === 'free') {
      for (const p of this.players) {
        if (!p.alive || p.hitStunTimer > 0 || p.squashedTimer > 0 || p.frozenTimer > 0) continue;
        const dist = Math.hypot(p.x - this.ball.x, p.y - this.ball.y);
        if (dist < 42 && this.ball.z < p.z + 58) {
          this.ball.state = 'held';
          this.ball.holderUid = p.uid;
          this.ball.isSuper = false;
          this.ball.magicId = null;
          this.ball.throwerUid = null;
          this.ball.throwerSide = null;
          return;
        }
      }
      return;
    }

    // 2. Friendly Pass Catch
    if (this.ball.state === 'passed') {
      for (const p of this.players) {
        if (!p.alive || p.side !== this.ball.throwerSide || p.uid === this.ball.throwerUid) continue;
        const dist = Math.hypot(p.x - this.ball.x, p.y - this.ball.y);
        if (dist < 44 && Math.abs(this.ball.z - (p.z + 24)) < 54) {
          this.ball.state = 'held';
          this.ball.holderUid = p.uid;
          this.ball.isSuper = false;
          this.ball.magicId = null;
          nuAudio.playCatch(false);
          return;
        }
      }
      return;
    }

    // 3. Thrown ball Catch / Dodge / Hit!
    if (this.ball.state === 'thrown') {
      for (const p of this.players) {
        if (!p.alive || p.eliminated || p.invulnTimer > 0) continue;
        if (p.uid === this.ball.throwerUid) continue;
        if (this.config.mode !== 'club_brawl' && (p.side === this.ball.throwerSide || p.isOuter)) {
          continue;
        }
        if (this.ball.hasPiercedUids.includes(p.uid)) continue;

        const distXY = Math.hypot(p.x - this.ball.x, (p.y - this.ball.y) * 1.25);
        const zMin = p.z - 8;
        const zMax = p.z + (p.duckTimer > 0 ? 22 : 52);

        if (distXY < 36 && this.ball.z >= zMin && this.ball.z <= zMax + 14) {
          // Check ducking dodge
          if (p.duckTimer > 0 && !this.ball.ignoreDuck && this.ball.z > p.z + 18) {
            this.addFloatingText(p.x, p.y, p.z + 65, '閃避！', '#fde047', 0.9);
            this.ball.hasPiercedUids.push(p.uid);
            continue;
          }

          // Check Catch!
          if (p.catchTimer > 0 && p.hitStunTimer <= 0 && p.squashedTimer <= 0 && p.frozenTimer <= 0) {
            const wasSuper = this.ball.isSuper;
            const skidDir = Math.sign(this.ball.vx) || -p.facing;
            p.catches++;
            p.catchTimer = 0;
            p.catchSkidTimer = wasSuper ? 0.28 : 0.18;
            p.vx = skidDir * (wasSuper ? 290 : 170) * this.stage.skidMult;
            p.facing = skidDir > 0 ? -1 : 1;

            this.ball.state = 'held';
            this.ball.holderUid = p.uid;
            this.ball.isSuper = false;
            this.ball.magicId = null;
            this.ball.trail = [];

            this.hitstopTimer = wasSuper ? 0.11 : 0.05;
            this.cam.shakeTimer = wasSuper ? 0.2 : 0.1;
            this.cam.shakeMag = wasSuper ? 7 : 3;
            this.cam.crowdCheerTimer = 1.4;
            spawnBurstParticles(this.particles, p.x, p.y, p.z + 28, '#ffb703', wasSuper ? 14 : 7, 'spark');
            spawnTerrainDust(this.particles, p.x, p.y, this.stage, 5);
            this.addFloatingText(p.x, p.y, p.z + 75, wasSuper ? '魔球接殺！！' : 'NICE CATCH!', '#ffb703', wasSuper ? 1.25 : 1.0);
            nuAudio.playCatch(wasSuper);
            return;
          }

          // HIT!
          this.applyBallHit(p);
          return;
        }
      }
    }
  }

  private applyBallHit(victim: PlayerEntity): void {
    const thrower = this.players.find((t) => t.uid === this.ball.throwerUid);
    const shotDef = this.ball.isSuper && this.ball.magicId ? getMagicShotDef(this.ball.magicId) : null;

    const defReduce = Math.floor(victim.def.stats.def * 0.55);
    const damage = Math.max(2, this.ball.damage - defReduce);
    victim.hp = Math.max(0, victim.hp - damage);
    victim.flashTimer = 0.18;
    victim.invulnTimer = 0.24;

    if (thrower) {
      thrower.damageDealt += damage;
      if (victim.hp <= 0) {
        thrower.knockouts++;
      }
    }

    const hitDir = Math.sign(this.ball.vx) || (victim.x > COURT.centerX ? 1 : -1);
    const wasAirborne = victim.z > 16;
    if (wasAirborne) {
      victim.juggleCount++;
    }

    const effect = shotDef?.hitEffect ?? 'heavy_skid';
    if (effect === 'squash_flat') {
      victim.squashedTimer = 1.65;
      victim.hitStunTimer = 0;
      victim.vx = 0;
      victim.vy = 0;
      victim.z = 0;
      this.addFloatingText(victim.x, victim.y, 70, `壓扁！ -${damage}`, '#fb923c', 1.2);
    } else if (effect === 'freeze_stun') {
      victim.frozenTimer = 1.25;
      victim.hitStunTimer = 0.48;
      victim.vx = hitDir * 180;
      victim.vz = 140;
      this.addFloatingText(victim.x, victim.y, victim.z + 72, `凍結！ -${damage}`, '#38bdf8', 1.15);
    } else if (effect === 'launch_high' || effect === 'vortex_juggle') {
      victim.hitStunTimer = 0.85;
      victim.vx = hitDir * 220;
      victim.vz = 560;
      this.addFloatingText(
        victim.x,
        victim.y,
        victim.z + 75,
        wasAirborne ? `空中追擊 x${victim.juggleCount}! -${damage}` : `擊飛！ -${damage}`,
        '#f43f5e',
        1.2
      );
    } else if (effect === 'lightning_drop') {
      victim.hitStunTimer = 0.65;
      victim.vx = hitDir * 140;
      victim.vz = 320;
      this.addFloatingText(victim.x, victim.y, victim.z + 75, `落雷重擊！ -${damage}`, '#fde047', 1.25);
    } else {
      victim.hitStunTimer = 0.6;
      victim.vx = hitDir * this.ball.powerKnockback * 0.8;
      victim.vz = wasAirborne ? 460 : 320;
      this.addFloatingText(
        victim.x,
        victim.y,
        victim.z + 72,
        wasAirborne ? `AIR COMBO! -${damage}` : `-${damage}`,
        this.ball.isSuper ? '#ef4444' : '#ffffff',
        this.ball.isSuper ? 1.2 : 1.0
      );
    }

    // Impact feedback
    this.hitstopTimer = this.ball.isSuper ? 0.12 : 0.055;
    this.cam.shakeTimer = this.ball.isSuper ? 0.28 : 0.14;
    this.cam.shakeMag = this.ball.isSuper ? 13 : 6;
    this.cam.hitFlashTimer = this.ball.isSuper ? 0.12 : 0.05;
    this.cam.crowdCheerTimer = 1.6;

    spawnBurstParticles(
      this.particles,
      victim.x,
      victim.y,
      victim.z + 28,
      shotDef?.primaryColor ?? '#ef4444',
      this.ball.isSuper ? 22 : 10,
      'spark'
    );
    nuAudio.playHit(this.ball.isSuper);
    if (this.ball.isSuper || victim.side === 'left') {
      nuAudio.haptic(this.ball.isSuper ? [24, 18, 32] : 18);
    }

    // Piercing vs bounce off
    if (shotDef?.piercing) {
      this.ball.hasPiercedUids.push(victim.uid);
    } else {
      this.ball.state = 'free';
      this.ball.isSuper = false;
      this.ball.magicId = null;
      this.ball.vx = -hitDir * 165;
      this.ball.vy = (Math.random() - 0.5) * 140;
      this.ball.vz = 285;
      this.ball.throwerUid = null;
      this.ball.throwerSide = null;
    }
  }

  private triggerAngelKnockout(p: PlayerEntity): void {
    if (!p.alive) return;
    p.alive = false;
    p.angelTimer = 1.85;
    p.angelYOffset = 0;
    this.addFloatingText(p.x, p.y, 85, `${p.def.name} OUT!!`, '#fef08a', 1.35);
    nuAudio.playAngel();

    // If they happened to hold the ball, drop it free
    if (this.ball.state === 'held' && this.ball.holderUid === p.uid) {
      this.ball.state = 'free';
      this.ball.holderUid = null;
      this.ball.vz = 220;
    }
  }

  private updateParticlesAndTexts(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.z = Math.max(0, pt.z + pt.vz * dt);
      pt.vz -= pt.gravity * dt;
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      ft.z += 44 * dt;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }
  }

  private addFloatingText(
    x: number,
    y: number,
    z: number,
    text: string,
    color: string,
    scale = 1.0
  ): void {
    this.floatingTexts.push({
      x,
      y,
      z,
      text,
      color,
      life: 1.05,
      maxLife: 1.05,
      scale,
    });
  }

  private evaluateMatchState(): void {
    if (this.ended) return;

    if (this.config.mode === 'club_brawl') {
      const alivePlayers = this.players.filter((p) => p.alive);
      nuAudio.setCrisisMode(alivePlayers.length <= 2);

      const timeUp =
        this.config.timeLimitSeconds > 0 && this.matchClockSec >= this.config.timeLimitSeconds;
      if (alivePlayers.length <= 1 || timeUp) {
        this.finishMatch(alivePlayers.length === 1 ? 'brawl' : 'draw');
      }
      return;
    }

    const leftAlive = this.players.filter((p) => p.side === 'left' && !p.isOuter && p.alive);
    const rightAlive = this.players.filter((p) => p.side === 'right' && !p.isOuter && p.alive);

    // Classic Nekketsu Crisis Speedup when either side is down to 1 survivor!
    nuAudio.setCrisisMode(leftAlive.length === 1 || rightAlive.length === 1);

    const timeUp =
      this.config.timeLimitSeconds > 0 && this.matchClockSec >= this.config.timeLimitSeconds;

    if (leftAlive.length === 0 || rightAlive.length === 0 || timeUp) {
      let winner: TeamSide | 'draw' = 'draw';
      if (leftAlive.length > rightAlive.length) {
        winner = 'left';
      } else if (rightAlive.length > leftAlive.length) {
        winner = 'right';
      } else {
        const leftHp = leftAlive.reduce((s, p) => s + p.hp, 0);
        const rightHp = rightAlive.reduce((s, p) => s + p.hp, 0);
        if (leftHp > rightHp) winner = 'left';
        else if (rightHp > leftHp) winner = 'right';
      }
      this.finishMatch(winner);
    }
  }

  private finishMatch(winnerSide: TeamSide | 'draw'): void {
    if (this.ended) return;
    this.ended = true;
    nuAudio.setCrisisMode(false);
    nuAudio.playWhistle();

    const leftTeam = getTeamById(this.config.leftTeamId);
    const rightTeam = getTeamById(this.config.rightTeamId);

    const sortedByMvp = [...this.players].sort(
      (a, b) => b.damageDealt + b.knockouts * 45 - (a.damageDealt + a.knockouts * 45)
    );
    const mvp = sortedByMvp[0] ?? this.players[0];

    const summary: MatchSummary = {
      winnerSide,
      mode: this.config.mode,
      durationSeconds: Math.round(this.matchClockSec),
      leftAliveCount: this.players.filter((p) => p.side === 'left' && !p.isOuter && p.alive).length,
      rightAliveCount: this.players.filter((p) => p.side === 'right' && !p.isOuter && p.alive).length,
      mvpName: mvp.def.name,
      mvpTeamName:
        this.config.mode === 'club_brawl'
          ? '社團大亂鬥冠軍戰'
          : mvp.side === 'left'
            ? leftTeam.name
            : rightTeam.name,
      mvpDamage: mvp.damageDealt,
      mvpKos: mvp.knockouts,
      mvpCatches: mvp.catches,
      playerStats: this.players.map((p) => ({
        name: p.def.name,
        side: p.side,
        damageDealt: p.damageDealt,
        knockouts: p.knockouts,
        catches: p.catches,
        supersThrown: p.supersThrown,
        alive: p.alive,
      })),
      newlyUnlockedTeamId: null,
      worldTourCompleted: false,
    };

    this.emitHud();
    setTimeout(() => {
      this.onMatchEnd(summary);
    }, 850);
  }

  private emitHud(): void {
    const leftTeam = getTeamById(this.config.leftTeamId);
    const rightTeam = getTeamById(this.config.rightTeamId);

    const leftInners = this.players.filter((p) => p.side === 'left' && !p.isOuter);
    const rightInners = this.players.filter((p) => p.side === 'right' && !p.isOuter);

    const activeLeft = this.players.find((p) => p.uid === this.activeLeftUid);

    const timeRemaining =
      this.config.timeLimitSeconds > 0
        ? Math.max(0, Math.ceil(this.config.timeLimitSeconds - this.matchClockSec))
        : -1;

    const crisisActive =
      this.config.mode === 'club_brawl'
        ? this.players.filter((p) => p.alive).length <= 2
        : leftInners.filter((p) => p.alive).length === 1 ||
          rightInners.filter((p) => p.alive).length === 1;

    this.onHudUpdate({
      elapsedSeconds: Math.floor(this.matchClockSec),
      timeRemaining,
      leftTeamName: leftTeam.name,
      rightTeamName: rightTeam.name,
      leftShort: leftTeam.shortName,
      rightShort: rightTeam.shortName,
      leftColor: leftTeam.uniformTrim,
      rightColor: rightTeam.uniformTrim,
      crisisActive,
      mode: this.config.mode,
      stageName: this.stage.name,
      terrainLabel: this.stage.terrainLabel,
      leftInners: leftInners.map((p) => ({
        id: p.def.id,
        name: p.def.name,
        hp: p.hp,
        maxHp: p.maxHp,
        alive: p.alive,
        teamId: p.def.teamId,
        isActive: p.uid === this.activeLeftUid,
      })),
      rightInners: rightInners.map((p) => ({
        id: p.def.id,
        name: p.def.name,
        hp: p.hp,
        maxHp: p.maxHp,
        alive: p.alive,
        teamId: p.def.teamId,
        isActive: p.uid === this.activeRightUid,
      })),
      brawlPlayers:
        this.config.mode === 'club_brawl'
          ? this.players.map((p) => ({
              id: p.def.id,
              name: p.def.name,
              hp: p.hp,
              maxHp: p.maxHp,
              alive: p.alive,
              controller: this.config.brawlControllers?.[p.slotIndex] ?? 'cpu',
              color: p.teamColorTrim,
            }))
          : [],
      activeLeftCharacter: activeLeft
        ? {
            name: activeLeft.def.name,
            groundSuperName: getMagicShotDef(activeLeft.def.groundSuper).name,
            airSuperName: getMagicShotDef(activeLeft.def.airSuper).name,
          }
        : null,
    });
  }

  private render(): void {
    const hasHumanRight =
      this.config.rightController === 'p2' ||
      (this.config.mode === 'club_brawl' &&
        (this.config.brawlControllers?.includes('p2') ?? false));

    renderMatchFrame(
      this.ctx,
      this.stage,
      this.config.mode,
      this.players,
      this.ball,
      this.particles,
      this.floatingTexts,
      this.banner,
      this.cam,
      this.elapsedSec,
      this.activeLeftUid,
      this.activeRightUid,
      hasHumanRight
    );
  }
}
