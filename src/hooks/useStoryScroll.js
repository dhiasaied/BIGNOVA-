import { useLayoutEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { RANGES, story } from '../story/timeline'

gsap.registerPlugin(ScrollTrigger)

/**
 * One master timeline (duration 1 = whole story) scrubbed by the scroll track.
 * It writes `story.p` for the WebGL scenes and animates the HTML copy at the same
 * positions, so text and 3D can never drift apart.
 */
export function useStoryScroll(ready) {
  useLayoutEffect(() => {
    if (!ready) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: '.scroll-track', start: 'top top', end: 'bottom bottom', scrub: 0.8 },
      })
      tl.to(story, { p: 1, duration: 1 }, 0)

      const at = (x) => x
      // scene 1 copy leaves upward with the scene
      tl.to('.copy--s1', { yPercent: -60, autoAlpha: 0, duration: RANGES.t1[1] - RANGES.t1[0] - 0.03, ease: 'power1.in' }, at(RANGES.t1[0]))
      // scene 2 copy
      tl.fromTo('.copy--s2', { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.05, ease: 'power2.out' }, at(RANGES.t1[1] - 0.03))
      tl.to('.copy--s2', { yPercent: -60, autoAlpha: 0, duration: 0.05, ease: 'power1.in' }, at(RANGES.t2[0]))
      // scene 3 copy + CTA
      tl.fromTo('.copy--s3', { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.05, ease: 'power2.out' }, at(RANGES.t2[1] - 0.03))
      tl.fromTo('.cta', { autoAlpha: 0, y: 30, scale: 0.92 }, { autoAlpha: 1, y: 0, scale: 1, duration: RANGES.cta[1] - RANGES.cta[0], ease: 'back.out(2)' }, at(RANGES.cta[0]))

      // pager dots follow the current scene
      const dots = gsap.utils.toArray('.pager i')
      let current = -1
      tl.eventCallback('onUpdate', () => {
        const i = story.p < (RANGES.t1[0] + RANGES.t1[1]) / 2 ? 0 : story.p < (RANGES.t2[0] + RANGES.t2[1]) / 2 ? 1 : 2
        if (i === current) return
        current = i
        dots.forEach((d, j) => d.classList.toggle('is-active', j === i))
      })
      dots.forEach((d, j) => d.classList.toggle('is-active', j === 0))

      // intro for the first headline
      gsap.from('.copy--s1 [data-intro]', { yPercent: 110, opacity: 0, duration: 1.1, ease: 'power4.out', stagger: 0.08, delay: 0.1 })
    })
    ScrollTrigger.refresh()
    return () => ctx.revert()
  }, [ready])
}
