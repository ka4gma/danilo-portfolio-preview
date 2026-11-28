import { useEffect, type ReactNode } from 'react'
import { Link, Navigate, useLocation, useNavigationType, useParams, useSearchParams } from 'react-router'
import { Arrow, Torn } from '../components/pieces'
import { COVERS, findCover, INSTAGRAM, POSTER, PROJECTS, type Picture } from '../data'
import { readSession, useTitle } from '../hooks'
import { LAST_FILTER } from './Work'

interface ShellProps {
  title: string
  heading: string
  meta: [string, string][]
  lead: string
  next: { slug: string; title: string; image: Picture }
  children: ReactNode
}

/** Only facts supplied by the designer appear here: no empty fields. */
function Shell({ title, heading, meta, lead, next, children }: ShellProps) {
  useTitle(title)
  const filter = readSession(LAST_FILTER)
  const back = filter && filter !== 'all' ? `/work?area=${filter}` : '/work'

  return (
    <article className="project">
      <header className="project__intro wrap">
        <Link to={back} className="back-link">
          <Arrow back /> Back to work
        </Link>
        <h1 className={heading.length > 24 ? 'is-long' : undefined}>{heading}</h1>
        <dl className="project__meta">
          {meta.map(([term, value]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </header>

      <section className="paper project__statement">
        <Torn side="top" seed={41} />
        <div className="wrap">
          <p className="lead">{lead}</p>
        </div>
        <Torn side="bottom" seed={43} />
      </section>

      {children}

      <nav className="next wrap" aria-label="Other projects">
        <div className="next__copy">
          <h2>{next.title}</h2>
          <Link to={`/work/${next.slug}`} className="pill pill--cream">
            Next project
          </Link>
        </div>
        <Link to={`/work/${next.slug}`} className="next__cover" aria-label={`Open ${next.title}`}>
          <img {...next.image} sizes="(max-width: 899px) 100vw, 40vw" alt="" loading="lazy" />
        </Link>
      </nav>
    </article>
  )
}

function AlbumCovers() {
  const [params] = useSearchParams()
  const piece = params.get('piece')
  const navigation = useNavigationType()
  const { key } = useLocation()

  // Arriving from the gallery lands on the chosen cover; going back or forward keeps the saved position.
  useEffect(() => {
    if (!piece || (navigation === 'POP' && key !== 'default')) return
    const target = document.getElementById(`piece-${piece}`)
    target?.scrollIntoView({ block: 'center', behavior: 'instant' })
    target?.focus({ preventScroll: true })
  }, [piece, navigation, key])

  return (
    <Shell
      title="Album Covers"
      heading="Album Covers"
      meta={[
        ['Area', 'Album covers'],
        ['Pieces', String(COVERS.length)],
      ]}
      lead="Redesign of album cover arts for Brazilian underground bands"
      next={{ slug: PROJECTS[1].slug, title: PROJECTS[1].title, image: POSTER.image }}
    >
      <ul className="covers wrap">
        {COVERS.map((cover, index) => (
          <li key={cover.slug}>
            <figure id={`piece-${cover.slug}`} tabIndex={-1}>
              <img {...cover.image} sizes="(max-width: 899px) 50vw, 32vw" alt={cover.alt} loading={index < 3 ? 'eager' : 'lazy'} />
              <figcaption>
                <span className="tile__title">{cover.band}</span>
                {cover.title && <span className="tile__release">{cover.title}</span>}
                <span className="tile__area">{cover.genre}</span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </Shell>
  )
}

function MetalPunk() {
  return (
    <Shell
      title="Metal Punk Madness Vol. 4"
      heading={'Central Underground – Metal Punk Madness Vol. 4'}
      meta={[
        ['Area', 'Event poster'],
        ['Event date', 'January 26, 2025'],
        ['Venue', 'Centro Cultural da Juventude (CCJ), São Paulo'],
        ['Lineup', 'Rot, Vazio, Infamous Glory, Ódio Social, Agravo'],
      ]}
      lead="The Central Underground – Metal Punk Madness Vol. 4 was a free extreme metal and punk event held on January 26, 2025, bringing together the bands Rot, Vazio, Infamous Glory, Ódio Social, and Agravo. The gathering took place at the Centro Cultural da Juventude (CCJ), an essential public venue in São Paulo’s Zona Norte that decentralizes access to art beyond the city’s traditional cultural hub."
      next={{ slug: PROJECTS[0].slug, title: PROJECTS[0].title, image: findCover('facada').image }}
    >
      <div className="pieces wrap">
        <figure className="pieces__poster">
          <img {...POSTER.image} sizes="(max-width: 899px) 100vw, 52vw" alt={POSTER.alt} />
          <figcaption>Poster</figcaption>
        </figure>
        <figure className="pieces__social">
          <img {...INSTAGRAM.image} sizes="(max-width: 899px) 80vw, 36vw" alt={INSTAGRAM.alt} loading="lazy" />
          <figcaption>Instagram format (4:5)</figcaption>
        </figure>
      </div>
    </Shell>
  )
}

export function ProjectPage() {
  const { slug } = useParams()
  if (slug === 'album-covers') return <AlbumCovers />
  if (slug === 'metal-punk-madness-4') return <MetalPunk />
  return <Navigate to="/work" replace />
}
