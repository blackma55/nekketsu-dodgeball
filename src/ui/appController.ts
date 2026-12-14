import { nuAudio } from '../audio/nuMetalAudio.ts';
import { getMagicShotDef } from '../data/magicShots.ts';
import {
  getAllCharacters,
  getCharacterById,
  getTeamById,
  TEAMS,
  WORLD_TOUR_OPPONENT_IDS,
} from '../data/teams.ts';
import { InputManager, type VirtualKey } from '../engine/input.ts';
import { MatchEngine, type HudSnapshot } from '../engine/matchEngine.ts';
import { renderPortraitToCanvas } from '../graphics/pixelSprites.ts';
import type {
  CharacterDef,
  ControllerType,
  Difficulty,
  GameMode,
  MatchConfig,
  MatchSummary,
  SaveData,
  TeamDef,
} from '../types.ts';

const SAVE_KEY = 'nekketsu_dodgeball_numetal_v1';

const SLOT_LABELS = [
  '內場 1 (先鋒)',
  '內場 2 (中堅)',
  '內場 3 (主將)',
  '外場・上邊線',
  '外場・敵底線',
  '外場・下邊線',
];

function loadSaveData(): SaveData {
  const defaults: SaveData = {
    unlockedTeamIds: ['nekketsu', 'hanazono'],
    worldTourBestStage: 0,
    worldTourClears: 0,
    allStarRosterIds: ['kunio', 'riki', 'ichijo', 'koji', 'hayasaka', 'maeda'],
    unlockAllCheated: false,
    bgmVolume: 0.55,
    sfxVolume: 0.78,
    bgmMuted: false,
  };
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return {
      ...defaults,
      ...parsed,
      unlockedTeamIds: Array.isArray(parsed.unlockedTeamIds)
        ? parsed.unlockedTeamIds
        : defaults.unlockedTeamIds,
      allStarRosterIds:
        Array.isArray(parsed.allStarRosterIds) && parsed.allStarRosterIds.length === 6
          ? parsed.allStarRosterIds
          : defaults.allStarRosterIds,
    };
  } catch {
    return defaults;
  }
}

export class AppController {
  private save: SaveData;
  private input = new InputManager();
  private engine: MatchEngine | null = null;

  private activeMode: GameMode = 'world_tour';
  private tourSelectedIdx = 0;
  private tourPlayerTeamId = 'nekketsu';

  private freeLeftTeamId = 'nekketsu';
  private freeRightTeamId = 'hanazono';
  private freeStageTeamId = 'hanazono';
  private freeLeftCtrl: ControllerType = 'p1';
  private freeRightCtrl: ControllerType = 'cpu';

  private brawlStageTeamId = 'nekketsu';
  private brawlCharIds: string[] = [
    'kunio',
    'riki',
    'james',
    'helgi',
    'chen',
    'william',
  ];
  private brawlCtrls: ControllerType[] = ['p1', 'cpu', 'cpu', 'cpu', 'cpu', 'cpu'];

  private difficulty: Difficulty = 'hotblooded';
  private timeLimit = 180;

  private pendingLeftRoster: CharacterDef[] = [];
  private pendingRightRoster: CharacterDef[] = [];
  private lineupSwapChoice: { side: 'left' | 'right'; idx: number } | null = null;
  private inspectedChar: CharacterDef = TEAMS[0].roster[0];
  private inspectedTeam: TeamDef = TEAMS[0];

  private allStarSelectedSlot = 0;
  private lastMatchConfig: MatchConfig | null = null;
  private stickPointerId: number | null = null;
  private stickWasDash = false;
  private deferredInstallPrompt: { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> } | null = null;

  constructor() {
    this.save = loadSaveData();
    nuAudio.setVolumes(this.save.bgmVolume, this.save.sfxVolume, this.save.bgmMuted);
    this.bindEvents();
    this.refreshTopBarAudio();
    this.populateTrackSelect();
    this.showScreen('screen-title');
  }

  private persistSave(): void {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.save));
    } catch {
      // Ignore storage quota errors
    }
  }

  private getEl<T extends HTMLElement>(id: string): T {
    return document.getElementById(id) as T;
  }

  private showScreen(screenId: string): void {
    document.querySelectorAll('.screen').forEach((el) => el.classList.remove('active'));
    this.getEl(screenId).classList.add('active');
    const topbar = this.getEl('global-topbar');
    topbar.classList.toggle('hidden', screenId === 'screen-match');
  }

  private refreshTopBarAudio(): void {
    const label = this.getEl('topbar-track-label');
    const btnMute = this.getEl('btn-topbar-mute');
    const hudMute = this.getEl('btn-hud-mute');
    label.textContent = `♪ ${nuAudio.getActiveTrackDisplay()}`;
    btnMute.textContent = this.save.bgmMuted ? '靜音：開' : '靜音：關';
    hudMute.textContent = this.save.bgmMuted ? '靜音(開)' : '靜音';
  }

  private populateTrackSelect(): void {
    const sel = this.getEl<HTMLSelectElement>('select-bgm-track');
    const tracks = nuAudio.getTrackList();
    sel.innerHTML = '';
    tracks.forEach((name, idx) => {
      const opt = document.createElement('option');
      opt.value = String(idx);
      opt.textContent = name;
      if (idx === nuAudio.getCurrentIndex()) opt.selected = true;
      sel.appendChild(opt);
    });
  }

  private getAllStarTeamDef(): TeamDef {
    const members = this.save.allStarRosterIds.map(
      (id) => getCharacterById(id) ?? TEAMS[0].roster[0]
    );
    return {
      id: 'allstar',
      name: 'ALL-STAR 夢幻隊',
      shortName: '全明星',
      country: '世界聯隊',
      uniformMain: '#18181b',
      uniformTrim: '#ffb703',
      pantsColor: '#0f172a',
      skinToneDefault: '#f6c89f',
      motto: '集結全世界王牌的自訂夢幻陣容！',
      musicTrackIndex: 0,
      stage: TEAMS[0].stage,
      roster: members,
    };
  }

  private resolveTeamDef(teamId: string): TeamDef {
    if (teamId === 'allstar') return this.getAllStarTeamDef();
    return getTeamById(teamId);
  }

  private bindEvents(): void {
    // Title Mode Buttons
    this.getEl('btn-mode-tour').addEventListener('click', () => {
      nuAudio.unlock();
      nuAudio.playSelect();
      nuAudio.startBgm(0);
      this.activeMode = 'world_tour';
      this.tourSelectedIdx = Math.min(this.save.worldTourBestStage, WORLD_TOUR_OPPONENT_IDS.length - 1);
      this.openSetupScreen();
    });

    this.getEl('btn-mode-free').addEventListener('click', () => {
      nuAudio.unlock();
      nuAudio.playSelect();
      nuAudio.startBgm(1);
      this.activeMode = 'free_battle';
      this.openSetupScreen();
    });

    this.getEl('btn-mode-brawl').addEventListener('click', () => {
      nuAudio.unlock();
      nuAudio.playSelect();
      nuAudio.startBgm(10);
      this.activeMode = 'club_brawl';
      this.openSetupScreen();
    });

    this.getEl('btn-open-allstar').addEventListener('click', () => {
      nuAudio.unlock();
      nuAudio.playSelect();
      this.renderAllStarBuilder();
      this.showScreen('screen-allstar');
    });

    this.getEl('btn-open-settings').addEventListener('click', () => {
      nuAudio.unlock();
      nuAudio.playSelect();
      this.syncSettingsControls();
      this.showScreen('screen-settings');
    });

    // Global & HUD audio buttons
    const handleToggleMute = () => {
      nuAudio.unlock();
      this.save.bgmMuted = !this.save.bgmMuted;
      nuAudio.setVolumes(this.save.bgmVolume, this.save.sfxVolume, this.save.bgmMuted);
      this.persistSave();
      this.refreshTopBarAudio();
    };
    const handleCycleTrack = () => {
      nuAudio.unlock();
      nuAudio.playSelect();
      nuAudio.cycleTrack();
      this.refreshTopBarAudio();
      this.populateTrackSelect();
    };

    this.getEl('btn-topbar-mute').addEventListener('click', handleToggleMute);
    this.getEl('btn-topbar-next-track').addEventListener('click', handleCycleTrack);
    this.getEl('btn-hud-mute').addEventListener('click', handleToggleMute);
    this.getEl('btn-hud-track').addEventListener('click', handleCycleTrack);

    this.getEl('btn-topbar-download').addEventListener('click', async () => {
      nuAudio.playSelect();
      let htmlContent = '';
      if (!document.querySelector('meta[name="nekketsu-standalone"]')) {
        try {
          const resp = await fetch('./standalone.html');
          if (resp.ok) htmlContent = await resp.text();
        } catch {
          // Fallback to DOM clone
        }
      }
      if (!htmlContent) {
        const cloned = document.documentElement.cloneNode(true) as HTMLElement;
        cloned.querySelectorAll('.screen').forEach((el) => el.classList.remove('active'));
        cloned.querySelector('#screen-title')?.classList.add('active');
        cloned.querySelector('#global-topbar')?.classList.remove('hidden');
        htmlContent = '<!DOCTYPE html>\n' + cloned.outerHTML;
      }
      const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'nekketsu-dodgeball.html';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });

    // Setup Screen Navigation
    this.getEl('btn-setup-back').addEventListener('click', () => {
      nuAudio.playSelect();
      this.showScreen('screen-title');
    });

    this.getEl('btn-setup-next').addEventListener('click', () => {
      nuAudio.playSelect();
      this.difficulty = this.getEl<HTMLSelectElement>('select-difficulty').value as Difficulty;
      this.timeLimit = Number(this.getEl<HTMLSelectElement>('select-timelimit').value);
      this.prepareLineupScreen();
    });

    // Lineup Screen
    this.getEl('btn-lineup-back').addEventListener('click', () => {
      nuAudio.playSelect();
      this.showScreen('screen-setup');
    });

    this.getEl('btn-start-match').addEventListener('click', (e) => {
      (e.currentTarget as HTMLButtonElement).blur();
      nuAudio.playSelect();
      this.launchConfiguredMatch();
    });

    // All-Star Builder
    this.getEl('btn-allstar-back').addEventListener('click', () => {
      nuAudio.playSelect();
      this.persistSave();
      this.showScreen('screen-title');
    });

    this.getEl('btn-unlock-all').addEventListener('click', () => {
      nuAudio.playSelect();
      this.save.unlockAllCheated = true;
      for (const t of TEAMS) {
        if (!this.save.unlockedTeamIds.includes(t.id)) {
          this.save.unlockedTeamIds.push(t.id);
        }
      }
      this.persistSave();
      this.renderAllStarBuilder();
    });

    // Settings Screen
    this.getEl('btn-settings-back').addEventListener('click', () => {
      nuAudio.playSelect();
      this.showScreen('screen-title');
    });

    this.getEl<HTMLInputElement>('range-bgm-vol').addEventListener('input', (e) => {
      this.save.bgmVolume = Number((e.target as HTMLInputElement).value) / 100;
      nuAudio.setVolumes(this.save.bgmVolume, this.save.sfxVolume, this.save.bgmMuted);
      this.persistSave();
    });

    this.getEl<HTMLInputElement>('range-sfx-vol').addEventListener('input', (e) => {
      this.save.sfxVolume = Number((e.target as HTMLInputElement).value) / 100;
      nuAudio.setVolumes(this.save.bgmVolume, this.save.sfxVolume, this.save.bgmMuted);
      this.persistSave();
    });

    this.getEl<HTMLSelectElement>('select-bgm-track').addEventListener('change', (e) => {
      const idx = Number((e.target as HTMLSelectElement).value);
      nuAudio.unlock();
      nuAudio.selectTrack(idx);
      nuAudio.startBgm(idx);
      this.refreshTopBarAudio();
    });

    this.getEl<HTMLInputElement>('input-custom-audio').addEventListener('change', (e) => {
      const files = (e.target as HTMLInputElement).files;
      if (!files || files.length === 0) return;
      const added = nuAudio.addCustomFiles(files);
      if (added > 0) {
        nuAudio.unlock();
        nuAudio.startBgm();
        this.populateTrackSelect();
        this.refreshTopBarAudio();
        this.getEl('custom-audio-status').textContent = `已匯入 ${added} 首自訂音檔！正在播放：${nuAudio.getActiveTrackDisplay()}`;
      }
    });

    this.getEl('btn-test-riff').addEventListener('click', () => {
      nuAudio.unlock();
      nuAudio.startBgm();
      this.refreshTopBarAudio();
    });

    // Match Pause & ESC
    this.getEl('btn-hud-pause').addEventListener('click', () => this.togglePause());
    this.getEl('btn-pause-resume').addEventListener('click', () => this.setPaused(false));
    this.getEl('btn-pause-restart').addEventListener('click', () => {
      if (this.lastMatchConfig) {
        this.setPaused(false);
        this.startMatch(this.lastMatchConfig);
      }
    });
    this.getEl('btn-pause-quit').addEventListener('click', () => {
      this.stopActiveMatch();
      nuAudio.startBgm(0);
      this.showScreen('screen-title');
    });

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && this.engine) {
        e.preventDefault();
        this.togglePause();
      }
    });

    // Result Screen Buttons
    this.getEl('btn-result-next').addEventListener('click', () => {
      nuAudio.playSelect();
      if (this.tourSelectedIdx < WORLD_TOUR_OPPONENT_IDS.length - 1) {
        this.tourSelectedIdx++;
        this.prepareLineupScreen();
      }
    });
    this.getEl('btn-result-rematch').addEventListener('click', () => {
      nuAudio.playSelect();
      if (this.lastMatchConfig) {
        this.startMatch(this.lastMatchConfig);
      }
    });
    this.getEl('btn-result-lineup').addEventListener('click', () => {
      nuAudio.playSelect();
      this.prepareLineupScreen();
    });
    this.getEl('btn-result-home').addEventListener('click', () => {
      nuAudio.playSelect();
      nuAudio.startBgm(0);
      this.showScreen('screen-title');
    });

    // Virtual Arcade Pad (Analog Stick + Diamond Action Cluster) & Canvas Auto-Focus
    const joystickZone = this.getEl('mobile-joystick-zone');
    const joystickBase = this.getEl('joystick-base');
    const joystickKnob = this.getEl('joystick-knob');

    const resetStick = () => {
      this.stickPointerId = null;
      this.stickWasDash = false;
      joystickBase.classList.remove('dash-active');
      joystickKnob.style.transform = 'translate(0px, 0px)';
      this.input.setVirtualStick(0, 0, false);
    };

    const updateStickFromPointer = (clientX: number, clientY: number) => {
      const rect = joystickBase.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = Math.max(32, rect.width * 0.41);

      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR && dist > 0) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }

      const nx = dx / maxR;
      const ny = dy / maxR;
      const normMag = Math.hypot(nx, ny);
      const isDash = normMag >= 0.62;

      joystickKnob.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      joystickBase.classList.toggle('dash-active', isDash);
      if (isDash && !this.stickWasDash) {
        nuAudio.haptic(10);
      }
      this.stickWasDash = isDash;
      this.input.setVirtualStick(nx, ny, isDash);
    };

    joystickZone.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (this.stickPointerId !== null) return;
      this.stickPointerId = e.pointerId;
      try {
        joystickZone.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if unsupported
      }
      nuAudio.unlock();
      this.focusCanvas();
      updateStickFromPointer(e.clientX, e.clientY);
    });

    joystickZone.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.stickPointerId) return;
      e.preventDefault();
      updateStickFromPointer(e.clientX, e.clientY);
    });

    const handleStickRelease = (e: PointerEvent) => {
      if (e.pointerId !== this.stickPointerId) return;
      resetStick();
    };
    joystickZone.addEventListener('pointerup', handleStickRelease);
    joystickZone.addEventListener('pointercancel', handleStickRelease);
    joystickZone.addEventListener('lostpointercapture', handleStickRelease);

    const vpadButtons = document.querySelectorAll<HTMLButtonElement>('[data-vkey]');
    vpadButtons.forEach((btn) => {
      const key = btn.dataset.vkey as VirtualKey;
      const release = () => {
        btn.classList.remove('pressed');
        this.input.setVirtualKey(key, false);
      };
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        try {
          btn.setPointerCapture(e.pointerId);
        } catch {
          // Ignore if unsupported
        }
        nuAudio.unlock();
        nuAudio.haptic(12);
        this.focusCanvas();
        btn.classList.add('pressed');
        this.input.setVirtualKey(key, true);
      });
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
      btn.addEventListener('lostpointercapture', release);
    });

    this.getEl('vbtn-autodash').addEventListener('pointerdown', (e) => {
      e.preventDefault();
      nuAudio.unlock();
      nuAudio.haptic(14);
      this.focusCanvas();
      const dir = this.engine?.getActiveLeftFacing() ?? 1;
      this.input.triggerAutoDash(dir);
    });

    this.getEl('btn-hud-vpad').addEventListener('click', () => {
      const pad = this.getEl('virtual-arcade-pad');
      const matchScreen = this.getEl('screen-match');
      const hiddenNow = pad.classList.toggle('hidden');
      matchScreen.classList.toggle('vpad-collapsed', hiddenNow);
      this.getEl('btn-hud-vpad').textContent = hiddenNow ? '虛擬按鍵：關' : '虛擬按鍵：開';
      resetStick();
      this.focusCanvas();
    });

    // Fullscreen & PWA Install Help
    const handleToggleFullscreen = async () => {
      nuAudio.unlock();
      nuAudio.playSelect();
      try {
        if (!document.fullscreenElement) {
          if (document.documentElement.requestFullscreen) {
            await document.documentElement.requestFullscreen();
          } else {
            this.openPwaHelpModal();
          }
        } else if (document.exitFullscreen) {
          await document.exitFullscreen();
        }
      } catch {
        // iOS Safari without Fullscreen API -> show Add to Home Screen guide
        this.openPwaHelpModal();
      }
      if (this.engine) this.focusCanvas();
    };

    this.getEl('btn-topbar-fullscreen').addEventListener('click', () => {
      void handleToggleFullscreen();
    });
    this.getEl('btn-hud-fullscreen').addEventListener('click', () => {
      void handleToggleFullscreen();
    });

    this.getEl('btn-topbar-pwa-help').addEventListener('click', () => {
      nuAudio.playSelect();
      this.openPwaHelpModal();
    });
    this.getEl('btn-pwa-help-close').addEventListener('click', () => {
      nuAudio.playSelect();
      this.getEl('overlay-pwa-help').classList.add('hidden');
      if (this.engine) this.focusCanvas();
    });

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredInstallPrompt = e as unknown as {
        prompt: () => Promise<void>;
        userChoice: Promise<{ outcome: string }>;
      };
      this.getEl('btn-pwa-install-native').classList.remove('hidden');
    });

    this.getEl('btn-pwa-install-native').addEventListener('click', async () => {
      if (!this.deferredInstallPrompt) return;
      try {
        await this.deferredInstallPrompt.prompt();
        await this.deferredInstallPrompt.userChoice;
      } catch {
        // Ignore user dismiss
      }
      this.deferredInstallPrompt = null;
      this.getEl('btn-pwa-install-native').classList.add('hidden');
      this.getEl('overlay-pwa-help').classList.add('hidden');
    });

    this.getEl('game-canvas').addEventListener('pointerdown', () => {
      nuAudio.unlock();
      this.focusCanvas();
    });
    this.getEl('screen-match').addEventListener('pointerdown', (e) => {
      const target = e.target as HTMLElement | null;
      if (target && !target.closest('button') && !target.closest('#overlay-pause') && !target.closest('#mobile-joystick-zone')) {
        this.focusCanvas();
      }
    });
  }

  private openPwaHelpModal(): void {
    this.getEl('overlay-pwa-help').classList.remove('hidden');
  }

  private focusCanvas(): void {
    try {
      window.focus();
      const canvas = this.getEl<HTMLCanvasElement>('game-canvas');
      canvas.focus({ preventScroll: true });
    } catch {
      // Ignore focus failures
    }
  }

  private syncSettingsControls(): void {
    this.getEl<HTMLInputElement>('range-bgm-vol').value = String(Math.round(this.save.bgmVolume * 100));
    this.getEl<HTMLInputElement>('range-sfx-vol').value = String(Math.round(this.save.sfxVolume * 100));
    this.populateTrackSelect();
  }

  // ================= SETUP SCREEN =================

  private openSetupScreen(): void {
    const heading = this.getEl('setup-heading');
    const sub = this.getEl('setup-subtitle');
    const body = this.getEl('setup-body');
    body.innerHTML = '';

    if (this.activeMode === 'world_tour') {
      heading.textContent = '世界遠征巡迴賽 (WORLD TOUR)';
      sub.textContent = '從宿敵花園高校出發，擊敗世界 8 國強敵後迎接隱藏「影子軍團」最終決戰！';

      // Player representative selector
      const teamPickBar = document.createElement('div');
      teamPickBar.className = 'setup-box';
      teamPickBar.innerHTML = `
        <div class="field-group">
          <span>我方出戰隊伍：</span>
          <select id="select-tour-player-team"></select>
        </div>
      `;
      body.appendChild(teamPickBar);

      const sel = teamPickBar.querySelector<HTMLSelectElement>('#select-tour-player-team')!;
      const unlockedOptions = [...this.save.unlockedTeamIds, 'allstar'];
      for (const tid of unlockedOptions) {
        const t = this.resolveTeamDef(tid);
        const opt = document.createElement('option');
        opt.value = t.id;
        opt.textContent = `${t.name} (${t.country})`;
        if (t.id === this.tourPlayerTeamId) opt.selected = true;
        sel.appendChild(opt);
      }
      sel.addEventListener('change', () => {
        this.tourPlayerTeamId = sel.value;
      });

      const grid = document.createElement('div');
      grid.className = 'tour-grid';

      WORLD_TOUR_OPPONENT_IDS.forEach((oppId, idx) => {
        const opp = getTeamById(oppId);
        const isCleared = this.save.unlockedTeamIds.includes(oppId) && idx < this.save.worldTourBestStage;
        const card = document.createElement('button');
        card.type = 'button';
        card.id = `btn-tour-stage-${idx + 1}`;
        card.className = `stage-card${idx === this.tourSelectedIdx ? ' selected' : ''}${isCleared ? ' cleared' : ''}`;
        card.innerHTML = `
          <div class="stage-card-top">
            <span>STAGE ${idx + 1}${opp.isHiddenBoss ? '・隱藏BOSS' : ''}</span>
            <span>${opp.stage.terrainLabel}</span>
          </div>
          <div class="stage-card-name">${opp.name}</div>
          <div class="stage-card-meta">${opp.stage.name}</div>
        `;
        card.addEventListener('click', () => {
          nuAudio.playSelect();
          this.tourSelectedIdx = idx;
          this.openSetupScreen();
        });
        grid.appendChild(card);
      });
      body.appendChild(grid);
    } else if (this.activeMode === 'free_battle') {
      heading.textContent = '自由對抗賽 (FREE BATTLE)';
      sub.textContent = '自由配置 1P / 2P / CPU 雙方陣容與 10 座特色地形球場（含冰原打滑與泥沼減速）';

      const grid = document.createElement('div');
      grid.className = 'free-setup-grid';

      const allTeamOptions = [...TEAMS, this.getAllStarTeamDef()];

      // Left box
      const leftBox = document.createElement('div');
      leftBox.className = 'setup-box';
      leftBox.innerHTML = `
        <h3>左側主場隊 (LEFT)</h3>
        <label class="field-group"><span>隊伍</span><select id="sel-free-left-team"></select></label>
        <label class="field-group"><span>操作者</span>
          <select id="sel-free-left-ctrl">
            <option value="p1">1P 玩家操作</option>
            <option value="cpu">CPU 電腦（觀戰）</option>
          </select>
        </label>
      `;

      // Right box
      const rightBox = document.createElement('div');
      rightBox.className = 'setup-box';
      rightBox.innerHTML = `
        <h3>右側挑戰隊 (RIGHT)</h3>
        <label class="field-group"><span>隊伍</span><select id="sel-free-right-team"></select></label>
        <label class="field-group"><span>操作者</span>
          <select id="sel-free-right-ctrl">
            <option value="cpu">CPU 電腦</option>
            <option value="p2">2P 玩家（同螢幕雙打）</option>
          </select>
        </label>
      `;

      // Stage box
      const stageBox = document.createElement('div');
      stageBox.className = 'setup-box';
      stageBox.style.gridColumn = '1 / -1';
      stageBox.innerHTML = `
        <h3>比賽場地與特殊物理</h3>
        <label class="field-group"><span>選擇球場</span><select id="sel-free-stage"></select></label>
        <p id="free-stage-desc" class="panel-desc"></p>
      `;

      grid.append(leftBox, rightBox, stageBox);
      body.appendChild(grid);

      const selLT = leftBox.querySelector<HTMLSelectElement>('#sel-free-left-team')!;
      const selRT = rightBox.querySelector<HTMLSelectElement>('#sel-free-right-team')!;
      const selLC = leftBox.querySelector<HTMLSelectElement>('#sel-free-left-ctrl')!;
      const selRC = rightBox.querySelector<HTMLSelectElement>('#sel-free-right-ctrl')!;
      const selST = stageBox.querySelector<HTMLSelectElement>('#sel-free-stage')!;
      const stageDesc = stageBox.querySelector<HTMLParagraphElement>('#free-stage-desc')!;

      allTeamOptions.forEach((t) => {
        const o1 = new Option(`${t.name} (${t.country})`, t.id, false, t.id === this.freeLeftTeamId);
        const o2 = new Option(`${t.name} (${t.country})`, t.id, false, t.id === this.freeRightTeamId);
        selLT.add(o1);
        selRT.add(o2);
      });

      TEAMS.forEach((t) => {
        selST.add(
          new Option(
            `${t.stage.name} [${t.stage.terrainLabel}]`,
            t.id,
            false,
            t.id === this.freeStageTeamId
          )
        );
      });

      selLC.value = this.freeLeftCtrl;
      selRC.value = this.freeRightCtrl;
      stageDesc.textContent = getTeamById(this.freeStageTeamId).stage.terrainEffectDesc;

      selLT.addEventListener('change', () => (this.freeLeftTeamId = selLT.value));
      selRT.addEventListener('change', () => (this.freeRightTeamId = selRT.value));
      selLC.addEventListener('change', () => (this.freeLeftCtrl = selLC.value as ControllerType));
      selRC.addEventListener('change', () => (this.freeRightCtrl = selRC.value as ControllerType));
      selST.addEventListener('change', () => {
        this.freeStageTeamId = selST.value;
        stageDesc.textContent = getTeamById(this.freeStageTeamId).stage.terrainEffectDesc;
      });
    } else {
      // Club Brawl (6-Player Free-For-All)
      heading.textContent = '社團無差別大亂鬥 (6-PLAYER BRAWL)';
      sub.textContent = '無中線、無外場！6 位選手自由混戰至最後 1 人存活（可設 1P 或 1P+2P 同場互轟）';

      const stageBox = document.createElement('div');
      stageBox.className = 'setup-box';
      stageBox.innerHTML = `
        <label class="field-group">
          <span>大亂鬥球場</span>
          <select id="sel-brawl-stage"></select>
        </label>
      `;
      body.appendChild(stageBox);
      const selBS = stageBox.querySelector<HTMLSelectElement>('#sel-brawl-stage')!;
      TEAMS.forEach((t) => {
        selBS.add(new Option(`${t.stage.name} [${t.stage.terrainLabel}]`, t.id, false, t.id === this.brawlStageTeamId));
      });
      selBS.addEventListener('change', () => (this.brawlStageTeamId = selBS.value));

      const slotsGrid = document.createElement('div');
      slotsGrid.className = 'brawl-slots-grid';
      const allChars = getAllCharacters();

      for (let i = 0; i < 6; i++) {
        const card = document.createElement('div');
        card.className = 'brawl-slot-card';
        card.innerHTML = `
          <strong>選手 #${i + 1}</strong>
          <select id="sel-brawl-char-${i}"></select>
          <select id="sel-brawl-ctrl-${i}">
            <option value="cpu">CPU</option>
            <option value="p1">1P 玩家</option>
            <option value="p2">2P 玩家</option>
          </select>
        `;
        const cSel = card.querySelector<HTMLSelectElement>(`#sel-brawl-char-${i}`)!;
        allChars.forEach((c) => {
          const team = getTeamById(c.teamId);
          cSel.add(new Option(`${c.name} (${team.shortName})`, c.id, false, c.id === this.brawlCharIds[i]));
        });
        cSel.addEventListener('change', () => (this.brawlCharIds[i] = cSel.value));

        const ctrlSel = card.querySelector<HTMLSelectElement>(`#sel-brawl-ctrl-${i}`)!;
        ctrlSel.value = this.brawlCtrls[i];
        ctrlSel.addEventListener('change', () => {
          this.brawlCtrls[i] = ctrlSel.value as ControllerType;
        });

        slotsGrid.appendChild(card);
      }
      body.appendChild(slotsGrid);
    }

    this.showScreen('screen-setup');
  }

  // ================= LINEUP & MOVE LIST SCREEN =================

  private prepareLineupScreen(): void {
    this.lineupSwapChoice = null;

    let leftTeam: TeamDef;
    let rightTeam: TeamDef;

    if (this.activeMode === 'world_tour') {
      leftTeam = this.resolveTeamDef(this.tourPlayerTeamId);
      rightTeam = getTeamById(WORLD_TOUR_OPPONENT_IDS[this.tourSelectedIdx]);
    } else if (this.activeMode === 'free_battle') {
      leftTeam = this.resolveTeamDef(this.freeLeftTeamId);
      rightTeam = this.resolveTeamDef(this.freeRightTeamId);
    } else {
      leftTeam = this.resolveTeamDef(this.brawlStageTeamId);
      rightTeam = leftTeam;
    }

    if (this.activeMode === 'club_brawl') {
      this.pendingLeftRoster = this.brawlCharIds.map(
        (id) => getCharacterById(id) ?? TEAMS[0].roster[0]
      );
      this.pendingRightRoster = [];
    } else {
      this.pendingLeftRoster = [...leftTeam.roster];
      this.pendingRightRoster = [...rightTeam.roster];
    }

    this.inspectedChar = this.pendingLeftRoster[0];
    this.inspectedTeam = this.activeMode === 'club_brawl' ? getTeamById(this.inspectedChar.teamId) : leftTeam;

    this.renderLineupScreen();
    this.showScreen('screen-lineup');
  }

  private renderLineupScreen(): void {
    const col = this.getEl('lineup-teams-col');
    col.innerHTML = '';

    const stageTeam =
      this.activeMode === 'world_tour'
        ? getTeamById(WORLD_TOUR_OPPONENT_IDS[this.tourSelectedIdx])
        : this.activeMode === 'free_battle'
          ? getTeamById(this.freeStageTeamId)
          : getTeamById(this.brawlStageTeamId);

    this.getEl('lineup-stage-pill').innerHTML =
      `比賽場地：<strong>${stageTeam.stage.name}</strong>（${stageTeam.stage.terrainLabel}）— ${stageTeam.stage.terrainEffectDesc}`;

    if (this.activeMode === 'club_brawl') {
      const panel = document.createElement('div');
      panel.className = 'team-lineup-panel';
      panel.innerHTML = `<h3 class="team-lineup-title"><span>社團 6 人大亂鬥出戰名單（點選查看招式表）</span></h3>`;
      const grid = document.createElement('div');
      grid.className = 'lineup-slots-grid';
      this.pendingLeftRoster.forEach((c, idx) => {
        const t = getTeamById(c.teamId);
        const ctrl = this.brawlCtrls[idx] === 'cpu' ? 'CPU' : this.brawlCtrls[idx].toUpperCase();
        grid.appendChild(this.createLineupSlotCard(c, t, `選手 ${idx + 1} [${ctrl}]`, false, 'left', idx, false));
      });
      panel.appendChild(grid);
      col.appendChild(panel);
    } else {
      const leftTeam = this.resolveTeamDef(
        this.activeMode === 'world_tour' ? this.tourPlayerTeamId : this.freeLeftTeamId
      );
      const rightTeam = this.resolveTeamDef(
        this.activeMode === 'world_tour'
          ? WORLD_TOUR_OPPONENT_IDS[this.tourSelectedIdx]
          : this.freeRightTeamId
      );

      // Left team editable lineup
      const leftPanel = document.createElement('div');
      leftPanel.className = 'team-lineup-panel';
      leftPanel.innerHTML = `<h3 class="team-lineup-title"><span>${leftTeam.name}（我方・點兩張卡對調內外場）</span><span>${this.activeMode === 'free_battle' && this.freeLeftCtrl === 'cpu' ? 'CPU' : '1P'}</span></h3>`;
      const leftGrid = document.createElement('div');
      leftGrid.className = 'lineup-slots-grid';
      this.pendingLeftRoster.forEach((c, idx) => {
        const t = leftTeam.id === 'allstar' ? getTeamById(c.teamId) : leftTeam;
        leftGrid.appendChild(this.createLineupSlotCard(c, t, SLOT_LABELS[idx], idx >= 3, 'left', idx, true));
      });
      leftPanel.appendChild(leftGrid);
      col.appendChild(leftPanel);

      // Right team lineup (editable when 2P human or inspectable for CPU)
      const rightEditable = this.activeMode === 'free_battle' && this.freeRightCtrl === 'p2';
      const rightPanel = document.createElement('div');
      rightPanel.className = 'team-lineup-panel';
      rightPanel.innerHTML = `<h3 class="team-lineup-title"><span>${rightTeam.name}（對手${rightEditable ? '・2P 可調度' : '・點選可刺探招式'}）</span><span>${rightEditable ? '2P' : 'CPU'}</span></h3>`;
      const rightGrid = document.createElement('div');
      rightGrid.className = 'lineup-slots-grid';
      this.pendingRightRoster.forEach((c, idx) => {
        const t = rightTeam.id === 'allstar' ? getTeamById(c.teamId) : rightTeam;
        rightGrid.appendChild(this.createLineupSlotCard(c, t, SLOT_LABELS[idx], idx >= 3, 'right', idx, rightEditable));
      });
      rightPanel.appendChild(rightGrid);
      col.appendChild(rightPanel);
    }

    this.renderInspector();
  }

  private createLineupSlotCard(
    c: CharacterDef,
    t: TeamDef,
    roleText: string,
    isOuter: boolean,
    side: 'left' | 'right',
    idx: number,
    canSwap: boolean
  ): HTMLButtonElement {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = `btn-slot-${side}-${idx}`;
    const isSwap =
      this.lineupSwapChoice?.side === side && this.lineupSwapChoice.idx === idx;
    const isInspected = this.inspectedChar.id === c.id;
    btn.className = `char-slot-btn${isSwap ? ' swap-selected' : ''}${isInspected ? ' inspected' : ''}`;

    const canvas = document.createElement('canvas');
    canvas.width = 44;
    canvas.height = 44;
    canvas.className = 'slot-portrait';
    renderPortraitToCanvas(canvas, c, t);

    const info = document.createElement('div');
    info.className = 'slot-info';
    info.innerHTML = `
      <span class="slot-role-tag${isOuter ? ' outer' : ''}">${roleText}</span>
      <span class="slot-char-name">${c.name}</span>
    `;
    btn.append(canvas, info);

    btn.addEventListener('click', () => {
      nuAudio.playSelect();
      this.inspectedChar = c;
      this.inspectedTeam = t;

      if (canSwap) {
        if (this.lineupSwapChoice && this.lineupSwapChoice.side === side) {
          if (this.lineupSwapChoice.idx !== idx) {
            const arr = side === 'left' ? this.pendingLeftRoster : this.pendingRightRoster;
            const temp = arr[this.lineupSwapChoice.idx];
            arr[this.lineupSwapChoice.idx] = arr[idx];
            arr[idx] = temp;
          }
          this.lineupSwapChoice = null;
        } else {
          this.lineupSwapChoice = { side, idx };
        }
      } else {
        this.lineupSwapChoice = null;
      }
      this.renderLineupScreen();
    });

    return btn;
  }

  private renderInspector(): void {
    const box = this.getEl('lineup-inspector');
    const c = this.inspectedChar;
    const t = this.inspectedTeam;
    const groundShot = getMagicShotDef(c.groundSuper);
    const airShot = getMagicShotDef(c.airSuper);

    box.innerHTML = '';

    const top = document.createElement('div');
    top.className = 'inspector-top';
    const portrait = document.createElement('canvas');
    portrait.width = 72;
    portrait.height = 72;
    portrait.className = 'inspector-portrait';
    renderPortraitToCanvas(portrait, c, t);

    const titleWrap = document.createElement('div');
    titleWrap.innerHTML = `
      <div style="font-size:0.78rem; color: var(--accent-gold); font-weight:700;">${t.name}・${c.roleTitle}</div>
      <div style="font-size:1.35rem; font-weight:900;">${c.name}</div>
      <div style="font-size:0.8rem; color: var(--text-muted);">體力 HP: ${c.stats.hp}</div>
    `;
    top.append(portrait, titleWrap);

    const bars = document.createElement('div');
    bars.className = 'stat-bars';
    const statList: Array<[string, number, number]> = [
      ['HP', c.stats.hp, 120],
      ['球威', c.stats.pwr, 10],
      ['接球', c.stats.cth, 10],
      ['變化', c.stats.crv, 10],
      ['速度', c.stats.spd, 10],
      ['抗打', c.stats.def, 10],
    ];
    for (const [label, val, max] of statList) {
      const pct = Math.min(100, Math.round((val / max) * 100));
      const row = document.createElement('div');
      row.className = 'stat-row';
      row.innerHTML = `
        <span class="stat-label">${label}</span>
        <div class="stat-track"><div class="stat-fill" style="width:${pct}%"></div></div>
        <span style="width:24px; text-align:right; font-weight:700;">${val}</span>
      `;
      bars.appendChild(row);
    }

    const groundCard = document.createElement('div');
    groundCard.className = 'move-card';
    groundCard.innerHTML = `
      <div class="move-card-title">地面魔球：${groundShot.name} (${groundShot.englishName})</div>
      <p class="move-card-desc"><strong>出招：</strong>助跑第 5～8 步亮起金色閃光時按投球<br/>${groundShot.description}</p>
    `;

    const airCard = document.createElement('div');
    airCard.className = 'move-card air';
    airCard.innerHTML = `
      <div class="move-card-title">空中魔球：${airShot.name} (${airShot.englishName})</div>
      <p class="move-card-desc"><strong>出招：</strong>助跑起跳至最高點亮起藍光時按投球<br/>${airShot.description}</p>
    `;

    box.append(top, bars, groundCard, airCard);
  }

  // ================= ALL-STAR BUILDER =================

  private renderAllStarBuilder(): void {
    const slotsWrap = this.getEl('allstar-current-slots');
    const poolWrap = this.getEl('allstar-pool');
    slotsWrap.innerHTML = '';
    poolWrap.innerHTML = '';

    this.save.allStarRosterIds.forEach((charId, idx) => {
      const c = getCharacterById(charId) ?? TEAMS[0].roster[0];
      const t = getTeamById(c.teamId);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = `btn-allstar-slot-${idx}`;
      btn.className = `char-slot-btn${idx === this.allStarSelectedSlot ? ' swap-selected' : ''}`;
      const canvas = document.createElement('canvas');
      canvas.width = 42;
      canvas.height = 42;
      canvas.className = 'slot-portrait';
      renderPortraitToCanvas(canvas, c, t);
      const info = document.createElement('div');
      info.className = 'slot-info';
      info.innerHTML = `
        <span class="slot-role-tag${idx >= 3 ? ' outer' : ''}">${idx >= 3 ? '外場' : '內場'} #${idx + 1}</span>
        <span class="slot-char-name">${c.name}</span>
      `;
      btn.append(canvas, info);
      btn.addEventListener('click', () => {
        nuAudio.playSelect();
        this.allStarSelectedSlot = idx;
        this.renderAllStarBuilder();
      });
      slotsWrap.appendChild(btn);
    });

    for (const team of TEAMS) {
      const unlocked =
        this.save.unlockAllCheated || this.save.unlockedTeamIds.includes(team.id);
      const row = document.createElement('div');
      row.className = 'pool-team-row';
      row.innerHTML = `
        <div class="pool-team-head">
          <span>${team.name} (${team.country})</span>
          <span style="color:${unlocked ? 'var(--accent-green)' : 'var(--text-dim)'}">
            ${unlocked ? '已解鎖' : '巡迴賽擊敗後解鎖'}
          </span>
        </div>
      `;
      const grid = document.createElement('div');
      grid.className = 'pool-chars-grid';
      for (const c of team.roster) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.disabled = !unlocked;
        btn.className = 'char-slot-btn';
        const canvas = document.createElement('canvas');
        canvas.width = 38;
        canvas.height = 38;
        canvas.className = 'slot-portrait';
        renderPortraitToCanvas(canvas, c, team);
        const info = document.createElement('div');
        info.className = 'slot-info';
        info.innerHTML = `
          <span class="slot-role-tag">${c.roleTitle}</span>
          <span class="slot-char-name">${c.name}</span>
        `;
        btn.append(canvas, info);
        btn.addEventListener('click', () => {
          nuAudio.playSelect();
          this.save.allStarRosterIds[this.allStarSelectedSlot] = c.id;
          this.allStarSelectedSlot = (this.allStarSelectedSlot + 1) % 6;
          this.persistSave();
          this.renderAllStarBuilder();
        });
        grid.appendChild(btn);
      }
      row.appendChild(grid);
      poolWrap.appendChild(row);
    }
  }

  // ================= MATCH LAUNCH & LIVE HUD =================

  private launchConfiguredMatch(): void {
    let config: MatchConfig;
    if (this.activeMode === 'world_tour') {
      const oppId = WORLD_TOUR_OPPONENT_IDS[this.tourSelectedIdx];
      config = {
        mode: 'world_tour',
        difficulty: this.difficulty,
        timeLimitSeconds: this.timeLimit,
        leftTeamId: this.tourPlayerTeamId,
        rightTeamId: oppId,
        stageTeamId: oppId,
        leftController: 'p1',
        rightController: 'cpu',
        leftRoster: [...this.pendingLeftRoster],
        rightRoster: [...this.pendingRightRoster],
        worldTourStageIndex: this.tourSelectedIdx,
      };
    } else if (this.activeMode === 'free_battle') {
      config = {
        mode: 'free_battle',
        difficulty: this.difficulty,
        timeLimitSeconds: this.timeLimit,
        leftTeamId: this.freeLeftTeamId,
        rightTeamId: this.freeRightTeamId,
        stageTeamId: this.freeStageTeamId,
        leftController: this.freeLeftCtrl,
        rightController: this.freeRightCtrl,
        leftRoster: [...this.pendingLeftRoster],
        rightRoster: [...this.pendingRightRoster],
      };
    } else {
      config = {
        mode: 'club_brawl',
        difficulty: this.difficulty,
        timeLimitSeconds: this.timeLimit,
        leftTeamId: this.brawlStageTeamId,
        rightTeamId: this.brawlStageTeamId,
        stageTeamId: this.brawlStageTeamId,
        leftController: 'p1',
        rightController: 'cpu',
        leftRoster: [...this.pendingLeftRoster],
        rightRoster: [],
        brawlControllers: [...this.brawlCtrls],
      };
    }

    this.startMatch(config);
  }

  private startMatch(config: MatchConfig): void {
    this.stopActiveMatch();
    this.lastMatchConfig = config;
    this.showScreen('screen-match');
    this.getEl('overlay-pause').classList.add('hidden');
    this.refreshTopBarAudio();

    const canvas = this.getEl<HTMLCanvasElement>('game-canvas');
    this.engine = new MatchEngine(
      canvas,
      config,
      this.input,
      (hud) => this.updateMatchHud(hud),
      (summary) => this.handleMatchEnd(summary)
    );
    this.engine.start();
    this.input.clearVirtualKeys();
    this.focusCanvas();
  }

  private stopActiveMatch(): void {
    this.input.clearVirtualKeys();
    if (this.engine) {
      this.engine.destroy();
      this.engine = null;
    }
  }

  private togglePause(): void {
    if (!this.engine) return;
    this.setPaused(!this.engine.isPaused());
  }

  private setPaused(paused: boolean): void {
    if (!this.engine) return;
    this.engine.setPaused(paused);
    const overlay = this.getEl('overlay-pause');
    overlay.classList.toggle('hidden', !paused);
    if (paused && this.lastMatchConfig) {
      this.input.clearVirtualKeys();
      const box = this.getEl('pause-moves-content');
      box.innerHTML = this.lastMatchConfig.leftRoster
        .map((c, idx) => {
          const g = getMagicShotDef(c.groundSuper);
          const a = getMagicShotDef(c.airSuper);
          return `<div style="margin-bottom:8px; border-bottom:1px solid var(--border-subtle); padding-bottom:6px;">
            <strong>${idx >= 3 ? '[外]' : '[內]'} ${c.name}</strong>：
            <span style="color:var(--accent-gold);">地面・${g.name}</span> ／
            <span style="color:var(--accent-cyan);">空中・${a.name}</span>
          </div>`;
        })
        .join('');
    } else if (!paused) {
      this.input.clearVirtualKeys();
      this.focusCanvas();
    }
  }

  private updateMatchHud(hud: HudSnapshot): void {
    const leftBox = this.getEl('hud-left-team');
    const rightBox = this.getEl('hud-right-team');

    if (hud.mode === 'club_brawl') {
      const firstHalf = hud.brawlPlayers.slice(0, 3);
      const secondHalf = hud.brawlPlayers.slice(3, 6);
      leftBox.innerHTML = `<div class="hud-inners-strip">${firstHalf
        .map(
          (p) => `<div class="hud-mini-card${!p.alive ? ' ko' : ''}">
          <div class="hud-mini-name"><span>${p.name}</span><span>${p.hp}</span></div>
          <div class="hud-hp-bar"><div class="hud-hp-fill" style="width:${Math.round((p.hp / p.maxHp) * 100)}%"></div></div>
        </div>`
        )
        .join('')}</div>`;
      rightBox.innerHTML = `<div class="hud-inners-strip">${secondHalf
        .map(
          (p) => `<div class="hud-mini-card${!p.alive ? ' ko' : ''}">
          <div class="hud-mini-name"><span>${p.name}</span><span>${p.hp}</span></div>
          <div class="hud-hp-bar"><div class="hud-hp-fill" style="width:${Math.round((p.hp / p.maxHp) * 100)}%"></div></div>
        </div>`
        )
        .join('')}</div>`;
    } else {
      leftBox.innerHTML = `
        <span class="hud-team-name" style="color:${hud.leftColor}">${hud.leftShort}</span>
        <div class="hud-inners-strip">
          ${hud.leftInners
            .map(
              (p) => `<div class="hud-mini-card${p.isActive ? ' active-player' : ''}${!p.alive ? ' ko' : ''}">
              <div class="hud-mini-name"><span>${p.name}</span><span>${p.hp}</span></div>
              <div class="hud-hp-bar"><div class="hud-hp-fill" style="width:${Math.round((p.hp / p.maxHp) * 100)}%"></div></div>
            </div>`
            )
            .join('')}
        </div>
      `;
      rightBox.innerHTML = `
        <span class="hud-team-name" style="color:${hud.rightColor}">${hud.rightShort}</span>
        <div class="hud-inners-strip">
          ${hud.rightInners
            .map(
              (p) => `<div class="hud-mini-card${p.isActive ? ' active-player' : ''}${!p.alive ? ' ko' : ''}">
              <div class="hud-mini-name"><span>${p.name}</span><span>${p.hp}</span></div>
              <div class="hud-hp-bar"><div class="hud-hp-fill" style="width:${Math.round((p.hp / p.maxHp) * 100)}%"></div></div>
            </div>`
            )
            .join('')}
        </div>
      `;
    }

    this.getEl('hud-stage-name').textContent = `${hud.stageName} (${hud.terrainLabel})`;
    this.getEl('hud-clock').textContent =
      hud.timeRemaining >= 0 ? String(hud.timeRemaining) : '∞';
    this.getEl('hud-crisis-badge').classList.toggle('hidden', !hud.crisisActive);

    if (hud.activeLeftCharacter) {
      this.getEl('hud-active-hint').textContent =
        `操作中：${hud.activeLeftCharacter.name} ｜ 助跑5-8步(金光)：${hud.activeLeftCharacter.groundSuperName} ｜ 起跳頂點(藍光)：${hud.activeLeftCharacter.airSuperName}`;
    }
  }

  // ================= MATCH END & REWARDS =================

  private handleMatchEnd(summary: MatchSummary): void {
    this.stopActiveMatch();
    nuAudio.stopBgm();

    // Handle World Tour progression & team unlock
    if (
      summary.mode === 'world_tour' &&
      summary.winnerSide === 'left' &&
      this.lastMatchConfig?.worldTourStageIndex !== undefined
    ) {
      const stageIdx = this.lastMatchConfig.worldTourStageIndex;
      const defeatedId = WORLD_TOUR_OPPONENT_IDS[stageIdx];
      if (!this.save.unlockedTeamIds.includes(defeatedId)) {
        this.save.unlockedTeamIds.push(defeatedId);
        summary.newlyUnlockedTeamId = defeatedId;
      }
      if (stageIdx + 1 > this.save.worldTourBestStage) {
        this.save.worldTourBestStage = Math.min(WORLD_TOUR_OPPONENT_IDS.length, stageIdx + 1);
      }
      if (stageIdx === WORLD_TOUR_OPPONENT_IDS.length - 1) {
        this.save.worldTourClears++;
        summary.worldTourCompleted = true;
      }
      this.persistSave();
    }

    const banner = this.getEl('result-banner');
    const sub = this.getEl('result-sub');
    const unlockBox = this.getEl('result-unlock-alert');

    if (summary.mode === 'club_brawl') {
      const survivor = summary.playerStats.find((s) => s.alive);
      banner.textContent = survivor ? `大亂鬥制霸：${survivor.name} ！！` : '大亂鬥平手！';
      sub.textContent = `比賽時間 ${summary.durationSeconds} 秒`;
      nuAudio.playVictoryFanfare();
    } else if (summary.winnerSide === 'left') {
      banner.textContent = summary.worldTourCompleted ? '世界稱霸！熱血高校制霸天下！！' : 'VICTORY！！ 熱血獲勝！';
      sub.textContent = `我方存活 ${summary.leftAliveCount} 人・比賽時間 ${summary.durationSeconds} 秒`;
      nuAudio.playVictoryFanfare();
    } else if (summary.winnerSide === 'right') {
      banner.textContent = 'DEFEAT... 飲恨敗北';
      sub.textContent = `對手存活 ${summary.rightAliveCount} 人・調整內外場站位再戰吧！`;
      nuAudio.playDefeatJingle();
    } else {
      banner.textContent = 'TIME UP DRAW！旗鼓相當';
      sub.textContent = `雙方存活人數與總血量相同`;
    }

    if (summary.newlyUnlockedTeamId) {
      const unlockedTeam = getTeamById(summary.newlyUnlockedTeamId);
      unlockBox.textContent = `已解鎖「${unlockedTeam.name}」全體 6 名球員！現在可於【全明星自組隊】與【自由對抗賽】使用！`;
      unlockBox.classList.remove('hidden');
    } else {
      unlockBox.classList.add('hidden');
    }

    this.getEl('result-mvp-card').innerHTML = `
      <div>
        <div style="font-size:0.78rem; color:var(--accent-gold); font-weight:700;">本場最熱血 MVP</div>
        <div style="font-size:1.3rem; font-weight:900;">${summary.mvpName}（${summary.mvpTeamName}）</div>
      </div>
      <div style="font-size:0.9rem;">
        總輸出 <strong>${summary.mvpDamage}</strong> ・ 擊倒 <strong>${summary.mvpKos}</strong> ・ 接殺 <strong>${summary.mvpCatches}</strong>
      </div>
    `;

    this.getEl('result-table-wrap').innerHTML = `
      <table class="result-table">
        <thead>
          <tr><th>球員</th><th>陣營</th><th>輸出傷害</th><th>擊倒數</th><th>接殺數</th><th>魔球施放</th><th>狀態</th></tr>
        </thead>
        <tbody>
          ${summary.playerStats
            .map(
              (s) => `<tr>
              <td><strong>${s.name}</strong></td>
              <td>${s.side === 'left' ? '左側' : s.side === 'right' ? '右側' : '混戰'}</td>
              <td>${s.damageDealt}</td>
              <td>${s.knockouts}</td>
              <td>${s.catches}</td>
              <td>${s.supersThrown}</td>
              <td>${s.alive ? '存活' : '升天'}</td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>
    `;

    const nextBtn = this.getEl('btn-result-next');
    const canAdvance =
      summary.mode === 'world_tour' &&
      summary.winnerSide === 'left' &&
      this.tourSelectedIdx < WORLD_TOUR_OPPONENT_IDS.length - 1;
    nextBtn.classList.toggle('hidden', !canAdvance);

    this.showScreen('screen-result');
  }
}
