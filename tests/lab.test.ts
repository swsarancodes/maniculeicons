import { describe, expect, test } from 'bun:test'
import { getIcon, icons, lintIcon, renderSvg } from '../packages/core/src'
import { decodeDraft, encodeDraft, fromIcon, iconSource, parseGeom, withRole, type Draft } from '../src/lib/lab'
import { flattenPath, layerBounds, layerPolylines, movePathNode, pathNodes, toAbsolute, tokenize, transformPath, translateLayer } from '../src/lib/pathdata'
import { rankBySketch } from '../src/lib/sketch'
import { importText } from '../src/lib/svgImport'

describe('path data', () => {
  test('tokenizes compact arc flags and implicit commands', () => {
    expect(tokenize('M3 9a2 2 0 011 1l2 2 3 3z').map((t) => t.cmd)).toEqual(['M', 'a', 'l', 'l', 'z'])
    expect(tokenize('M0 0L1,1-2-2')).toHaveLength(3)
    expect(() => tokenize('3 4')).toThrow()
    expect(() => tokenize('M0 0 X')).toThrow()
  })

  test('relative and shorthand commands resolve to absolute', () => {
    const abs = toAbsolute('M2 2h4v4H2zm10 0s2 2 4 0t2 2')
    expect(abs[1]).toEqual({ c: 'L', p: [6, 2] })
    expect(abs[2]).toEqual({ c: 'L', p: [6, 6] })
    expect(abs[5]).toEqual({ c: 'M', p: [12, 2] })
    expect(abs[6].c).toBe('C')
    expect(abs[7].c).toBe('Q')
  })

  test('transform scales and moves, arcs included', () => {
    expect(transformPath('M0 0h16v16a2 2 0 0 1-2 2Z', 1.5, 0, 0)).toBe('M0 0L24 0L24 24A3 3 0 0 1 21 27Z')
    expect(transformPath('M1 1L2 2', 1, 3, 4)).toBe('M4 5L5 6')
  })

  test('every icon in the set flattens inside the grid', () => {
    for (const icon of icons) {
      for (const l of icon.layers) {
        const b = layerBounds(l)
        expect(b).not.toBeNull()
        const [x0, y0, x1, y1] = b!
        expect(x0).toBeGreaterThan(-0.5)
        expect(y0).toBeGreaterThan(-0.5)
        expect(x1).toBeLessThan(24.5)
        expect(y1).toBeLessThan(24.5)
      }
    }
  })

  test('a quarter arc lands on its endpoint through the right side', () => {
    const [line] = flattenPath('M12 2A10 10 0 0 1 22 12')
    expect(line[line.length - 1]).toEqual([22, 12])
    const mid = line[Math.floor(line.length / 2)]
    expect(Math.hypot(mid[0] - 12, mid[1] - 12)).toBeCloseTo(10, 1)
    expect(mid[0]).toBeGreaterThan(12)
  })

  test('moving a node moves the curve handles that belong to it', () => {
    const d = 'M2 12C2 6 8 2 12 2C16 2 22 6 22 12'
    const nodes = pathNodes(d)
    expect(nodes.filter((n) => n.key === 'p')).toHaveLength(3)
    const moved = toAbsolute(movePathNode(d, 1, 'p', [12, 4]))
    expect(moved[1]).toMatchObject({ c: 'C', p2: [8, 4], p: [12, 4] })
    expect(moved[2]).toMatchObject({ c: 'C', p1: [16, 4] })
  })

  test('translating a layer keeps its shape', () => {
    expect(translateLayer({ circle: [12, 12, 4] }, 1, -1)).toEqual({ circle: [13, 11, 4] })
    expect(translateLayer({ poly: '1 2 3 4' }, 1, 1)).toEqual({ poly: '2 3 4 5' })
    expect(translateLayer({ rect: [2, 2, 4, 4, 1], role: 'accent' }, 0.5, 0)).toEqual({ rect: [2.5, 2, 4, 4, 1], role: 'accent' })
  })
})

describe('import', () => {
  test('a 16px SVG is rescaled onto the 24 grid with guessed roles', () => {
    const r = importText(
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor"><path d="M2 2h12v12H2Z"/><polyline points="5 7 8 10 11 7"/><circle cx="8" cy="4" r="1"/><line x1="0" y1="0" x2="16" y2="16"/></svg>',
    )
    expect(r.layers).toEqual([
      { path: 'M3 3L21 3L21 21L3 21Z' },
      { poly: '7.5 10.5 12 15 16.5 10.5' },
      { circle: [12, 6, 1.5] },
      { line: [0, 0, 24, 24] },
    ])
    expect(r.notes.join(' ')).toContain('Rescaled')
  })

  test('open paths become lines, white fills become cuts, polygons close', () => {
    const r = importText('<svg viewBox="0 0 24 24"><path d="M4 4L20 20"/><path fill="#fff" d="M8 8h8v8H8z"/><polygon points="1 1 5 1 5 5"/></svg>')
    expect(r.layers[0]).toEqual({ path: 'M4 4L20 20', role: 'line' })
    expect(r.layers[1]).toMatchObject({ role: 'cut' })
    expect(r.layers[2]).toEqual({ path: 'M1 1L5 1L5 5Z' })
  })

  test('defs, masks and comments are ignored; non-square boxes are centered', () => {
    const r = importText('<svg viewBox="0 0 24 12"><!-- <circle cx="1" cy="1" r="1"/> --><defs><path d="M0 0h1"/></defs><rect x="0" y="0" width="24" height="12"/></svg>')
    expect(r.layers).toEqual([{ rect: [0, 6, 24, 12] }])
  })

  test('bare path data and icon definitions round-trip through the Lab source', () => {
    expect(importText('M3 12h18').layers).toEqual([{ path: 'M3 12h18', role: 'line' }])
    for (const name of ['camera', 'bell', 'heart', 'settings', 'trash']) {
      const icon = getIcon(name)!
      const back = importText(iconSource(fromIcon(icon)))
      expect(back.name).toBe(name)
      expect(back.category).toBe(icon.category)
      expect(back.layers).toEqual(icon.layers)
      expect(renderSvg({ ...icon, layers: back.layers }, { style: 'glass' })).toBe(renderSvg(icon, { style: 'glass' }))
    }
  })

  test('nonsense is refused politely', () => {
    expect(importText('hello').layers).toHaveLength(0)
    expect(importText('<svg></svg>').notes.join(' ')).toContain('No drawable')
  })
})

describe('lab model', () => {
  test('geometry text parses per kind', () => {
    expect(parseGeom('circle', '12 12 4').layer).toEqual({ circle: [12, 12, 4] })
    expect(parseGeom('rect', '1 2 3 4 1', 'accent').layer).toEqual({ rect: [1, 2, 3, 4, 1], role: 'accent' })
    expect(parseGeom('circle', '12 12').error).toBeTruthy()
    expect(parseGeom('poly', '1 2 3').error).toBeTruthy()
    expect(parseGeom('path', 'M0 0 Q').layer).toBeNull()
  })

  test('default roles stay implicit', () => {
    expect(withRole({ circle: [1, 1, 1], role: 'accent' }, 'base')).toEqual({ circle: [1, 1, 1] })
    expect(withRole({ line: [0, 0, 1, 1] }, 'cut')).toEqual({ line: [0, 0, 1, 1], role: 'cut' })
  })

  test('share links round-trip', () => {
    const d = fromIcon(getIcon('camera')!)
    expect(decodeDraft(encodeDraft(d))).toEqual(d)
    expect(decodeDraft('not-base64!')).toBeNull()
  })
})

describe('lint', () => {
  test('the shipped set has no errors', () => {
    for (const icon of icons) expect(lintIcon(icon).filter((i) => i.level === 'error')).toEqual([])
  })

  test('catches what check rejects', () => {
    const bad = lintIcon({ name: 'Bad Name', category: 'nope' as never, layers: [{ path: 'M2 2h4v4', role: 'accent' }, { line: [0, 0, 1, 1], role: 'base' }] })
    const msgs = bad.map((i) => i.message).join('\n')
    expect(msgs).toContain('kebab-case')
    expect(msgs).toContain('Unknown category')
    expect(msgs).toContain('closed (end with Z)')
    expect(msgs).toContain('closed shape, not a line')
  })
})

describe('draw to search', () => {
  const sketchOf = (name: string, scale = 12) =>
    getIcon(name)!
      .layers.flatMap(layerPolylines)
      .map((l) => l.map(([x, y], i) => [x * scale + 40 + ((i * 7) % 5), y * scale + 30 + ((i * 3) % 4)] as [number, number]))

  test('a redrawn icon finds itself first', () => {
    for (const name of ['heart', 'star', 'bell', 'cloud', 'lock', 'search', 'home', 'camera']) {
      expect(rankBySketch(icons, sketchOf(name), 5)[0].name).toBe(name)
    }
  })

  test('position and size of the sketch do not matter', () => {
    expect(rankBySketch(icons, sketchOf('heart', 4), 3)[0].name).toBe('heart')
    expect(rankBySketch(icons, sketchOf('heart', 30), 3)[0].name).toBe('heart')
  })

  test('an empty sketch ranks nothing', () => {
    expect(rankBySketch(icons, [], 5)).toEqual([])
  })
})

describe('regressions from review', () => {
  test('fills inherited from <g> make knock-outs cuts', () => {
    const r = importText('<svg viewBox="0 0 24 24"><path d="M2 2h20v20H2Z"/><g fill="#fff"><path d="M8 8h8v8H8z"/></g><path d="M1 1h2v2H1Z"/></svg>')
    expect(r.layers.map((l) => (l as { role?: string }).role)).toEqual([undefined, 'cut', undefined])
  })

  test('generated source never breaks a string across lines', () => {
    const geo = parseGeom('path', 'M1 1\nL5 5Z').layer!
    const src = iconSource({ name: 'x', category: 'objects', tags: ["it's"], layers: [geo] })
    expect(src).toContain("{ path: 'M1 1 L5 5Z' }")
    expect(src).toContain("'it\\'s'")
    expect(importText(src).layers).toEqual([geo])
  })

  test('large drafts survive a share link', () => {
    const big: Draft = { name: 'big', category: 'objects', tags: [], layers: Array.from({ length: 6000 }, (_, i) => ({ circle: [i % 24, 12, 1] as [number, number, number] })) }
    expect(encodeDraft(big).length).toBeGreaterThan(130_000)
    expect(decodeDraft(encodeDraft(big))?.layers).toHaveLength(6000)
  })

  test('moving the start of a closed path keeps it closed', () => {
    const d = 'M12 2A10 10 0 0 1 12 22A10 10 0 0 1 12 2Z'
    const moved = toAbsolute(movePathNode(d, 0, 'p', [12, 3]))
    expect(moved[0].p).toEqual([12, 3])
    expect(moved[2].p).toEqual([12, 3])
  })
})
