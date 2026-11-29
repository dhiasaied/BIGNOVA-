import { useStore } from '../store/useStore'

const line = (text) => (
  <span className="mask">
    <span data-intro>{text}</span>
  </span>
)

/** The three copy blocks + CTA, pager and chat bubble pinned over the WebGL stage. */
export default function Overlay() {
  const chatOpen = useStore((s) => s.chatOpen)
  const setChatOpen = useStore((s) => s.setChatOpen)

  return (
    <div className="overlay">
      {/* Scene 1 */}
      <section className="copy copy--s1">
        <div className="side-rail" aria-hidden="true">
          <i />
          <span>BIGNOVA GRILL</span>
        </div>
        <p className="kicker">{line('Section 1')}</p>
        <h1 className="headline">
          {line('Things are about')}
          {line('to get')}
          {line('juicy.')}
        </h1>
        <p className="blurb">{line('Shaved fresh off the vertical grill, stacked high on warm bread and finished with our house sauces.')}</p>
        <span className="mask">
          <a href="#top" className="pill-outline" data-intro onClick={(e) => e.preventDefault()}>
            Read more
          </a>
        </span>
      </section>

      {/* Scene 2 */}
      <section className="copy copy--s2">
        <p className="kicker">The assembly</p>
        <h2 className="headline">
          No shortcuts.
          <br />
          Just flavour.
        </h2>
        <a href="#top" className="pill-outline" onClick={(e) => e.preventDefault()}>
          Read more
        </a>
      </section>

      {/* Scene 3 */}
      <section className="copy copy--s3">
        <p className="kicker">3. The crunch</p>
        <h2 className="headline">
          Take a
          <br />
          bigger bite.
        </h2>
      </section>
      <a href="#top" className="cta" onClick={(e) => e.preventDefault()}>
        Enter BIGNOVA
      </a>

      <div className="pager" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>

      <button className="chat" aria-label="Chat with us" aria-expanded={chatOpen} onClick={() => setChatOpen(!chatOpen)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.6c-.5.4-1.3.1-1.3-.6V16A2.5 2.5 0 0 1 4 13.5z" fill="currentColor" />
        </svg>
      </button>
      <div className={`chat-card ${chatOpen ? 'is-open' : ''}`} role="dialog" aria-label="Chat">
        <strong>Hungry?</strong>
        <p>We&apos;re grilling right now. Ask us anything about the menu.</p>
      </div>
    </div>
  )
}
