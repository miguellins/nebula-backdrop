import { expect, test } from 'claude-code/testing'

/** One backdrop draw of this mod's scene. */
const BACKDROP = {
  plugin: 'nebula-backdrop',
  component: 'Backdrop',
  requestId: 'theme',
  props: { scene: 'nebula', plugin: 'nebula-backdrop', glass: { blur: 10, opacity: 0.45 } },
} as const

/** The theme names this scene, its glass and dark mode. */
test('session start sets the scene in dark mode', async ($, on) => {
  const sets: unknown[] = []
  /** Stands for the engine's `session.start`. */
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  /** Stands for the engine's `theme.set`. */
  on('theme.set', (_, e) => {
    sets.push(e)
    return { value: { isDrawn: true, requestId: 'theme' } }
  })
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(sets).toHaveLength(1)
  expect(sets[0]).toMatchObject({
    backdrop: { scene: 'nebula', glass: { blur: 10, opacity: 0.45 } },
    overrideColorScheme: 'dark',
  })
})

/** An older app build refuses the theme; the session still starts. */
test('session start continues when theme.set fails', async ($, on) => {
  const logs: unknown[] = []
  /** Stands for the engine's `session.start`. */
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  /** Stands for the engine's `theme.set`. */
  on('theme.set', () => {
    throw new Error('unsupported')
  })
  /** Stands for the engine's `ui.log`. */
  on('ui.log', (_, e) => {
    logs.push(e)
    return { value: undefined }
  })
  const started = await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(started.cwd).toBe('/')
  expect(logs).toHaveLength(1)
})

/** The drawing obeys the engine limits and rests visible. */
test('the desktop backdrop is a small, pure, still-safe SVG', async $ => {
  const ui = await $.ui.mount({ ...BACKDROP, surface: 'desktop' })
  const source = String((await ui.find({ type: 'Svg' }))?.props.source)
  expect(source.length).toBeLessThan(131072)
  expect(source).toContain('viewBox="0 0 2000 1335"')
  expect(source).toContain('preserveAspectRatio="xMidYMid slice"')
  expect(source).toContain('@keyframes twinkle')
  expect(source).toContain('@keyframes breathe')
  expect(source).not.toMatch(/<image|<filter|<!--|href|CDATA|&/)
  expect(source.match(/ opacity="0"/g)).toHaveLength(3)
  const stars = source.match(/<circle/g)?.length ?? 0
  expect(stars).toBeGreaterThanOrEqual(400)
  expect(stars).toBeLessThanOrEqual(600)
  expect(source.match(/class="tw tw\d"/g)).toHaveLength(30)
  const resting = [...source.matchAll(/<circle[^>]* opacity="([^"]+)"/g)].map(m => Number(m[1]))
  expect(resting).toHaveLength(480)
  expect(Math.min(...resting)).toBeGreaterThanOrEqual(0.4)
  const fills = [...source.matchAll(/<circle[^>]* fill="([^"]+)"/g)].map(m => m[1])
  const share = (color: string) => fills.filter(f => f === color).length / fills.length
  expect(share('#ffffff')).toBeGreaterThan(0.5)
  expect(share('#ffd9a8') + share('#ffbf8a')).toBeGreaterThan(0.08)
  expect(share('#ffd9a8') + share('#ffbf8a')).toBeLessThan(0.15)
  expect(share('#ffe3d6')).toBe(0)
  expect(source).toContain('@keyframes twinkle{50%{opacity:0.1}}')
  expect(source).toContain('@keyframes breathe{50%{opacity:0.6}}')
  expect(source).toContain('animation:breathe 16s')
  expect(source).toContain('.tw5{animation-duration:6s')
  const twinkling = [...source.matchAll(/class="tw tw\d"[^>]* r="([^"]+)"/g)].map(m => Number(m[1]))
  expect(Math.min(...twinkling)).toBeGreaterThanOrEqual(1.2)
  const radii = [...source.matchAll(/<circle[^>]* r="([^"]+)"/g)].map(m => Number(m[1]))
  expect(Math.max(...radii)).toBeLessThanOrEqual(3.5)
  const halos = [...source.matchAll(/<ellipse class="halo h\d"[^>]* rx="([^"]+)"/g)].map(m => Number(m[1]))
  expect(Math.max(...halos)).toBeLessThanOrEqual(18)
  expect(source).toContain('@keyframes pulse{50%{transform:scale(1.2);opacity:0.7}}')
  expect(source.match(/<rect class="shoot s\d"[^>]* opacity="0"/g)).toHaveLength(3)
  expect(source).toContain('@keyframes shoot')
  expect(source).toContain('.s0{animation-duration:17s;animation-delay:2s}')
  expect(source).toContain('.s1{animation-duration:29s;animation-delay:9s}')
  expect(source).toContain('.s2{animation-duration:43s;animation-delay:21s}')
  expect(source).toContain('@media (prefers-reduced-motion:reduce){*{animation:none!important}}')
  expect(source).not.toMatch(/drift|spin/)
  expect(source.match(/<ellipse class="halo h\d"/g)).toHaveLength(6)
  expect(source).toContain('@keyframes pulse')
  expect(source).toContain('<g class="neb">')
  const dust = source.match(/\dz/g)?.length ?? 0
  expect(dust).toBeGreaterThanOrEqual(13500)
  await ui.unmount()
})

/** Draws that belong to others pass to the engine. */
test('another backdrop and other surfaces go to the engine', async ($, on) => {
  /** Stands for the engine's `ui.render`. */
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>engine</Text>
  })
  const cases = [
    { ...BACKDROP, surface: 'desktop' as const, props: { ...BACKDROP.props, plugin: 'other' } },
    { ...BACKDROP, surface: 'desktop' as const, props: { ...BACKDROP.props, scene: 'other' } },
    { ...BACKDROP, surface: 'mobile' as const },
  ]
  for (const input of cases) {
    const ui = await $.ui.mount(input)
    expect((await ui.find({ type: 'Text' }))?.text).toBe('engine')
    await ui.unmount()
  }
})
