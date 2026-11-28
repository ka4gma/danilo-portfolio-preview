import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Torn } from '../components/pieces'
import { AREAS, cover, PROJECTS } from '../data'
import { useIsMobile, useTitle, writeSession } from '../hooks'

export const LAST_FILTER = 'df-work-filter'

/** [project, format, left %, width %, top offset as % of the row width] on the 1344 px grid. */
type Cell = [number, 'w' | 'p', number, number, number]
const g = (px: number) => (px / 1344) * 100
const cell = (id: number, format: 'w' | 'p', x: number, w: number, offset: number): Cell => [id, format, g(x), g(w), g(offset)]

const LAYOUTS: Record<string, Cell[][]> = {
  all: [
    [cell(1, 'w', 0, 864, 0), cell(2, 'p', 912, 432, 120)],
    [cell(3, 'p', 0, 552, 0), cell(4, 'w', 648, 696, 200)],
    [cell(5, 'w', 0, 1344, 0)],
    [cell(6, 'p', 96, 480, 120), cell(7, 'w', 648, 696, 0)],
    [cell(8, 'w', 240, 864, 0)],
  ],
  music: [[cell(1, 'w', 0, 864, 0), cell(5, 'p', 912, 432, 160)]],
  publishing: [[cell(2, 'p', 0, 552, 0), cell(6, 'w', 648, 696, 180)]],
  'independent-business': [[cell(3, 'w', 0, 864, 0), cell(7, 'p', 912, 432, 160)]],
  'visual-communication': [[cell(4, 'p', 96, 480, 0), cell(8, 'w', 648, 696, 180)]],
}

function Tile({ id, format, style }: { id: number; format: 'w' | 'p'; style?: React.CSSProperties }) {
  const project = PROJECTS[id - 1]
  const image = cover(project, format)
  return (
    <li className="tile" style={style}>
      <Link to={`/work/${id}`}>
        <img {...image} alt="" loading="lazy" />
        <span className="tile__title">{project.title}</span>
        <span className="tile__area">{project.areaLabel} · conceptual demo</span>
      </Link>
    </li>
  )
}

export function Work() {
  useTitle('Work')
  const mobile = useIsMobile()
  const [params] = useSearchParams()
  const requested = params.get('area') ?? 'all'
  const filter = requested in LAYOUTS ? requested : 'all'
  const shown = PROJECTS.filter((project) => filter === 'all' || project.area === filter)

  useEffect(() => writeSession(LAST_FILTER, filter), [filter])

  const chips = [{ slug: 'all', label: 'All' }, ...AREAS]

  return (
    <div className="work">
      <div className="paper page-head">
        <div className="wrap page-head__grid">
          <h1>Work</h1>
          <p>Music, publishing, independent businesses and visual communication. Projects below are conceptual demonstrations until the real work arrives.</p>
        </div>
        <Torn side="bottom" seed={19} />
      </div>

      <nav className="filters wrap" aria-label="Filter projects by area">
        {chips.map((chip) => {
          const count = chip.slug === 'all' ? PROJECTS.length : PROJECTS.filter((p) => p.area === chip.slug).length
          return (
            <Link
              key={chip.slug}
              to={chip.slug === 'all' ? '/work' : `/work?area=${chip.slug}`}
              replace
              preventScrollReset
              className="chip"
              aria-current={filter === chip.slug ? 'true' : undefined}
            >
              {chip.label} <span>{String(count).padStart(2, '0')}</span>
            </Link>
          )
        })}
      </nav>

      <div className="gallery wrap" key={filter}>
        {mobile ? (
          <ul className="gallery__stack">
            {shown.map((project, index) => (
              <Tile key={project.id} id={project.id} format={index % 2 ? 'p' : 'w'} />
            ))}
          </ul>
        ) : (
          LAYOUTS[filter].map((row, rowIndex) => (
            <ul className="gallery__row" key={rowIndex}>
              {row.map(([id, format, left, width, offset], cellIndex) => {
                const previous = row[cellIndex - 1]
                const gap = previous ? left - previous[2] - previous[3] : left
                return <Tile key={id} id={id} format={format} style={{ marginLeft: `${gap}%`, width: `${width}%`, marginTop: `${offset}%` }} />
              })}
            </ul>
          ))
        )}
      </div>
    </div>
  )
}
