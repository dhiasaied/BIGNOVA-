import { useEffect, useState } from 'react'

function detect() {
  if (typeof window === 'undefined') return { isMobile: false, isTablet: false, tier: 'high' }
  const w = window.innerWidth
  const coarse = window.matchMedia?.('(pointer: coarse)').matches
  const cores = navigator.hardwareConcurrency || 4
  const isMobile = w < 768
  const isTablet = !isMobile && w < 1100
  const forced = new URLSearchParams(window.location.search).get('quality') // ?quality=low|mid|high
  const auto = isMobile || (coarse && cores <= 4) ? 'low' : isTablet || cores <= 4 ? 'mid' : 'high'
  const tier = ['low', 'mid', 'high'].includes(forced) ? forced : auto
  return { isMobile, isTablet, tier }
}

export function useDeviceTier() {
  const [state, setState] = useState(detect)
  useEffect(() => {
    let raf
    const onResize = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => setState(detect()))
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return state
}
