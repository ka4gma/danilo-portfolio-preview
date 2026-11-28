import { useState } from 'react'
import { Link } from 'react-router'
import { Torn } from '../components/pieces'
import { Stage } from '../components/Stage'
import { BIO_EN, BIO_PT, COVERS, findCover, MERCH, POSTER, type Picture } from '../data'
import { useTitle } from '../hooks'

const LANGUAGES = {
  en: { tag: 'en', name: 'English', heading: 'Hey, I’m Danilo…', bio: BIO_EN },
  pt: { tag: 'pt-BR', name: 'Português', heading: 'Olá, meu nome é Danilo…', bio: BIO_PT },
}

type Language = keyof typeof LANGUAGES

/** The three kinds of work on show, each opening its filter in the gallery. */
const AREAS: { slug: string; name: string; count: number; images: Picture[] }[] = [
  { slug: 'album-covers', name: 'Album covers', count: COVERS.length, images: ['facada', 'huey', 'nevare', 'john-wayne'].map((slug) => findCover(slug).image) },
  { slug: 'event-posters', name: 'Event posters', count: 1, images: [POSTER.image] },
  { slug: 'merch', name: 'Merch', count: MERCH.length, images: [MERCH[1].shots[0].image] },
]

const featured = findCover('xico-picadinho')

export function About() {
  useTitle('About')
  const [language, setLanguage] = useState<Language>('en')
  const text = LANGUAGES[language]
  const [lead, ...rest] = text.bio

  return (
    <div className="about">
      <Stage />

      <section className="about__intro wrap" aria-labelledby="hello">
        <figure className="about__figure">
          <Link to={`/work/album-covers?piece=${featured.slug}`}>
            <img {...featured.image} sizes="(max-width: 899px) min(80vw, 420px), min(38vw, 540px)" alt={featured.alt} loading="lazy" />
          </Link>
          <figcaption>
            {featured.band} · {featured.title}
          </figcaption>
        </figure>

        <div className="about__copy">
          <div className="lang" role="group" aria-label="Language">
            {(Object.keys(LANGUAGES) as Language[]).map((key) => (
              <button key={key} type="button" lang={LANGUAGES[key].tag} aria-pressed={language === key} onClick={() => setLanguage(key)}>
                {LANGUAGES[key].name}
              </button>
            ))}
          </div>
          <h1 id="hello" lang={text.tag}>
            {text.heading}
          </h1>
          <p className="about__lead" lang={text.tag}>
            {lead}
          </p>
          {rest.map((paragraph) => (
            <p key={paragraph} lang={text.tag}>
              {paragraph}
            </p>
          ))}
          <Link to="/work" className="pill pill--cream">
            See the work
          </Link>
        </div>
      </section>

      <section className="paper about__does" aria-labelledby="does">
        <Torn side="top" seed={63} />
        <div className="wrap">
          <h2 id="does">Where the work goes</h2>
          <ul className="areas">
            {AREAS.map((area) => {
              const grid = area.images.length > 1
              return (
                <li key={area.slug} className={grid ? 'areas__covers' : undefined}>
                  <Link to={`/work?area=${area.slug}`}>
                    <span className={grid ? 'areas__art areas__art--grid' : 'areas__art'}>
                      {area.images.map((image) => (
                        <img
                          key={image.src}
                          {...image}
                          sizes={grid ? '(max-width: 899px) 45vw, min(18vw, 250px)' : '(max-width: 899px) 45vw, min(30vw, 400px)'}
                          alt=""
                          loading="lazy"
                        />
                      ))}
                    </span>
                    <span className="areas__label">
                      <span className="areas__name">{area.name}</span>
                      <span className="areas__count">{String(area.count).padStart(2, '0')}</span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
        <Torn side="bottom" seed={65} />
      </section>

      <section className="about__process wrap">
        <h2 className="process-words">
          <span>Concept,</span> <span>clarity,</span> <span>strategy.</span>
        </h2>
        <p>The goal is to create work that communicates clearly while still having personality, texture, and a human touch.</p>
      </section>
    </div>
  )
}
