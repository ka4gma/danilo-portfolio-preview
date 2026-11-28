import { Link, Navigate, useParams } from 'react-router'
import { Arrow, Torn } from '../components/pieces'
import { cover, PROJECTS, type Project } from '../data'
import { readSession, useIsMobile, useTitle } from '../hooks'
import { LAST_FILTER } from './Work'

function Figure({ project, format, label, className }: { project: Project; format: 'w' | 'p'; label: string; className: string }) {
  return (
    <figure className={`figure ${className}`}>
      <img {...cover(project, format)} alt={`Conceptual placeholder artwork, ${project.title}: ${label}`} loading="lazy" />
      <figcaption>
        Conceptual demo · {project.title} — {label}
      </figcaption>
    </figure>
  )
}

function Detail({ project }: { project: Project }) {
  useTitle(project.title)
  const mobile = useIsMobile()
  const next = PROJECTS[project.id % PROJECTS.length]
  const previous = PROJECTS[(project.id + PROJECTS.length - 2) % PROJECTS.length]
  const filter = readSession(LAST_FILTER)
  const back = filter && filter !== 'all' ? `/work?area=${filter}` : '/work'

  return (
    <article className="project">
      <header className="project__intro wrap">
        <Link to={back} className="back-link">
          <Arrow back /> Back to work
        </Link>
        <h1>{project.title}</h1>
        <p className="badge">Conceptual demo</p>
        <dl className="project__meta">
          {[
            ['Client', 'To be added'],
            ['Area', project.areaLabel],
            ['Year', 'To be added'],
            ['Scope', 'To be added'],
          ].map(([term, value]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </header>

      <img className="project__hero" {...cover(project, mobile ? 'p' : 'w')} alt={`Conceptual placeholder cover for ${project.title}`} />

      <section className="paper project__context">
        <Torn side="top" seed={41} />
        <div className="wrap split">
          <h2>Context</h2>
          <div>
            <p className="lead">Project context goes here: who the client is, what they needed, and the one idea that holds the work together.</p>
            <div className="columns">
              <div>
                <h3>The brief</h3>
                <p>Describe the starting point: the problem, the audience, the constraints and what success looked like.</p>
              </div>
              <div>
                <h3>The approach</h3>
                <p>Describe the decisions: concept, typography, texture, analog and digital processes.</p>
              </div>
            </div>
          </div>
        </div>
        <Torn side="bottom" seed={43} />
      </section>

      <div className="project__gallery wrap">
        <Figure project={project} format="w" label="front artwork" className="figure--a" />
        <Figure project={project} format="w" label="detail" className="figure--b" />
        <Figure project={project} format="p" label="poster" className="figure--c" />
        <Figure project={project} format="w" label="texture and process" className="figure--d" />
      </div>

      <section className="paper project__outcome">
        <Torn side="top" seed={57} />
        <div className="wrap outcome">
          <Figure project={project} format="p" label="printed piece" className="figure--e" />
          <div>
            <h2>Outcome</h2>
            <p className="lead">Describe what was delivered and how it was used. Add results only when they are real and confirmed.</p>
            <dl className="credits">
              {['Art direction', 'Design', 'Collaborators'].map((role) => (
                <div key={role}>
                  <dt>{role}</dt>
                  <dd>To be added</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <Torn side="bottom" seed={59} />
      </section>

      <nav className="next wrap" aria-label="Other projects">
        <div className="next__copy">
          <h2>{next.title}</h2>
          <Link to={`/work/${next.id}`} className="pill pill--cream">
            Next project
          </Link>
          <Link to={`/work/${previous.id}`} className="back-link">
            <Arrow back /> Previous: {previous.title}
          </Link>
        </div>
        <Link to={`/work/${next.id}`} className="next__cover" aria-label={`Open ${next.title}`}>
          <img {...cover(next, 'w')} alt="" loading="lazy" />
        </Link>
      </nav>
    </article>
  )
}

export function ProjectPage() {
  const { id } = useParams()
  const project = PROJECTS.find((item) => String(item.id) === id)
  if (!project) return <Navigate to="/work" replace />
  return <Detail key={project.id} project={project} />
}
