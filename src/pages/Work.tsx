import { useEffect, type CSSProperties } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Torn } from '../components/pieces'
import { AREAS, COVERS, MERCH, POSTER, PROJECTS, type Picture } from '../data'
import { useIsMobile, useTitle, writeSession } from '../hooks'

export const LAST_FILTER = 'df-work-filter'

interface Item {
  key: string
  area: (typeof AREAS)[number]['slug']
  to: string
  title: string
  release?: string
  detail: string
  image: Picture
}

const POSTER_ITEM: Item = {
  key: 'metal-punk-madness-4',
  area: 'event-posters',
  to: '/work/metal-punk-madness-4',
  title: PROJECTS[1].title,
  detail: 'Event poster',
  image: POSTER.image,
}

const ITEMS: Item[] = [
  POSTER_ITEM,
  ...MERCH.map((item): Item => ({
    key: item.slug,
    area: 'merch',
    to: `/work/${item.slug}`,
    title: item.title,
    detail: item.piece,
    image: item.shots[0].image,
  })),
  ...COVERS.map((cover): Item => ({
    key: cover.slug,
    area: 'album-covers',
    to: `/work/album-covers?piece=${cover.slug}`,
    title: cover.band,
    release: cover.title,
    detail: cover.genre,
    image: cover.image,
  })),
]

/** Rows of [left, width, top offset] on the 1344 px grid, repeated down the gallery. */
const PATTERN: [number, number, number][][] = [
  [[0, 624, 0], [792, 456, 168]],
  [[0, 360, 64], [456, 432, 0], [984, 360, 152]],
  [[96, 432, 0], [672, 672, 104]],
  [[0, 400, 0], [472, 400, 112], [944, 400, 40]],
]
/** A lone piece sits just left of centre. */
const SINGLE: [number, number, number][] = [[288, 672, 0]]

function rows(items: Item[]) {
  const result: { item: Item; cell: [number, number, number] }[][] = []
  for (let start = 0, row = 0; start < items.length; row++) {
    const cells = items.length === 1 ? SINGLE : PATTERN[row % PATTERN.length]
    result.push(items.slice(start, start + cells.length).map((item, index) => ({ item, cell: cells[index] })))
    start += cells.length
  }
  return result
}

const percent = (px: number) => `${(px / 1344) * 100}%`

function Tile({ item, sizes, eager, first, style, className = '' }: { item: Item; sizes: string; eager: boolean; first: boolean; style?: CSSProperties; className?: string }) {
  return (
    <li className={`tile ${className}`} style={style}>
      <Link to={item.to}>
        {/* decorative here: the title and detail already name the link */}
        <img {...item.image} sizes={sizes} alt="" loading={eager ? 'eager' : 'lazy'} fetchPriority={first ? 'high' : 'auto'} />
        <span className="tile__title">{item.title}</span>
        {item.release && <span className="tile__release">{item.release}</span>}
        <span className="tile__area">{item.detail}</span>
      </Link>
    </li>
  )
}

export function Work() {
  useTitle('Work')
  const mobile = useIsMobile()
  const [params] = useSearchParams()
  const requested = params.get('area')
  const filter = AREAS.some((area) => area.slug === requested) ? requested! : 'all'
  const shown = ITEMS.filter((item) => filter === 'all' || item.area === filter)

  useEffect(() => writeSession(LAST_FILTER, filter), [filter])

  const chips = [{ slug: 'all', label: 'All' }, ...AREAS]

  return (
    <div className="work">
      <div className="paper page-head">
        <div className="wrap page-head__grid">
          <h1>Work</h1>
          <p>Album covers, event posters and merch.</p>
        </div>
        <Torn side="bottom" seed={19} />
      </div>

      <nav className="filters wrap" aria-label="Filter work by type">
        {chips.map((chip) => {
          const count = ITEMS.filter((item) => chip.slug === 'all' || item.area === chip.slug).length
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
            {shown.map((item, index) => {
              const wide = item.area === 'event-posters'
              const coverIndex = shown[0].area === 'event-posters' ? index - 1 : index
              return (
                <Tile
                  key={item.key}
                  item={item}
                  eager={index < 3}
                  first={index === 0}
                  sizes={wide ? 'calc(100vw - 32px)' : 'calc(50vw - 24px)'}
                  className={wide ? 'tile--wide' : coverIndex % 2 ? 'tile--low' : ''}
                />
              )
            })}
          </ul>
        ) : (
          rows(shown).map((row, rowIndex) => (
            <ul className="gallery__row" key={rowIndex}>
              {row.map(({ item, cell: [left, width, offset] }, index) => {
                const previous = row[index - 1]?.cell
                const gap = previous ? left - previous[0] - previous[1] : left
                return (
                  <Tile
                    key={item.key}
                    item={item}
                    eager={rowIndex === 0}
                    first={rowIndex === 0 && index === 0}
                    sizes={`min(${Math.ceil(width / 14.4)}vw, ${width}px)`}
                    style={{ marginLeft: percent(gap), width: percent(width), marginTop: percent(offset) }}
                  />
                )
              })}
            </ul>
          ))
        )}
      </div>
    </div>
  )
}
