export interface PlayerInput {
  moveX: number; // -1..1
  moveY: number; // -1..1
  dash: boolean;
  throwHeld: boolean;
  throwJustPressed: boolean;
  passJustPressed: boolean;
  jumpJustPressed: boolean;
}

const EMPTY_INPUT: PlayerInput = {
  moveX: 0,
  moveY: 0,
  dash: false,
  throwHeld: false,
  throwJustPressed: false,
  passJustPressed: false,
  jumpJustPressed: false,
};

interface TapState {
  lastDir: -1 | 0 | 1;
  lastReleaseTime: number;
  doubleTapActiveDir: -1 | 0 | 1;
  prevLeft: boolean;
  prevRight: boolean;
}

export type VirtualKey = 'left' | 'right' | 'up' | 'down' | 'throw' | 'pass' | 'jump' | 'dash';

export class InputManager {
  private keysDown = new Set<string>();
  private keysJustPressed = new Set<string>();
  private virtualDown: Record<VirtualKey, boolean> = {
    left: false,
    right: false,
    up: false,
    down: false,
    throw: false,
    pass: false,
    jump: false,
    dash: false,
  };
  private autoDashUntilMs = 0;
  private autoDashDir: -1 | 1 = 1;
  private stickX = 0;
  private stickY = 0;
  private stickDash = false;

  private prevThrow = [false, false];
  private prevPass = [false, false];
  private prevJump = [false, false];
  private tapStates: [TapState, TapState] = [
    { lastDir: 0, lastReleaseTime: 0, doubleTapActiveDir: 0, prevLeft: false, prevRight: false },
    { lastDir: 0, lastReleaseTime: 0, doubleTapActiveDir: 0, prevLeft: false, prevRight: false },
  ];

  constructor() {
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag !== 'INPUT' && tag !== 'SELECT' && tag !== 'TEXTAREA') {
          e.preventDefault();
        }
      }
      if (!this.keysDown.has(e.code)) {
        this.keysJustPressed.add(e.code);
      }
      this.keysDown.add(e.code);
    });

    window.addEventListener('keyup', (e) => {
      this.keysDown.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this.keysDown.clear();
      this.keysJustPressed.clear();
      this.clearVirtualKeys();
    });
  }

  public setVirtualKey(key: VirtualKey, pressed: boolean): void {
    this.virtualDown[key] = pressed;
  }

  public setVirtualStick(nx: number, ny: number, dash: boolean): void {
    this.stickX = Math.max(-1, Math.min(1, nx));
    this.stickY = Math.max(-1, Math.min(1, ny));
    this.stickDash = dash;
  }

  public triggerAutoDash(dir: -1 | 1, nowMs = performance.now()): void {
    this.autoDashDir = dir;
    this.autoDashUntilMs = nowMs + 1150;
  }

  public clearVirtualKeys(): void {
    (Object.keys(this.virtualDown) as VirtualKey[]).forEach((k) => {
      this.virtualDown[k] = false;
    });
    this.autoDashUntilMs = 0;
    this.stickX = 0;
    this.stickY = 0;
    this.stickDash = false;
  }

  public endFrame(): void {
    this.keysJustPressed.clear();
  }

  private anyDown(codes: string[]): boolean {
    for (const c of codes) {
      if (this.keysDown.has(c)) return true;
    }
    return false;
  }

  public samplePlayer(slot: 0 | 1, hasTwoHumans: boolean, nowMs: number): PlayerInput {
    const solo = !hasTwoHumans;
    if (slot === 1 && !hasTwoHumans) {
      return { ...EMPTY_INPUT };
    }

    let left = false;
    let right = false;
    let up = false;
    let down = false;
    let throwBtn = false;
    let passBtn = false;
    let jumpBtn = false;
    let dashBtn = false;

    if (slot === 0) {
      left =
        this.anyDown(solo ? ['KeyA', 'ArrowLeft'] : ['KeyA']) ||
        this.virtualDown.left ||
        this.stickX < -0.22;
      right =
        this.anyDown(solo ? ['KeyD', 'ArrowRight'] : ['KeyD']) ||
        this.virtualDown.right ||
        this.stickX > 0.22;
      up =
        this.anyDown(solo ? ['KeyW', 'ArrowUp'] : ['KeyW']) ||
        this.virtualDown.up ||
        this.stickY < -0.24;
      down =
        this.anyDown(solo ? ['KeyS', 'ArrowDown'] : ['KeyS']) ||
        this.virtualDown.down ||
        this.stickY > 0.24;

      throwBtn = this.anyDown(solo ? ['KeyF', 'KeyJ', 'KeyZ'] : ['KeyF']) || this.virtualDown.throw;
      passBtn = this.anyDown(solo ? ['KeyG', 'KeyK', 'KeyX'] : ['KeyG']) || this.virtualDown.pass;
      jumpBtn =
        this.anyDown(solo ? ['KeyH', 'KeyL', 'Space', 'KeyC'] : ['KeyH', 'Space']) ||
        this.virtualDown.jump;
      dashBtn =
        this.anyDown(solo ? ['ShiftLeft', 'ShiftRight', 'KeyU', 'KeyI'] : ['ShiftLeft']) ||
        this.virtualDown.dash ||
        this.stickDash;

      if (nowMs < this.autoDashUntilMs) {
        if ((this.autoDashDir === 1 && left) || (this.autoDashDir === -1 && right) || throwBtn) {
          this.autoDashUntilMs = 0;
        } else {
          if (this.autoDashDir === 1) right = true;
          else left = true;
          dashBtn = true;
        }
      }
    } else {
      left = this.anyDown(['ArrowLeft']);
      right = this.anyDown(['ArrowRight']);
      up = this.anyDown(['ArrowUp']);
      down = this.anyDown(['ArrowDown']);

      throwBtn = this.anyDown(['KeyJ', 'Numpad1']);
      passBtn = this.anyDown(['KeyK', 'Numpad2']);
      jumpBtn = this.anyDown(['KeyL', 'Numpad3']);
      dashBtn = this.anyDown(['ShiftRight', 'Semicolon', 'Numpad0']);
    }

    // Gamepad support (slot 0 -> pad 0, slot 1 -> pad 1)
    try {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[slot];
      if (pad && pad.connected) {
        const axX = pad.axes[0] ?? 0;
        const axY = pad.axes[1] ?? 0;
        if (axX < -0.35 || pad.buttons[14]?.pressed) left = true;
        if (axX > 0.35 || pad.buttons[15]?.pressed) right = true;
        if (axY < -0.35 || pad.buttons[12]?.pressed) up = true;
        if (axY > 0.35 || pad.buttons[13]?.pressed) down = true;
        if (pad.buttons[0]?.pressed || pad.buttons[2]?.pressed) throwBtn = true;
        if (pad.buttons[1]?.pressed) passBtn = true;
        if (pad.buttons[3]?.pressed || pad.buttons[4]?.pressed) jumpBtn = true;
        if (pad.buttons[5]?.pressed || pad.buttons[7]?.pressed) dashBtn = true;
      }
    } catch {
      // Ignore gamepad permissions issues in sandbox
    }

    // Classic FC fallback: pressing Throw + Pass simultaneously triggers Jump
    if (throwBtn && passBtn) {
      jumpBtn = true;
    }

    // Double-tap left/right dash detector
    const tap = this.tapStates[slot];
    const dirNow: -1 | 0 | 1 = left && !right ? -1 : right && !left ? 1 : 0;

    if (left && !tap.prevLeft) {
      if (tap.lastDir === -1 && nowMs - tap.lastReleaseTime < 260) {
        tap.doubleTapActiveDir = -1;
      }
    }
    if (right && !tap.prevRight) {
      if (tap.lastDir === 1 && nowMs - tap.lastReleaseTime < 260) {
        tap.doubleTapActiveDir = 1;
      }
    }

    if (tap.prevLeft && !left) {
      tap.lastDir = -1;
      tap.lastReleaseTime = nowMs;
    }
    if (tap.prevRight && !right) {
      tap.lastDir = 1;
      tap.lastReleaseTime = nowMs;
    }
    if (dirNow === 0 || (tap.doubleTapActiveDir !== 0 && dirNow !== tap.doubleTapActiveDir)) {
      tap.doubleTapActiveDir = 0;
    }

    tap.prevLeft = left;
    tap.prevRight = right;

    const throwJustPressed = throwBtn && !this.prevThrow[slot];
    const passJustPressed = passBtn && !this.prevPass[slot];
    const jumpJustPressed = jumpBtn && !this.prevJump[slot];

    this.prevThrow[slot] = throwBtn;
    this.prevPass[slot] = passBtn;
    this.prevJump[slot] = jumpBtn;

    const moveX = (right ? 1 : 0) - (left ? 1 : 0);
    const moveY = (down ? 1 : 0) - (up ? 1 : 0);
    const isMovingHoriz = moveX !== 0;

    return {
      moveX,
      moveY,
      dash: (dashBtn && (moveX !== 0 || moveY !== 0)) || (isMovingHoriz && tap.doubleTapActiveDir === moveX),
      throwHeld: throwBtn,
      throwJustPressed,
      passJustPressed,
      jumpJustPressed,
    };
  }
}
