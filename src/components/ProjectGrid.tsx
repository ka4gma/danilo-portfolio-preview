import { Link } from 'react-router'
import { findProject, IMPERIO_SET, PERSONAL, type Picture } from '../data'

interface Piece {
  slug: string
  detail: string
  /** when the project's card is not the best picture for the grid */
  image?: Picture
}

const PIECES: Piece[] = [
  { slug: 'album-covers', detail: '25 cover redesigns' },
  { slug: 'pavio', detail: 'Cover art and merch' },
  { slug: 'rot-organic', detail: 'Cover art and insert' },
  { slug: 'carceral', detail: 'Booklet, artwork and posts' },
  { slug: 'valhalla', detail: 'Event poster' },
  { slug: 'riffs-de-resistencia', detail: 'Event posters' },
  { slug: 'pohjasakka', detail: 'Event flyer' },
  { slug: 'imundo', detail: 'Posters and merch' },
  { slug: 'metal-punk-madness-4', detail: 'Event poster' },
  { slug: 'garage-fuzz', detail: 'Merch' },
  { slug: 'guarda-florestal', detail: 'Merch' },
  { slug: 'blunt', detail: 'Merch' },
  { slug: 'silvinho-discos', detail: 'Brand identity' },
  { slug: 'francas', detail: 'Brand identity' },
  { slug: 'imperio', detail: 'Brand identity', image: IMPERIO_SET.posts[1].image },
  { slug: 'mudiapp', detail: 'UX/UI' },
  { slug: 'personal', detail: 'Projects and studies', image: PERSONAL[0].image },
]

/** Every project once, still, in a tight grid: the cover and its name. */
export function ProjectGrid() {
  return (
    <ul className="project-grid">
      {PIECES.map((piece) => {
        const personal = piece.slug === 'personal'
        const project = personal ? null : findProject(piece.slug)
        return (
          <li key={piece.slug}>
            <Link to={project ? `/work/${project.slug}` : '/pastas/estudos'}>
              <img {...(piece.image ?? project!.card)} sizes="(max-width: 899px) 46vw, 280px" alt="" loading="lazy" draggable={false} />
              <span className="project-grid__name">
                {project?.title ?? 'Personal'}
                <small>{piece.detail}</small>
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
