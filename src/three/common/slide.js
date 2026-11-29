import { range, easeInOut } from '../../story/timeline'

export const SLIDE_DISTANCE = 7

/**
 * Scroll-style hand-off between scenes: a scene rises in from below during `enter`
 * and leaves through the top during `exit`. Returns { y, visible }.
 */
export function slideState(p, enter, exit, distance = SLIDE_DISTANCE) {
  const inT = enter ? easeInOut(range(p, enter[0], enter[1])) : 1
  const outT = exit ? easeInOut(range(p, exit[0], exit[1])) : 0
  return { y: (inT - 1) * distance + outT * distance, visible: inT > 0.001 && outT < 0.999 }
}
