/**
 * `<manicule-icon>` — a framework-free custom element.
 *
 *   import '@maniculeicons/icons/element'
 *
 *   <manicule-icon name="bell" variant="glass" size="32"></manicule-icon>
 *
 * Works in plain HTML, Vue, Svelte, Astro, Angular and server-rendered pages.
 * It renders into light DOM, so `color` / `currentColor` inherit as usual.
 * Note: this entry includes every icon; use the renderer directly if you
 * need a tree-shaken bundle.
 */
import { renderSvg } from './render'
import { getIcon } from './index'
import { STYLES, type IconStyle } from './types'

const ATTRS = ['name', 'variant', 'size', 'stroke-width', 'absolute-stroke-width', 'color', 'secondary-color', 'tint-opacity', 'duration', 'loop', 'label'] as const

let uid = 0
const num = (v: string | null) => (v == null || v === '' || Number.isNaN(Number(v)) ? undefined : Number(v))
const bool = (v: string | null) => v != null && v !== 'false'

function createClass(Base: typeof HTMLElement) {
  return class ManiculeIcon extends Base {
    static observedAttributes = [...ATTRS]
    #id = `mi${(uid++).toString(36)}`

    connectedCallback() {
      if (!this.style.display) this.style.display = 'inline-flex'
      if (!this.style.verticalAlign) this.style.verticalAlign = 'middle'
      this.render()
    }

    attributeChangedCallback() {
      if (this.isConnected) this.render()
    }

    render() {
      const icon = getIcon(this.getAttribute('name') ?? '')
      if (!icon) {
        this.innerHTML = ''
        return
      }
      const v = this.getAttribute('variant') as IconStyle | null
      const label = this.getAttribute('label')
      let svg = renderSvg(icon, {
        style: v && (STYLES as readonly string[]).includes(v) ? v : 'outline',
        size: num(this.getAttribute('size')) ?? this.getAttribute('size') ?? 24,
        strokeWidth: num(this.getAttribute('stroke-width')),
        absoluteStrokeWidth: bool(this.getAttribute('absolute-stroke-width')),
        color: this.getAttribute('color') ?? undefined,
        secondaryColor: this.getAttribute('secondary-color') ?? undefined,
        tintOpacity: num(this.getAttribute('tint-opacity')),
        duration: num(this.getAttribute('duration')),
        loop: bool(this.getAttribute('loop')),
        idPrefix: this.#id,
      })
      svg = label
        ? svg.replace('<svg', `<svg role="img" aria-label="${label.replace(/"/g, '&quot;')}"`)
        : svg.replace('<svg', '<svg aria-hidden="true"')
      this.innerHTML = svg
    }
  }
}

/** Registers the element. Safe to call more than once, and a no-op on the server. */
export function defineManiculeIcon(tag = 'manicule-icon') {
  if (typeof customElements === 'undefined' || typeof HTMLElement === 'undefined') return
  if (!customElements.get(tag)) customElements.define(tag, createClass(HTMLElement))
}

defineManiculeIcon()

declare global {
  interface HTMLElementTagNameMap {
    'manicule-icon': HTMLElement
  }
}
