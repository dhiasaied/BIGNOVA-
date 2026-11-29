import { create } from 'zustand'
import { DEFAULT_PALETTE, PALETTES } from '../config/palettes'

const STORAGE_KEY = 'bignova:palette:v2'

function loadPalette() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (saved?.accent) return saved
  } catch {
    /* storage unavailable */
  }
  return DEFAULT_PALETTE
}

export const useStore = create((set) => ({
  palette: loadPalette(),
  menuOpen: false,
  chatOpen: false,

  setPalette: (palette) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(palette))
    } catch {
      /* storage unavailable */
    }
    set({ palette })
  },
  resetPalette: () => useStore.getState().setPalette(PALETTES[0]),
  setMenuOpen: (menuOpen) => set({ menuOpen }),
  setChatOpen: (chatOpen) => set({ chatOpen }),
}))

if (import.meta.env.DEV) window.__bignova = { useStore }
