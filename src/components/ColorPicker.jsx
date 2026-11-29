import { PALETTES, paletteFromAccent } from '../config/palettes'
import { useStore } from '../store/useStore'

const FIELDS = [
  ['accent2', 'Fire'],
  ['bg', 'Background'],
  ['text', 'Text'],
]

/** Palette customiser (lives in the hamburger drawer). Drives CSS vars + 3D lights live. */
export default function ColorPicker() {
  const palette = useStore((s) => s.palette)
  const setPalette = useStore((s) => s.setPalette)
  const update = (key) => (e) => setPalette({ ...palette, id: 'custom', name: 'Custom', [key]: e.target.value })

  return (
    <section className="picker" aria-label="Colour palette">
      <p className="picker__title">Colours</p>
      <div className="picker__swatches">
        {PALETTES.map((p) => (
          <button
            key={p.id}
            className={`swatch ${palette.id === p.id ? 'is-active' : ''}`}
            style={{ '--a': p.accent, '--b': p.accent2, '--sbg': p.bg }}
            onClick={() => setPalette(p)}
            aria-label={`${p.name} palette`}
            title={p.name}
          >
            <span />
            <small>{p.name}</small>
          </button>
        ))}
      </div>
      <div className="picker__custom">
        <label>
          <input type="color" value={palette.accent} onChange={(e) => setPalette(paletteFromAccent(e.target.value, palette))} />
          <span>Accent</span>
        </label>
        {FIELDS.map(([key, label]) => (
          <label key={key}>
            <input type="color" value={palette[key]} onChange={update(key)} />
            <span>{label}</span>
          </label>
        ))}
      </div>
      <button className="picker__reset" onClick={() => setPalette(PALETTES[0])}>
        Reset to original
      </button>
    </section>
  )
}
