import { useState } from 'react'
import { Link } from 'react-router'
import { findProject, FRANCAS_VARIANTS, type Colour, type Shot } from '../data'

/** Tap a colour to dress the Francas logo in it. */
export function ColourSwap({ sizes }: { sizes: string }) {
  const [chosen, setChosen] = useState(0)
  const current = FRANCAS_VARIANTS[chosen]
  return (
    <div className="swap">
      <img className="swap__logo" {...current.image} sizes={sizes} alt={`Francas logo, ${current.name.toLowerCase()} version`} loading="lazy" />
      <div className="swap__colours" role="group" aria-label="Francas logo colour">
        {FRANCAS_VARIANTS.map((variant, index) => (
          <button
            key={variant.name}
            type="button"
            className="swap__colour"
            style={{ ['--swatch' as string]: variant.hex }}
            aria-pressed={index === chosen}
            aria-label={variant.name}
            onClick={() => setChosen(index)}
          />
        ))}
      </div>
    </div>
  )
}

export function Palette({ colours }: { colours: Colour[] }) {
  return (
    <ul className="palette" aria-label="Colour palette">
      {colours.map((colour) => (
        <li key={colour.hex}>
          <span style={{ background: colour.hex }} />
          {colour.name}
          <small>{colour.hex}</small>
        </li>
      ))}
    </ul>
  )
}

/** A piece on the rack: tapping it turns it to the other view, its name opens the project. */
export function Hung({ slug, detail, views }: { slug: string; detail: string; views: [Shot, Shot] }) {
  const [turned, setTurned] = useState(false)
  const project = findProject(slug)
  const showing = views[turned ? 1 : 0]
  const other = views[turned ? 0 : 1]
  return (
    <li className="hung">
      <svg className="hung__hook" viewBox="0 0 120 44" aria-hidden="true" focusable="false">
        <path d="M60 2c8 0 9 11 0 13v8L6 41h108L60 23" />
      </svg>
      <button type="button" className="hung__flip" data-turned={turned || undefined} onClick={() => setTurned((value) => !value)} aria-label={`${project.title}: ${showing.caption}. Show ${other.caption}`}>
        <span className="hung__faces">
          {views.map((view, index) => (
            <img
              key={view.image.src}
              {...view.image}
              sizes="(max-width: 899px) 70vw, 340px"
              alt={view.alt}
              aria-hidden={(index === 1) !== turned ? true : undefined}
              loading="lazy"
              draggable={false}
            />
          ))}
        </span>
      </button>
      <p className="hung__view" aria-live="polite">
        {showing.caption}
      </p>
      <Link to={`/work/${slug}`} className="card-link">
        <span className="tile__title">{project.title}</span>
        <span className="tile__area">{detail}</span>
      </Link>
    </li>
  )
}
