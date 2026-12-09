/** Site-wide UI events: open the palette or the shortcut sheet, or show a toast, from anywhere. */

/** Open the ⌘K palette, optionally with a query. */
export const openPalette = (query = '') => window.dispatchEvent(new CustomEvent('manicule:palette', { detail: query }))

/** Open the keyboard-shortcut sheet. */
export const openShortcuts = () => window.dispatchEvent(new CustomEvent('manicule:shortcuts'))

export interface ToastDetail {
  message: string
  glyph?: string
}

/** A short confirmation at the bottom of the screen: `toast('Copied camera.svg')`. */
export const toast = (message: string, glyph = 'check') =>
  window.dispatchEvent(new CustomEvent<ToastDetail>('manicule:toast', { detail: { message, glyph } }))

/** True when a key event comes from a field that wants the keys itself. */
export const isTyping = (e: Event) => Boolean((e.target as HTMLElement | null)?.closest?.('input, textarea, select, [contenteditable="true"]'))
