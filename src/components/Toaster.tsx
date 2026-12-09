import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { ToastDetail } from '../lib/events'
import { Glyph } from './ui'

/** Renders the latest `toast()` for a moment. One at a time; a new one replaces the old. */
export function Toaster() {
  const [t, setT] = useState<(ToastDetail & { id: number }) | null>(null)

  useEffect(() => {
    let n = 0
    const on = (e: Event) => setT({ ...(e as CustomEvent<ToastDetail>).detail, id: ++n })
    window.addEventListener('manicule:toast', on)
    return () => window.removeEventListener('manicule:toast', on)
  }, [])

  useEffect(() => {
    if (!t) return
    const id = setTimeout(() => setT(null), 1800)
    return () => clearTimeout(id)
  }, [t])

  return (
    <div className="toast-region" role="status" aria-live="polite">
      <AnimatePresence>
        {t && (
          <motion.div
            key={t.id}
            className="toast"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 520, damping: 36 }}
          >
            <Glyph name={t.glyph ?? 'check'} size={15} />
            {t.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
