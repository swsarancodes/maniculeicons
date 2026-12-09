import { useId, useMemo } from 'react'
import { nodeToString, type IconDef } from '@maniculeicons/icons'
import { composeNode, type Look } from '../lib/look'

/** An icon exactly as it will export, with layer tags so it can move. */
export function Render({ icon, look, size, className }: { icon: IconDef; look: Look; size: number; className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const html = useMemo(() => {
    const node = composeNode(icon, look, { idPrefix: `st${id}`, tag: true })
    node.attrs.width = node.attrs.height = size
    return nodeToString(node)
  }, [icon, look, size, id])
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />
}
