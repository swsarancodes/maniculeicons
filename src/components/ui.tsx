import { useState, type ReactNode } from 'react'
import { getIcon, STYLE_META, type IconStyle } from '@maniculeicons/icons'
import { Icon, type IconProps } from '@maniculeicons/react'
import { copyText } from '../lib/exporters'

/** Site chrome icons — dogfooding the set. Renders nothing if a name is missing. */
export function Glyph({ name, ...rest }: IconProps & { name: string }) {
  const icon = getIcon(name)
  if (!icon) return null
  return <Icon icon={icon} size={18} {...rest} />
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
  render,
}: {
  value: T
  options: readonly T[]
  onChange: (v: T) => void
  label: string
  render?: (v: T) => ReactNode
}) {
  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o} type="button" role="radio" aria-checked={o === value} className={o === value ? 'on' : ''} onClick={() => onChange(o)}>
          {render ? render(o) : o}
        </button>
      ))}
    </div>
  )
}

export function StyleLabel({ style }: { style: IconStyle }) {
  return <>{STYLE_META[style].label}</>
}

export function CopyButton({
  text,
  label = 'Copy',
  className = 'btn ghost sm',
  onCopied,
}: {
  text: string | (() => string)
  label?: string
  className?: string
  onCopied?: () => void
}) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        if (await copyText(typeof text === 'function' ? text() : text)) {
          setDone(true)
          onCopied?.()
          setTimeout(() => setDone(false), 1400)
        }
      }}
    >
      <Glyph name={done ? 'check' : 'copy'} size={15} />
      <span>{done ? 'Copied' : label}</span>
    </button>
  )
}

/** Minimal JSX/TS highlighter — enough for docs snippets, no dependency. */
function highlight(code: string): ReactNode[] {
  const re =
    /(\/\/.*$|\/\*[\s\S]*?\*\/)|('[^']*'|"[^"]*"|`[^`]*`)|(\b(?:import|from|export|const|return|function|default|npm|bun|pnpm|yarn|install|add)\b)|(<\/?[A-Za-z][\w.]*|\/?>)|(\b\d+(?:\.\d+)?\b)/gm
  const out: ReactNode[] = []
  let last = 0
  let m: RegExpExecArray | null
  let k = 0
  while ((m = re.exec(code))) {
    if (m.index > last) out.push(code.slice(last, m.index))
    const cls = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'k' : m[4] ? 't' : 'n'
    out.push(
      <span key={k++} className={`tok-${cls}`}>
        {m[0]}
      </span>,
    )
    last = m.index + m[0].length
  }
  if (last < code.length) out.push(code.slice(last))
  return out
}

export function Code({ code, lang, copy = true, wrap = false, onCopy }: { code: string; lang?: string; copy?: boolean; wrap?: boolean; onCopy?: () => void }) {
  return (
    <div className={`code${wrap ? ' wrap' : ''}`}>
      {(lang || copy) && (
        <div className="code-bar">
          <span>{lang}</span>
          {copy && <CopyButton text={code} onCopied={onCopy} />}
        </div>
      )}
      <pre>
        <code>{highlight(code)}</code>
      </pre>
    </div>
  )
}

/** Registration marks — the signature detail of specimen frames. */
export function RegMarks() {
  return (
    <>
      {(['tl', 'tr', 'bl', 'br'] as const).map((c) => (
        <svg key={c} className={`reg reg-${c}`} viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="8" cy="8" r="3.5" />
          <line x1="8" y1="0" x2="8" y2="16" />
          <line x1="0" y1="8" x2="16" y2="8" />
        </svg>
      ))}
    </>
  )
}
