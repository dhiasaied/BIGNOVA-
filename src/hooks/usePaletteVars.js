import { useEffect } from 'react'
import { useStore } from '../store/useStore'

const toRgb = (hex) => {
  const n = parseInt(hex.replace('#', ''), 16)
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`
}

/** Mirrors the active palette into CSS custom properties on :root. */
export function usePaletteVars() {
  const palette = useStore((s) => s.palette)
  useEffect(() => {
    const root = document.documentElement.style
    root.setProperty('--accent', palette.accent)
    root.setProperty('--accent-rgb', toRgb(palette.accent))
    root.setProperty('--accent2', palette.accent2)
    root.setProperty('--accent2-rgb', toRgb(palette.accent2))
    root.setProperty('--bg', palette.bg)
    root.setProperty('--bg-rgb', toRgb(palette.bg))
    root.setProperty('--text', palette.text)
    root.setProperty('--text-rgb', toRgb(palette.text))
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', palette.bg)
  }, [palette])
}
