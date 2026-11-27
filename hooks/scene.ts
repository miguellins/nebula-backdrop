/** Scene width, in the proportion of the reference photo. */
const W = 2000
/** Scene height. */
const H = 1335

/** Number of small stars. */
const STARS = 480
/** Every 16th small star twinkles. */
const TWINKLE_EVERY = 16

/** Number of still dust stars, drawn as dots of a few paths. */
const DUST = 14500

/** Dense dust areas: center, spread and share of all dust. */
const DUST_AREAS = [
  [960, 660, 115, 88, 0.34],
  [1000, 690, 280, 215, 0.3],
  [700, 960, 190, 110, 0.1],
] as const

/** Dust looks, faint to bright: color, width, opacity and share. */
const DUST_LOOKS = [
  ['#aab6ea', 1.2, 0.5, 0.34],
  ['#eec0d4', 1.2, 0.65, 0.26],
  ['#dfe6ff', 1.5, 0.7, 0.24],
  ['#ffffff', 1.8, 0.7, 0.13],
  ['#ffffff', 2.4, 0.85, 0.03],
] as const

/** Nebula clouds, back to front: center, radii, color, peak opacity. */
const CLOUDS = [
  [1000, 660, 700, 560, '#2a2260', 0.45],
  [960, 640, 430, 340, '#4a3a8c', 0.5],
  [1150, 690, 300, 260, '#243a80', 0.55],
  [960, 660, 250, 200, '#a8648c', 0.45],
  [620, 940, 300, 190, '#4a2638', 0.45],
  [850, 1120, 340, 180, '#4a2638', 0.35],
] as const

/** Bright blue stars of the photo: position and core radius. */
const BRIGHT = [
  [1040, 203, 3.5],
  [598, 877, 2.8],
  [737, 572, 2],
  [805, 843, 2],
  [925, 1081, 1.6],
  [1215, 388, 1.6],
] as const

/** Shooting star paths, in the side areas: start point and angle in degrees. */
const SHOOTS = [
  [120, 160, 24],
  [1880, 240, 146],
  [1500, 90, 38],
] as const

/** Small star tints and their shares: white, blue, yellow and orange, as in a real sky. */
const TINTS = [
  ['#ffffff', 0.62],
  ['#cfd8ff', 0.27],
  ['#ffd9a8', 0.08],
  ['#ffbf8a', 0.03],
] as const

/** Seeded random numbers (mulberry32), so each draw is the same. */
function random(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** A radial gradient that fades from `peak` to nothing at the rim. */
const glow = (id: string, color: string, peak: number) =>
  `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${peak}"/><stop offset="0.55" stop-color="${color}" stop-opacity="${(peak * 0.45).toFixed(2)}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`

/** The small stars: 60% over the whole sky, 40% around the core. */
function stars(): string {
  const next = random(20261127)
  const all = Array.from({ length: STARS }, (_, i) => {
    const near = i % 5 < 2
    const angle = next() * Math.PI * 2
    const reach = next()
    const x = near ? 960 + Math.cos(angle) * reach * 520 : next() * W
    const y = near ? 670 + Math.sin(angle) * reach * 400 : next() * H
    const size = 0.5 + next() ** 4 * 1.7
    let roll = next()
    const tint = TINTS.find(([, share]) => (roll -= share) < 0)?.[0] ?? '#ffffff'
    const opacity = 0.45 + next() * 0.5
    const twinkle = i % TWINKLE_EVERY === 0 ? ` class="tw tw${(i / TWINKLE_EVERY) % 6}"` : ''
    const r = twinkle ? size + 0.7 : size
    return `<circle${twinkle} cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="${tint}" opacity="${opacity.toFixed(2)}"/>`
  })
  return all.join('')
}

/** Dots as short relative moves, in serpentine rows, to save characters. */
function pack(dots: readonly (readonly [number, number])[]): string {
  const row = (y: number) => Math.floor(y / 16)
  let at = [0, 0]
  return [...dots]
    .sort((a, b) => row(a[1]) - row(b[1]) || (row(a[1]) % 2 ? b[0] - a[0] : a[0] - b[0]))
    .map(([x, y], i) => {
      const dx = x - (at[0] ?? 0)
      const dy = y - (at[1] ?? 0)
      at = [x, y]
      return `${i ? 'm' : 'M'}${dx}${dy < 0 ? '' : ' '}${dy}z`
    })
    .join('')
}

/** Still dust: dense around the nebula, thin over the rest of the sky. */
function dust(): string {
  const next = random(5381)
  const dots = DUST_LOOKS.map(() => [] as (readonly [number, number])[])
  const pick = <T extends readonly unknown[]>(list: readonly T[], at: number, share: (item: T) => number) => {
    let sum = 0
    return list.findIndex(item => at < (sum += share(item)))
  }
  for (let count = 0; count < DUST; ) {
    const area = DUST_AREAS[pick(DUST_AREAS, next(), a => a[4])]
    const spread = Math.sqrt(-2 * Math.log(1 - next()))
    const angle = next() * Math.PI * 2
    const x = Math.round(area ? area[0] + Math.cos(angle) * spread * area[2] : next() * W)
    const y = Math.round(area ? area[1] + Math.sin(angle) * spread * area[3] : next() * H)
    const look = pick(DUST_LOOKS, next(), l => l[3])
    if (x < 0 || x > W || y < 0 || y > H) continue
    dots[Math.max(look, 0)]?.push([x, y])
    count++
  }
  return DUST_LOOKS.map(
    ([color, width, opacity], i) =>
      `<path d="${pack(dots[i] ?? [])}" stroke="${color}" stroke-width="${width}" stroke-opacity="${opacity}" stroke-linecap="round"/>`,
  ).join('')
}

/** Shooting stars: a thin trail that is invisible until its turn. */
const shootingStars = () =>
  SHOOTS.map(
    ([x, y, angle], i) =>
      `<g transform="translate(${x} ${y}) rotate(${angle})"><rect class="shoot s${i}" width="190" height="3" rx="1.5" fill="url(#trail)" opacity="0"/></g>`,
  ).join('')

/** CSS rules for items that share one animation and differ in timing. */
const timed = (name: string, rules: readonly string[]) => rules.map((rule, n) => `.${name}${n}{${rule}}`).join('')

/** CSS motion: twinkle, nebula, halo pulse and shooting stars. */
const STYLE = [
  '<style>',
  '@keyframes twinkle{50%{opacity:0.1}}',
  '@keyframes breathe{50%{opacity:0.6}}',
  '@keyframes pulse{50%{transform:scale(1.2);opacity:0.7}}',
  '@keyframes shoot{0%{opacity:0;transform:translateX(0px)}1%{opacity:0.9}5%,100%{opacity:0;transform:translateX(520px)}}',
  '.neb{animation:breathe 16s ease-in-out infinite}',
  '.halo{transform-box:fill-box;transform-origin:center;animation:pulse 5s ease-in-out infinite}',
  timed('h', BRIGHT.map((_, n) => `animation-duration:${5 + n}s;animation-delay:-${n * 1.3}s`)),
  '.shoot{animation:shoot 24s linear infinite}',
  timed('s', [17, 29, 43].map((s, n) => `animation-duration:${s}s;animation-delay:${[2, 9, 21][n]}s`)),
  '.tw{animation:twinkle 3s ease-in-out infinite}',
  timed('tw', [0, 1, 2, 3, 4, 5].map(n => `animation-duration:${(30 + n * 6) / 10}s;animation-delay:-${n * 1.7}s`)),
  '@media (prefers-reduced-motion:reduce){*{animation:none!important}}',
  '</style>',
].join('')

/** The whole backdrop drawing, built once. */
export const SCENE: string = [
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">`,
  STYLE,
  '<defs><radialGradient id="sky"><stop offset="0" stop-color="#0a0c24"/><stop offset="1" stop-color="#02030a"/></radialGradient>',
  ...CLOUDS.map(([, , , , color, peak], i) => glow(`c${i}`, color, peak)),
  '<radialGradient id="halo"><stop offset="0" stop-color="#dce8ff" stop-opacity="0.95"/><stop offset="0.18" stop-color="#8fb0ff" stop-opacity="0.45"/><stop offset="0.45" stop-color="#5a8cff" stop-opacity="0.1"/><stop offset="1" stop-color="#5a8cff" stop-opacity="0"/></radialGradient>',
  '<linearGradient id="trail"><stop offset="0" stop-color="#cfd8ff" stop-opacity="0"/><stop offset="1" stop-color="#ffffff"/></linearGradient>',
  '</defs>',
  `<rect width="${W}" height="${H}" fill="url(#sky)"/>`,
  '<g class="neb">',
  ...CLOUDS.map(([cx, cy, rx, ry], i) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#c${i})"/>`),
  '</g>',
  dust(),
  stars(),
  ...BRIGHT.map(
    ([x, y, r], i) =>
      `<ellipse class="halo h${i}" cx="${x}" cy="${y}" rx="${r * 5}" ry="${r * 5}" fill="url(#halo)"/><circle cx="${x}" cy="${y}" r="${r}" fill="#f4f8ff"/>`,
  ),
  shootingStars(),
  '</svg>',
].join('')
