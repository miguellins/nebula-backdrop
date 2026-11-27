import type { Register } from 'claude-code'

import { SCENE } from './scene'

/** This mod's name. */
const PLUGIN = 'nebula-backdrop'
/** The name of its scene. */
const NAME = 'nebula'

/** Sets the nebula theme and draws its backdrop on Desktop. */
export const register: Register = on => {
  /** A theme lasts one session, so each session start sets it. */
  on('session.start', async ($, e, next) => {
    try {
      await $.theme.set({
        backdrop: { scene: NAME, glass: { blur: 10, opacity: 0.45 } },
        overrideColorScheme: 'dark',
      })
    } catch (error) {
      $.ui.log(String(error))
    }

    return next(e)
  })

  /** Draws this mod's scene alone; another backdrop passes on. */
  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' || e.props.plugin !== PLUGIN || e.props.scene !== NAME) {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="A night sky with a faint nebula" isInteractive />
  })
}
