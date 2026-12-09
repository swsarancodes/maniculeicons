export * from './types'
export { iconToNode, nodeToString, renderSvg, DEFAULT_SECONDARY } from './render'
export { icons } from './icons'
export { lintIcon, layerRole, type LintIssue } from './lint'

import { icons } from './icons'
import type { IconDef } from './types'

const byName = new Map(icons.map((i) => [i.name, i]))
export const getIcon = (name: string): IconDef | undefined => byName.get(name)
export const iconNames = icons.map((i) => i.name)
