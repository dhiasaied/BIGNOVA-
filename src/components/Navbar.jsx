import { useEffect } from 'react'
import { useStore } from '../store/useStore'
import { scrollToTarget } from '../hooks/useSmoothScroll'
import ColorPicker from './ColorPicker'

const LINKS = ['Home', 'Menu', 'About']

/** Top bar as in the reference: wordmark left; Home · Menu · About · Log In · Sign Up · ☰ right. */
export default function Navbar() {
  const open = useStore((s) => s.menuOpen)
  const setOpen = useStore((s) => s.setMenuOpen)

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setOpen])

  const toTop = (e) => {
    e.preventDefault()
    setOpen(false)
    scrollToTarget(0)
  }

  return (
    <>
      <header className="nav">
        <a href="#top" className="nav__brand" onClick={toTop}>
          BIGNOVA
        </a>
        <nav className="nav__right" aria-label="Primary">
          {LINKS.map((l) => (
            <a key={l} href="#top" className="nav__link" onClick={toTop}>
              {l}
            </a>
          ))}
          <a href="#top" className="nav__link" onClick={(e) => e.preventDefault()}>
            Log In
          </a>
          <a href="#top" className="nav__signup" onClick={(e) => e.preventDefault()}>
            Sign Up
          </a>
          <button className={`nav__burger ${open ? 'is-open' : ''}`} aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(!open)}>
            <i />
            <i />
            <i />
          </button>
        </nav>
      </header>

      <aside className={`drawer ${open ? 'is-open' : ''}`} aria-hidden={!open}>
        <nav className="drawer__links">
          {[...LINKS, 'Log In', 'Sign Up'].map((l) => (
            <a key={l} href="#top" onClick={toTop}>
              {l}
            </a>
          ))}
        </nav>
        <ColorPicker />
      </aside>
      <div className={`drawer-scrim ${open ? 'is-open' : ''}`} onClick={() => setOpen(false)} />
    </>
  )
}
