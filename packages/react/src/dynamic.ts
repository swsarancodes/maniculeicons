import { createElement, forwardRef } from 'react'
import { getIcon } from '@maniculeicons/icons'
import { Icon, type IconProps } from './Icon'

/**
 * Look an icon up by name at runtime: `<DynamicIcon name="heart" />`.
 * This pulls the whole set into your bundle — use named imports when you can.
 */
export const DynamicIcon = forwardRef<SVGSVGElement, IconProps & { name: string }>(function DynamicIcon({ name, ...rest }, ref) {
  const icon = getIcon(name)
  if (!icon) return null
  return createElement(Icon, { ...rest, icon, ref })
})
