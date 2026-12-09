import { getIcon } from '@maniculeicons/icons'
import { Icon } from '@maniculeicons/react'
import { href } from '../lib/router'
import { openPalette } from '../lib/events'
import { Glyph, RegMarks } from './ui'

export function NotFound() {
  const mark = getIcon('manicule')!
  return (
    <section className="notfound">
      <div className="notfound-frame">
        <RegMarks />
        <Icon icon={mark} variant="duotone" size={72} />
        <h1>Off the grid</h1>
        <p>This page isn’t part of the set. The icon you’re after might be, though.</p>
        <div className="notfound-actions">
          <button type="button" className="btn primary" onClick={() => openPalette()}>
            <Glyph name="search" size={16} />
            Search icons
          </button>
          <a className="btn ghost" href={href('home')}>
            Go home
          </a>
        </div>
      </div>
    </section>
  )
}
