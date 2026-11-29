// Each palette drives the CSS custom properties and the 3D scene's accent lights.
// "Original" matches the reference: near-black, cream type, signal red, fire orange.
export const PALETTES = [
  { id: 'original', name: 'Original', accent: '#e3262b', accent2: '#ff7a1a', bg: '#080605', text: '#f3e4c8' },
  { id: 'saffron', name: 'Saffron', accent: '#ff8a00', accent2: '#ffc23d', bg: '#0a0704', text: '#fbefd9' },
  { id: 'lime', name: 'Lime', accent: '#9be22d', accent2: '#ffb12e', bg: '#060805', text: '#eef5e4' },
  { id: 'gold', name: 'Gold', accent: '#e9b632', accent2: '#ff6a2a', bg: '#0a0806', text: '#f7eedb' },
  { id: 'electric', name: 'Electric', accent: '#3d7bff', accent2: '#ff7a1a', bg: '#05060b', text: '#e8eefb' },
  { id: 'magenta', name: 'Magenta', accent: '#ff2e7e', accent2: '#ff8a3d', bg: '#0a0508', text: '#fbe9f1' },
]

export const DEFAULT_PALETTE = PALETTES[0]

export function paletteFromAccent(hex, base = DEFAULT_PALETTE) {
  return { ...base, id: 'custom', name: 'Custom', accent: hex }
}
