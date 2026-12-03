import { useEffect, useState, type ReactNode } from 'react'
import { Link, Navigate, useLocation, useNavigationType, useParams, useSearchParams } from 'react-router'
import { Arrow, Torn } from '../components/pieces'
import { ColourSwap, Palette } from '../components/Showcase'
import { Sleeve } from '../components/Sleeve'
import { Versions } from '../components/Versions'
import { COVERS, CREATED, METAL_PUNK, PROJECTS, type Plate, type Project } from '../data'
import { LAST_GALLERY, readSession, useTitle } from '../hooks'

/** Only facts supplied by the designer appear here: no empty fields. */
function Shell({ project, aside, children }: { project: Project; aside?: ReactNode; children: ReactNode }) {
  const { title, meta, text, palette } = project
  const heading = project.heading ?? title
  useTitle(title, text[0])
  const next = PROJECTS[(PROJECTS.indexOf(project) + 1) % PROJECTS.length]
  const [lead, ...more] = text
  const words = (
    <>
      {lead && <p className="lead">{lead}</p>}
      {more.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      {palette && <Palette colours={palette} />}
    </>
  )

  return (
    <article className="project">
      <header className="project__intro wrap">
        <Link to={readSession(LAST_GALLERY) ?? '/work'} className="back-link">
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

      {(lead || palette) && (
        <section className="paper project__statement">
          <Torn side="top" seed={41} />
          <div className={aside ? 'wrap project__statement-grid' : 'wrap'}>
            {aside ? <div className="project__words">{words}</div> : words}
            {aside}
          </div>
          <Torn side="bottom" seed={43} />
        </section>
      )}

      {children}

      <nav className="next wrap" aria-label="Other projects">
        <div className="next__copy">
          <h2>{next.title}</h2>
          <Link to={`/work/${next.slug}`} className="pill pill--cream">
            Next project
          </Link>
        </div>
        <Link to={`/work/${next.slug}`} className="next__cover" aria-label={`Open ${next.title}`}>
          <img {...next.card} sizes="(max-width: 899px) calc(100vw - 32px), min(36vw, 520px)" alt="" loading="lazy" />
        </Link>
      </nav>
    </article>
  )
}

function AlbumCovers({ project }: { project: Project }) {
  const [params, setParams] = useSearchParams()
  const piece = params.get('piece')
  const navigation = useNavigationType()
  const { key } = useLocation()

  // Arriving with a chosen cover lands on it, enlarged beside the text; going back or forward keeps the saved position.
  useEffect(() => {
    if (!piece || (navigation === 'POP' && key !== 'default')) return
    const target = document.querySelector('.project__statement')
    // the chosen album sits in the middle of the window, with its record ready
    target?.scrollIntoView({ block: 'center', behavior: 'instant' })
  }, [piece, navigation, key])

  // the cover chosen in the gallery, or the first one
  const shown = COVERS.find((cover) => cover.slug === piece) ?? COVERS[0]

  // choosing a cover in the list puts it beside the text, with its record
  const pick = (slug: string) => {
    if (slug === shown.slug) document.querySelector('.project__statement')?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    else setParams({ piece: slug }, { replace: true })
  }

  return (
    <Shell project={project} aside={<div className="project__albums"><Sleeve key={shown.slug} image={shown.image} label={shown.alt} band={shown.band} title={shown.title} /></div>}>
      <ul className="covers wrap">
        {COVERS.map((cover, index) => (
          <li key={cover.slug}>
            <figure id={`piece-${cover.slug}`} data-current={cover.slug === shown.slug ? '' : undefined} onClick={() => pick(cover.slug)}>
              <button type="button" className="cover-pick" aria-label={`Ver ${cover.band}, ${cover.title}, em destaque`} aria-pressed={cover.slug === shown.slug}>
                <img
                  {...cover.image}
                  sizes="(max-width: 899px) calc(50vw - 24px), min(29vw, 416px)"
                  alt={cover.alt}
                  loading={index < 3 ? 'eager' : 'lazy'}
                  fetchPriority={index === 0 ? 'high' : 'auto'}
                />
              </button>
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

function MetalPunk({ project }: { project: Project }) {
  const { poster, social } = METAL_PUNK
  return (
    <Shell project={project}>
      <div className="pieces wrap">
        <figure className="pieces__poster">
          <img {...poster.image} sizes="(max-width: 899px) calc(100vw - 32px), min(52vw, 744px)" alt={poster.alt} />
          <figcaption>{poster.caption}</figcaption>
        </figure>
        <figure className="pieces__social">
          <img {...social.image} sizes="(max-width: 899px) 76vw, min(35vw, 504px)" alt={social.alt} loading="lazy" />
          <figcaption>{social.caption}</figcaption>
        </figure>
      </div>
    </Shell>
  )
}

/** screen width of a plate, for picking an image file */
const PLATE_SIZES: Record<Plate['span'], string> = {
  3: '(max-width: 899px) 45vw, min(22vw, 312px)',
  4: '(max-width: 899px) 45vw, min(30vw, 420px)',
  6: '(max-width: 899px) calc(100vw - 32px), min(45vw, 648px)',
  8: '(max-width: 899px) calc(100vw - 32px), min(60vw, 880px)',
  12: '(max-width: 899px) calc(100vw - 32px), min(93vw, 1344px)',
}

/** The albums the designer made for a band: the chosen one large, with its record; a row of small covers to choose from when there is more than one. */
function Albums({ band }: { band: string }) {
  const albums = CREATED.filter((album) => album.band === band)
  const [slug, setSlug] = useState(albums[0].slug)
  const shown = albums.find((album) => album.slug === slug) ?? albums[0]
  return (
    <div className="project__albums">
      <Sleeve key={shown.slug} image={shown.image} label={`${shown.band}, ${shown.title}`} vinyl={shown.vinyl as 'red' | 'black'} band={shown.band} title={shown.title} />
      {albums.length > 1 && (
        <ul className="album-picks" aria-label="Outros álbuns">
          {albums.map((album) => (
            <li key={album.slug}>
              <button type="button" className="album-pick" aria-pressed={album.slug === shown.slug} aria-label={`Ver ${album.band}, ${album.title}`} onClick={() => setSlug(album.slug)}>
                <img src={album.image.src} srcSet={album.image.srcSet} sizes="96px" alt="" loading="lazy" />
                <span>{album.title}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Sheet({ project }: { project: Project }) {
  // the covers the designer created sit beside the text, each with its record
  const band = ({ pavio: 'Pavio', 'rot-organic': 'ROT', carceral: 'Carceral' } as Record<string, string>)[project.slug] ?? null
  const albums = band ? <Albums band={band} /> : undefined

  return (
    <Shell project={project} aside={albums}>
      {project.slug === 'francas' && (
        <div className="project__swap wrap">
          <ColourSwap sizes="(max-width: 899px) calc(100vw - 32px), 720px" />
        </div>
      )}
      <div className={`sheet sheet--${project.slug} wrap`}>
        {project.plates!.map((item, index) =>
          item.mono ? (
            <Versions key={item.image.src} colour={item} mono={item.mono} sizes={PLATE_SIZES[6]} eager={index < 2} />
          ) : (
          <figure key={item.image.src} className={`plate plate--${item.span}`}>
            <img {...item.image} sizes={PLATE_SIZES[item.span]} alt={item.alt} loading={index < 2 ? 'eager' : 'lazy'} />
            <figcaption>{item.caption}</figcaption>
          </figure>
          ),
        )}
      </div>
    </Shell>
  )
}

export function ProjectPage() {
  const { slug } = useParams()
  const project = PROJECTS.find((item) => item.slug === slug)
  if (!project) return <Navigate to="/work" replace />
  if (slug === 'album-covers') return <AlbumCovers project={project} />
  if (slug === 'metal-punk-madness-4') return <MetalPunk project={project} />
  return <Sheet key={project.slug} project={project} />
}
