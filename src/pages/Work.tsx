import { useEffect } from 'react'
import { Link } from 'react-router'
import { ProjectGrid } from '../components/ProjectGrid'
import { LAST_GALLERY, useTitle, writeSession } from '../hooks'

/** Work opens on every project at once; the folders are one step further. */
export function Work() {
  useTitle('Work', 'All projects by Danilo Ferreira: album cover art, booklets, show posters, band merch, visual identities and interface design.')
  useEffect(() => writeSession(LAST_GALLERY, '/work'), [])
  return (
    <div className="all grain">
      <section className="all-work wrap" aria-labelledby="all-projects">
        <div className="all-work__head">
          <h1 id="all-projects">All projects</h1>
          <Link to="/pastas/albuns" className="btn98">
            ver por pastas
          </Link>
        </div>
        <ProjectGrid />
      </section>
    </div>
  )
}
