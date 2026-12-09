import { createContext, createElement, forwardRef, useContext, useId, type ForwardRefExoticComponent, type ReactNode, type RefAttributes, type SVGProps } from 'react'
import { iconToNode, type IconDef, type IconStyle, type RenderOptions, type SvgNode } from '@maniculeicons/icons'

export interface ManiculeOptions {
  /** One of outline | solid | duotone | bulk | gradient | glass | animated. Default outline. */
  variant?: IconStyle
  size?: number | string
  strokeWidth?: number
  absoluteStrokeWidth?: boolean
  color?: string
  secondaryColor?: string
  tintOpacity?: number
  duration?: number
  loop?: boolean
}

export type IconProps = ManiculeOptions &
  Omit<SVGProps<SVGSVGElement>, keyof ManiculeOptions | 'ref'> & {
    /** Accessible name. Without it (or aria-label) the icon is hidden from assistive tech. */
    title?: string
  }

const Ctx = createContext<ManiculeOptions>({})

/** Set defaults for every icon below it: `<ManiculeProvider variant="duotone" size={20}>` */
export function ManiculeProvider({ children, ...value }: ManiculeOptions & { children: ReactNode }) {
  const parent = useContext(Ctx)
  return createElement(Ctx.Provider, { value: { ...parent, ...value } }, children)
}

const camel = (k: string) =>
  k.includes('-') && !k.startsWith('data-') && !k.startsWith('aria-') ? k.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase()) : k

function toReact(node: SvgNode, key?: number): ReactNode {
  const props: Record<string, unknown> = { key }
  for (const [k, v] of Object.entries(node.attrs)) props[camel(k)] = v
  return createElement(node.tag, props, ...(node.children ?? []).map((c, i) => toReact(c, i)))
}

/** Render any icon definition. Prefer the named exports (`HeartIcon`) for tree-shaking. */
export const Icon = forwardRef<SVGSVGElement, IconProps & { icon: IconDef }>(function Icon(
  { icon, variant, size, strokeWidth, absoluteStrokeWidth, color, secondaryColor, tintOpacity, duration, loop, title, children, ...rest },
  ref,
) {
  const d = useContext(Ctx)
  const uid = useId().replace(/[^a-zA-Z0-9-_]/g, '')
  const opts: RenderOptions = {
    style: variant ?? d.variant,
    size: size ?? d.size,
    strokeWidth: strokeWidth ?? d.strokeWidth,
    absoluteStrokeWidth: absoluteStrokeWidth ?? d.absoluteStrokeWidth,
    color: color ?? d.color,
    secondaryColor: secondaryColor ?? d.secondaryColor,
    tintOpacity: tintOpacity ?? d.tintOpacity,
    duration: duration ?? d.duration,
    loop: loop ?? d.loop,
    idPrefix: `mi${uid}`,
    tagLayers: true,
  }
  const root = iconToNode(icon, opts)
  const labelled = Boolean(title || rest['aria-label'] || rest['aria-labelledby'])
  const props: Record<string, unknown> = { ...rest }
  for (const [k, v] of Object.entries(root.attrs)) props[camel(k)] = v
  if (!labelled) props['aria-hidden'] = true
  else props.role = 'img'
  props.className = ['manicule', `manicule-${icon.name}`, rest.className].filter(Boolean).join(' ')

  return createElement(
    'svg',
    // forwarding the ref to the <svg>, not reading it during render
    // oxlint-disable-next-line react/refs
    { ...props, ref },
    title ? createElement('title', { key: 't' }, title) : null,
    ...(root.children ?? []).map((c, i) => toReact(c, i)),
    children,
  )
})

export type ManiculeIcon = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>> & {
  iconName: string
  def: IconDef
}

/** Build a named component from a definition. Used by the generated exports. */
export function createIcon(icon: IconDef): ManiculeIcon {
  const C = forwardRef<SVGSVGElement, IconProps>((props, ref) => createElement(Icon, { ...props, icon, ref }))
  C.displayName = icon.name.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase()) + 'Icon'
  return Object.assign(C, { iconName: icon.name, def: icon })
}
