import { describe, expect, test } from 'bun:test'
import { getIcon, iconNames, iconToNode, icons, renderSvg, STYLES, type SvgNode } from '../packages/core/src'

const walk = (n: SvgNode, f: (n: SvgNode) => void) => {
  f(n)
  n.children?.forEach((c) => walk(c, f))
}

/** Crude well-formedness check: every opened tag is closed, in order. */
function balanced(svg: string) {
  const stack: string[] = []
  for (const m of svg.matchAll(/<(\/?)([a-zA-Z]+)[^>]*?(\/?)>/g)) {
    const [, close, tag, self] = m
    if (self) continue
    if (close) {
      if (stack.pop() !== tag) return false
    } else stack.push(tag)
  }
  return stack.length === 0
}

describe('icon set', () => {
  test('names are unique kebab-case', () => {
    expect(new Set(iconNames).size).toBe(iconNames.length)
    for (const n of iconNames) expect(n).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })

  test('getIcon finds every icon and nothing else', () => {
    for (const i of icons) expect(getIcon(i.name)).toBe(i)
    expect(getIcon('definitely-not-an-icon')).toBeUndefined()
  })
})

describe('renderer', () => {
  for (const style of STYLES) {
    test(`every icon renders well-formed in ${style}`, () => {
      for (const icon of icons) {
        const svg = renderSvg(icon, { style, idPrefix: 't' })
        expect(svg.startsWith('<svg')).toBe(true)
        expect(svg).toContain('viewBox="0 0 24 24"')
        expect(svg).not.toContain('NaN')
        expect(svg).not.toContain('undefined')
        expect(balanced(svg)).toBe(true)
      }
    })
  }

  test('ids are namespaced by idPrefix so icons can share a page', () => {
    const icon = getIcon('camera')!
    for (const style of ['solid', 'gradient', 'glass'] as const) {
      const a = renderSvg(icon, { style, idPrefix: 'a' })
      const b = renderSvg(icon, { style, idPrefix: 'b' })
      const ids = (s: string) => [...s.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])
      const shared = ids(a).filter((id) => ids(b).includes(id))
      expect(shared).toEqual([])
    }
  })

  test('size, color and stroke width are applied', () => {
    const svg = renderSvg(getIcon('bell')!, { size: 40, color: '#123456', strokeWidth: 1.5 })
    expect(svg).toContain('width="40"')
    expect(svg).toContain('#123456')
    expect(svg).toContain('stroke-width="1.5"')
  })

  test('absoluteStrokeWidth keeps the stroke in px at any size', () => {
    const svg = renderSvg(getIcon('bell')!, { size: 48, strokeWidth: 2, absoluteStrokeWidth: true })
    expect(svg).toContain('stroke-width="1"')
  })

  test('animated style draws with SMIL and loops on request', () => {
    const once = renderSvg(getIcon('bell')!, { style: 'animated' })
    const loop = renderSvg(getIcon('bell')!, { style: 'animated', loop: true })
    expect(once).toContain('<animate')
    expect(loop).toContain('indefinite')
    expect(once).not.toContain('indefinite')
  })

  test('tagLayers marks every layer for motion, including mask copies', () => {
    const icon = getIcon('camera')!
    const node = iconToNode(icon, { style: 'solid', tagLayers: true })
    const tagged = new Set<string>()
    walk(node, (n) => n.attrs['data-l'] !== undefined && tagged.add(String(n.attrs['data-l'])))
    expect(tagged.size).toBe(icon.layers.length)
  })
})
