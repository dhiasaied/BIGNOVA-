import { lazy, Suspense } from 'react'
import { useDeviceTier } from './hooks/useDeviceTier'
import { useSmoothScroll } from './hooks/useSmoothScroll'
import { usePaletteVars } from './hooks/usePaletteVars'
import { useStoryScroll } from './hooks/useStoryScroll'
import Navbar from './components/Navbar'
import Overlay from './components/Overlay'

// three.js + R3F live in their own chunk so the HTML shell paints first
const Experience = lazy(() => import('./three/Experience'))

export default function App() {
  const { tier, isMobile } = useDeviceTier()

  useSmoothScroll()
  usePaletteVars()
  useStoryScroll(true)

  return (
    <>
      <Suspense fallback={null}>
        <Experience tier={tier} isMobile={isMobile} />
      </Suspense>
      <Navbar />
      <Overlay />
      {/* the scroll distance that scrubs the whole story */}
      <div className="scroll-track" id="top" aria-hidden="true" />
    </>
  )
}
