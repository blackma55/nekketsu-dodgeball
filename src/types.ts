export type GameMode = 'world_tour' | 'free_battle' | 'club_brawl';

export type Difficulty = 'normal' | 'hotblooded' | 'hell';

export type ControllerType = 'p1' | 'p2' | 'cpu';

export type TeamSide = 'left' | 'right' | 'brawl';

export type CourtZone =
  | 'left_inner'
  | 'right_inner'
  | 'left_outer_top'
  | 'left_outer_bottom'
  | 'left_outer_back'
  | 'right_outer_top'
  | 'right_outer_bottom'
  | 'right_outer_back'
  | 'brawl_arena';

export type TerrainType =
  | 'wood'
  | 'dirt'
  | 'grass'
  | 'sandstone'
  | 'ice'
  | 'stone'
  | 'snow'
  | 'mud'
  | 'neon'
  | 'lava';

export type MagicShotId =
  | 'mach_pierce'
  | 'nuts_compress'
  | 'upper_sky'
  | 'meteor_dive'
  | 'phantom_vanish'
  | 'royal_boomerang'
  | 'cobra_zig'
  | 'brahma_crush'
  | 'blizzard_freeze'
  | 'mjolnir_thunder'
  | 'mirage_triple'
  | 'taiji_vortex'
  | 'rocket_boost'
  | 'iron_cannon'
  | 'cheetah_stopgo'
  | 'homing_fang'
  | 'sonic_laser'
  | 'shadow_omega';

export type HitEffectType =
  | 'pierce_blast'
  | 'launch_high'
  | 'squash_flat'
  | 'freeze_stun'
  | 'vortex_juggle'
  | 'heavy_skid'
  | 'lightning_drop';

export interface MagicShotDef {
  id: MagicShotId;
  name: string;
  englishName: string;
  triggerType: 'ground' | 'air';
  description: string;
  speedMultiplier: number;
  damageBonus: number;
  catchWindowMult: number;
  ignoresDuck: boolean;
  piercing: boolean;
  hitEffect: HitEffectType;
  primaryColor: string;
  secondaryColor: string;
  glowColor: string;
  shape: 'compressed' | 'flame' | 'lightning' | 'vortex' | 'dark' | 'ice' | 'normal';
}

export type HairStyle =
  | 'pompadour'
  | 'spiky'
  | 'short'
  | 'bandana'
  | 'turban'
  | 'viking'
  | 'pigtail'
  | 'ushanka'
  | 'dreads'
  | 'slick'
  | 'afro'
  | 'shadow_hood';

export interface CharacterStats {
  hp: number;   // Max HP (e.g. 60 - 115)
  pwr: number;  // Shot power (1 - 10)
  cth: number;  // Catch window & stability (1 - 10)
  crv: number;  // Curve / tracking & super speed (1 - 10)
  spd: number;  // Movement speed (1 - 10)
  def: number;  // Damage reduction & knockback resist (1 - 10)
}

export interface CharacterDef {
  id: string;
  name: string;
  teamId: string;
  roleTitle: string;
  skinColor: string;
  hairColor: string;
  hairStyle: HairStyle;
  stats: CharacterStats;
  groundSuper: MagicShotId;
  airSuper: MagicShotId;
  isCaptain?: boolean;
}

export interface StageConfig {
  id: string;
  name: string;
  country: string;
  terrain: TerrainType;
  terrainLabel: string;
  terrainEffectDesc: string;
  friction: number;        // 1.0 = normal, 0.22 = ice, 0.58 = snow
  speedMod: number;        // 1.0 = normal, 0.74 = mud
  jumpMod: number;         // 1.0 = normal, 0.90 = mud
  skidMult: number;        // 1.0 = normal, 2.2 = ice
  floorPrimary: string;
  floorSecondary: string;
  lineColor: string;
  skyTop: string;
  skyBottom: string;
  crowdBg: string;
  accentColor: string;
}

export interface TeamDef {
  id: string;
  name: string;
  shortName: string;
  country: string;
  uniformMain: string;
  uniformTrim: string;
  pantsColor: string;
  skinToneDefault: string;
  motto: string;
  musicTrackIndex: number; // 0..3
  isHiddenBoss?: boolean;
  stage: StageConfig;
  roster: CharacterDef[]; // Always 6 members: [0..2] default inner, [3..5] default outer (top, back, bottom)
}

export type PlayerAnimState =
  | 'idle'
  | 'pant'
  | 'run1'
  | 'run2'
  | 'jump'
  | 'throw_windup'
  | 'throw_release'
  | 'catch_skid'
  | 'duck'
  | 'hit_bulge'
  | 'tumble'
  | 'squashed'
  | 'angel';

export interface PlayerEntity {
  uid: string;
  def: CharacterDef;
  teamColorMain: string;
  teamColorTrim: string;
  teamPantsColor: string;
  side: TeamSide;
  zone: CourtZone;
  slotIndex: number; // 0..5
  isOuter: boolean;

  // 2.5D coordinates: x (horizontal), y (depth on court), z (height above floor >= 0)
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  facing: 1 | -1;

  hp: number;
  maxHp: number;
  alive: boolean; // false when angel ascends or eliminated
  eliminated: boolean;

  // Movement & dash step tracking
  isDashing: boolean;
  dashDistAccum: number;
  runSteps: number;
  animTimer: number;
  isGroundSweetSpot: boolean;
  isAirSweetSpot: boolean;

  // Action timers (seconds)
  throwWindupTimer: number;
  pendingThrowType: 'normal' | 'pass' | 'ground_super' | 'air_super' | null;
  pendingPassTargetUid: string | null;
  pendingPassLob: boolean;
  throwReleaseTimer: number;
  catchTimer: number;
  catchCooldown: number;
  catchSkidTimer: number;
  duckTimer: number;

  // Hit & status timers
  hitStunTimer: number;
  squashedTimer: number;
  frozenTimer: number;
  invulnTimer: number;
  juggleCount: number;
  inAirHit: boolean;
  angelTimer: number;
  angelYOffset: number;
  flashTimer: number;

  // Stats during match
  damageDealt: number;
  knockouts: number;
  catches: number;
  supersThrown: number;

  // AI brain state
  aiThinkTimer: number;
  aiActionCooldown: number;
  aiDesiredSteps: number;
  aiWillJumpSuper: boolean;
  aiTargetPos: { x: number; y: number } | null;
}

export interface BallTrailPoint {
  x: number;
  y: number;
  z: number;
  alpha: number;
  color: string;
  scale: number;
}

export interface BallEntity {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;

  state: 'free' | 'held' | 'thrown' | 'passed';
  holderUid: string | null;
  throwerUid: string | null;
  throwerSide: TeamSide | null;
  targetUid: string | null;

  isSuper: boolean;
  magicId: MagicShotId | null;
  age: number;
  phase: number; // for multi-stage trajectories like rocket_boost, boomerang, stopgo
  pauseTimer: number;
  hasPiercedUids: string[];
  hasBouncedCount: number;
  damage: number;
  powerKnockback: number;
  ignoreDuck: boolean;

  trail: BallTrailPoint[];
}

export interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  gravity: number;
  kind: 'spark' | 'dust' | 'mud' | 'snow' | 'ice' | 'lightning' | 'ring' | 'sweat';
}

export interface FloatingText {
  x: number;
  y: number;
  z: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

export interface SuperBanner {
  title: string;
  subtitle: string;
  accentColor: string;
  timer: number;
  maxTimer: number;
}

export interface MatchConfig {
  mode: GameMode;
  difficulty: Difficulty;
  timeLimitSeconds: number; // 0 = unlimited
  leftTeamId: string;
  rightTeamId: string;
  stageTeamId: string;
  leftController: ControllerType; // 'p1' | 'cpu'
  rightController: ControllerType; // 'cpu' | 'p2'
  leftRoster: CharacterDef[]; // length 6: [0..2] inner, [3..5] outer (top, back, bottom)
  rightRoster: CharacterDef[];
  brawlControllers?: ControllerType[]; // length 6 for club_brawl
  worldTourStageIndex?: number; // 0..8
}

export interface MatchSummary {
  winnerSide: TeamSide | 'draw';
  mode: GameMode;
  durationSeconds: number;
  leftAliveCount: number;
  rightAliveCount: number;
  mvpName: string;
  mvpTeamName: string;
  mvpDamage: number;
  mvpKos: number;
  mvpCatches: number;
  playerStats: Array<{
    name: string;
    side: TeamSide;
    damageDealt: number;
    knockouts: number;
    catches: number;
    supersThrown: number;
    alive: boolean;
  }>;
  newlyUnlockedTeamId: string | null;
  worldTourCompleted: boolean;
}

export interface SaveData {
  unlockedTeamIds: string[];
  worldTourBestStage: number;
  worldTourClears: number;
  allStarRosterIds: string[]; // 6 character IDs
  unlockAllCheated: boolean;
  bgmVolume: number;
  sfxVolume: number;
  bgmMuted: boolean;
}
