import type { CharacterDef, HairStyle, PlayerAnimState, TeamDef } from '../types.ts';

const spriteCache = new Map<string, HTMLCanvasElement>();

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
}

function darken(hex: string, amount = 0.28): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#111111';
  const r = Math.max(0, Math.floor(parseInt(clean.slice(0, 2), 16) * (1 - amount)));
  const g = Math.max(0, Math.floor(parseInt(clean.slice(2, 4), 16) * (1 - amount)));
  const b = Math.max(0, Math.floor(parseInt(clean.slice(4, 6), 16) * (1 - amount)));
  return `rgb(${r},${g},${b})`;
}

function drawHair(
  ctx: CanvasRenderingContext2D,
  style: HairStyle,
  hairColor: string,
  trimColor: string,
  hx: number,
  hy: number
): void {
  const shade = darken(hairColor, 0.3);
  switch (style) {
    case 'pompadour':
      // Classic Kunio forward-swept pompadour
      px(ctx, hx + 1, hy - 3, 12, 4, hairColor);
      px(ctx, hx + 4, hy - 5, 11, 3, hairColor);
      px(ctx, hx + 12, hy - 4, 4, 3, shade);
      px(ctx, hx, hy, 3, 5, hairColor);
      break;
    case 'spiky':
      px(ctx, hx + 1, hy - 2, 11, 3, hairColor);
      px(ctx, hx + 1, hy - 5, 3, 3, hairColor);
      px(ctx, hx + 5, hy - 6, 3, 4, hairColor);
      px(ctx, hx + 9, hy - 5, 3, 3, hairColor);
      px(ctx, hx, hy, 2, 5, shade);
      break;
    case 'bandana':
      px(ctx, hx + 1, hy - 2, 11, 3, hairColor);
      px(ctx, hx, hy + 1, 13, 2, trimColor);
      px(ctx, hx - 3, hy + 1, 3, 2, trimColor);
      px(ctx, hx - 4, hy + 3, 2, 2, trimColor);
      break;
    case 'turban':
      px(ctx, hx - 1, hy - 5, 15, 7, hairColor);
      px(ctx, hx + 1, hy - 6, 11, 2, shade);
      px(ctx, hx + 8, hy - 4, 2, 2, trimColor);
      break;
    case 'viking':
      px(ctx, hx, hy - 2, 13, 4, '#64748b'); // Steel helm
      px(ctx, hx - 3, hy - 5, 3, 4, '#f8fafc'); // Left horn
      px(ctx, hx + 12, hy - 5, 3, 4, '#f8fafc'); // Right horn
      px(ctx, hx + 1, hy + 2, 11, 2, hairColor); // Blond fringe
      break;
    case 'pigtail':
      px(ctx, hx + 1, hy - 2, 11, 3, hairColor);
      px(ctx, hx - 4, hy + 1, 4, 3, hairColor);
      px(ctx, hx - 6, hy + 3, 3, 4, shade);
      px(ctx, hx - 1, hy + 1, 2, 2, trimColor);
      break;
    case 'ushanka':
      px(ctx, hx - 1, hy - 4, 15, 6, '#57534e');
      px(ctx, hx + 5, hy - 3, 3, 3, '#ef4444'); // Red star badge
      px(ctx, hx - 1, hy + 1, 3, 6, '#44403c'); // Ear flap
      px(ctx, hx + 11, hy + 1, 3, 6, '#44403c');
      break;
    case 'dreads':
      px(ctx, hx, hy - 3, 13, 4, hairColor);
      px(ctx, hx - 2, hy, 3, 9, hairColor);
      px(ctx, hx + 1, hy - 1, 2, 4, shade);
      px(ctx, hx + 1, hy + 1, 12, 2, trimColor);
      break;
    case 'afro':
      px(ctx, hx - 2, hy - 6, 16, 8, hairColor);
      px(ctx, hx - 3, hy - 3, 3, 6, shade);
      break;
    case 'slick':
      px(ctx, hx, hy - 2, 13, 3, hairColor);
      px(ctx, hx - 1, hy, 4, 4, hairColor);
      px(ctx, hx + 3, hy - 3, 8, 2, shade);
      break;
    case 'shadow_hood':
      px(ctx, hx - 1, hy - 4, 15, 13, '#09090b');
      px(ctx, hx + 1, hy - 2, 11, 10, '#18181b');
      px(ctx, hx + 5, hy + 2, 8, 7, '#0f172a'); // Dark face shadow
      break;
    case 'short':
    default:
      px(ctx, hx + 1, hy - 2, 11, 4, hairColor);
      px(ctx, hx, hy, 3, 5, hairColor);
      break;
  }
}

function drawFace(
  ctx: CanvasRenderingContext2D,
  anim: PlayerAnimState,
  isShadow: boolean,
  hx: number,
  hy: number
): void {
  const eyeColor = isShadow ? '#f43f5e' : '#0f172a';

  if (anim === 'hit_bulge') {
    // Classic bulging eyes popping out past face!
    px(ctx, hx + 4, hy + 3, 4, 4, '#ffffff');
    px(ctx, hx + 10, hy + 3, 4, 4, '#ffffff');
    px(ctx, hx + 6, hy + 4, 2, 2, '#09090b');
    px(ctx, hx + 12, hy + 4, 2, 2, '#09090b');
    // Giant shocked mouth
    px(ctx, hx + 6, hy + 8, 5, 3, '#7f1d1d');
    px(ctx, hx + 7, hy + 9, 3, 1, '#fca5a5');
    return;
  }

  if (anim === 'squashed') {
    // Dizzy X eyes
    px(ctx, hx + 4, hy + 4, 2, 2, eyeColor);
    px(ctx, hx + 10, hy + 4, 2, 2, eyeColor);
    px(ctx, hx + 6, hy + 8, 4, 1, '#7f1d1d');
    return;
  }

  if (anim === 'angel') {
    px(ctx, hx + 4, hy + 4, 2, 2, '#475569');
    px(ctx, hx + 10, hy + 4, 2, 2, '#475569');
    px(ctx, hx + 6, hy + 8, 4, 1, '#64748b');
    return;
  }

  if (anim === 'pant') {
    // Tired squinted eyes + open gasping mouth + sweat drop
    px(ctx, hx + 4, hy + 4, 3, 1, eyeColor);
    px(ctx, hx + 9, hy + 4, 3, 1, eyeColor);
    px(ctx, hx + 6, hy + 7, 4, 3, '#7f1d1d');
    // Blue sweat drop
    px(ctx, hx + 1, hy + 2, 2, 3, '#38bdf8');
    return;
  }

  // Fierce Nekketsu eyes (facing right by default)
  px(ctx, hx + 5, hy + 3, 2, 3, '#ffffff');
  px(ctx, hx + 6, hy + 4, 2, 2, eyeColor);
  px(ctx, hx + 10, hy + 3, 2, 3, '#ffffff');
  px(ctx, hx + 11, hy + 4, 2, 2, eyeColor);
  // Angry brow
  px(ctx, hx + 5, hy + 2, 3, 1, '#1e293b');
  px(ctx, hx + 9, hy + 2, 4, 1, '#1e293b');

  if (anim === 'throw_windup' || anim === 'throw_release' || anim === 'catch_skid') {
    // Clenched grit teeth!
    px(ctx, hx + 6, hy + 8, 5, 2, '#ffffff');
    px(ctx, hx + 8, hy + 8, 1, 2, '#94a3b8');
  } else {
    px(ctx, hx + 7, hy + 8, 4, 1, '#7c2d12');
  }
}

export function getPlayerSprite(
  charDef: CharacterDef,
  uniformMain: string,
  uniformTrim: string,
  pantsColor: string,
  anim: PlayerAnimState,
  frozen = false,
  hitFlash = false
): HTMLCanvasElement {
  const key = `${charDef.id}_${uniformMain}_${uniformTrim}_${anim}_${frozen ? 'F' : ''}_${hitFlash ? 'W' : ''}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  // Logical sprite grid: 28 x 32 pixels
  const w = 28;
  const h = 32;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const isShadow = charDef.teamId === 'shadow';
  const skin = anim === 'angel' ? '#e2e8f0' : frozen ? '#bae6fd' : charDef.skinColor;
  const skinShade = darken(skin, 0.22);
  const shirt = anim === 'angel' ? '#f8fafc' : frozen ? '#7dd3fc' : uniformMain;
  const shirtShade = darken(shirt, 0.25);
  const trim = anim === 'angel' ? '#fde047' : uniformTrim;
  const pants = anim === 'angel' ? '#cbd5e1' : frozen ? '#0284c7' : pantsColor;

  if (anim === 'squashed') {
    // Flat pancake pixel body on floor
    px(ctx, 2, 24, 24, 6, '#0f172a');
    px(ctx, 3, 25, 22, 4, shirt);
    px(ctx, 6, 22, 16, 4, skin);
    px(ctx, 5, 21, 18, 2, charDef.hairColor);
    px(ctx, 9, 23, 2, 2, '#0f172a');
    px(ctx, 16, 23, 2, 2, '#0f172a');
    spriteCache.set(key, canvas);
    return canvas;
  }

  let headX = 7;
  let headY = 6;
  let bodyX = 9;
  let bodyY = 17;

  if (anim === 'duck') {
    headY = 13;
    bodyY = 22;
  } else if (anim === 'run1' || anim === 'run2') {
    headX = 9;
    headY = anim === 'run1' ? 5 : 6;
    bodyX = 9;
    bodyY = anim === 'run1' ? 16 : 17;
  } else if (anim === 'throw_windup') {
    headX = 6;
    bodyX = 8;
  } else if (anim === 'throw_release') {
    headX = 10;
    bodyX = 10;
  } else if (anim === 'catch_skid') {
    headX = 6;
    bodyX = 8;
  } else if (anim === 'hit_bulge') {
    headX = 6;
    headY = 5;
  }

  // Halo & Wings for Angel
  if (anim === 'angel') {
    // Golden halo
    px(ctx, headX + 2, headY - 6, 9, 2, '#facc15');
    px(ctx, headX + 4, headY - 7, 5, 1, '#fef08a');
    // Left fluttering wing
    px(ctx, bodyX - 6, bodyY - 2, 6, 4, '#ffffff');
    px(ctx, bodyX - 8, bodyY - 4, 4, 3, '#e0f2fe');
    // Right wing
    px(ctx, bodyX + 10, bodyY - 2, 6, 4, '#ffffff');
    px(ctx, bodyX + 14, bodyY - 4, 4, 3, '#e0f2fe');
  }

  // Outline silhouette helper behind body & legs
  if (anim !== 'duck') {
    // Legs & Shoes
    if (anim === 'run1') {
      px(ctx, bodyX - 1, bodyY + 7, 4, 5, pants);
      px(ctx, bodyX + 7, bodyY + 6, 4, 5, pants);
      px(ctx, bodyX - 2, bodyY + 11, 5, 3, '#f8fafc');
      px(ctx, bodyX + 8, bodyY + 10, 5, 3, trim);
    } else if (anim === 'run2') {
      px(ctx, bodyX + 1, bodyY + 7, 4, 5, pants);
      px(ctx, bodyX + 5, bodyY + 7, 4, 5, pants);
      px(ctx, bodyX + 1, bodyY + 11, 5, 3, trim);
      px(ctx, bodyX + 6, bodyY + 11, 5, 3, '#f8fafc');
    } else if (anim === 'jump') {
      px(ctx, bodyX + 1, bodyY + 6, 4, 4, pants);
      px(ctx, bodyX + 6, bodyY + 5, 4, 4, pants);
      px(ctx, bodyX, bodyY + 9, 5, 3, '#f8fafc');
      px(ctx, bodyX + 7, bodyY + 8, 5, 3, trim);
    } else if (anim === 'catch_skid') {
      px(ctx, bodyX - 1, bodyY + 7, 4, 5, pants);
      px(ctx, bodyX + 7, bodyY + 7, 5, 5, pants);
      px(ctx, bodyX - 2, bodyY + 11, 5, 3, '#f8fafc');
      px(ctx, bodyX + 8, bodyY + 11, 6, 3, trim);
    } else if (anim === 'angel') {
      // Floating ghost tail
      px(ctx, bodyX + 2, bodyY + 7, 6, 4, '#e2e8f0');
      px(ctx, bodyX + 4, bodyY + 11, 3, 2, '#cbd5e1');
    } else {
      // Standing stance
      px(ctx, bodyX + 1, bodyY + 7, 4, 5, pants);
      px(ctx, bodyX + 6, bodyY + 7, 4, 5, pants);
      px(ctx, bodyX + 1, bodyY + 11, 5, 3, '#f8fafc');
      px(ctx, bodyX + 6, bodyY + 11, 5, 3, '#f8fafc');
      px(ctx, bodyX + 4, bodyY + 11, 2, 2, trim);
      px(ctx, bodyX + 9, bodyY + 11, 2, 2, trim);
    }
  } else {
    // Ducking crouched shoes
    px(ctx, bodyX + 1, bodyY + 5, 10, 3, pants);
    px(ctx, bodyX + 1, bodyY + 7, 5, 3, '#f8fafc');
    px(ctx, bodyX + 7, bodyY + 7, 5, 3, trim);
  }

  // Torso (Nekketsu gakuran / jersey)
  const torsoH = anim === 'duck' ? 6 : 8;
  px(ctx, bodyX - 1, bodyY - 1, 12, torsoH + 2, '#0f172a'); // dark outline
  px(ctx, bodyX, bodyY, 10, torsoH, shirt);
  px(ctx, bodyX, bodyY + torsoH - 2, 10, 2, shirtShade);
  // Collar & stripe trim
  px(ctx, bodyX + 2, bodyY, 6, 2, trim);
  px(ctx, bodyX + 4, bodyY + 2, 2, torsoH - 3, trim);

  // Arms
  if (anim === 'throw_windup') {
    px(ctx, bodyX - 5, bodyY + 1, 6, 3, shirt);
    px(ctx, bodyX - 7, bodyY, 3, 4, skin); // cocked back fist
    px(ctx, bodyX + 9, bodyY + 2, 4, 3, skin);
  } else if (anim === 'throw_release') {
    px(ctx, bodyX + 9, bodyY + 1, 8, 3, shirt);
    px(ctx, bodyX + 16, bodyY, 4, 4, skin); // punching forward!
  } else if (anim === 'catch_skid') {
    px(ctx, bodyX + 8, bodyY + 1, 6, 3, shirt);
    px(ctx, bodyX + 13, bodyY, 3, 5, skin); // outstretched catch hands
  } else if (anim === 'hit_bulge') {
    px(ctx, bodyX - 4, bodyY - 1, 4, 4, skin);
    px(ctx, bodyX + 10, bodyY - 1, 4, 4, skin);
  } else if (anim === 'angel') {
    px(ctx, bodyX + 9, bodyY - 2, 4, 3, '#f8fafc');
    px(ctx, bodyX + 12, bodyY - 4, 3, 3, '#e2e8f0'); // waving hand
  } else {
    px(ctx, bodyX - 2, bodyY + 1, 3, 5, shirtShade);
    px(ctx, bodyX - 2, bodyY + 5, 3, 2, skin);
    px(ctx, bodyX + 9, bodyY + 1, 3, 5, shirt);
    px(ctx, bodyX + 9, bodyY + 5, 3, 2, skin);
  }

  // Big Nekketsu Chibi Head (13 x 11)
  px(ctx, headX - 1, headY - 1, 15, 13, '#0f172a'); // Crisp dark outline
  px(ctx, headX, headY, 13, 11, skin);
  px(ctx, headX, headY + 9, 13, 2, skinShade);
  // Ear
  px(ctx, headX + 1, headY + 5, 2, 3, skinShade);

  // Hair / Headgear
  drawHair(ctx, charDef.hairStyle, charDef.hairColor, uniformTrim, headX, headY);

  // Facial Expression
  drawFace(ctx, anim, isShadow, headX, headY);

  // Hit white flash overlay
  if (hitFlash) {
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
  }

  spriteCache.set(key, canvas);
  return canvas;
}

export function renderPortraitToCanvas(
  canvas: HTMLCanvasElement,
  charDef: CharacterDef,
  teamDef: TeamDef
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Subtle industrial backing
  ctx.fillStyle = '#18181b';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = teamDef.uniformTrim;
  ctx.fillRect(0, canvas.height - 4, canvas.width, 4);

  const sprite = getPlayerSprite(
    charDef,
    teamDef.uniformMain,
    teamDef.uniformTrim,
    teamDef.pantsColor,
    'idle'
  );
  // Draw cropped upper torso + head zoomed sharply
  const scale = canvas.width / 22;
  ctx.drawImage(sprite, 3, 1, 22, 22, 0, 2, canvas.width, 22 * scale);
}
