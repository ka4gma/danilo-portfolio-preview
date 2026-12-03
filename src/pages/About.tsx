import { useState } from 'react'
import { Link } from 'react-router'
import { Torn } from '../components/pieces'
import { Stage } from '../components/Stage'
import { BIO_EN, BIO_PT, FOLDERS, PORTRAIT, type Folder, type Picture } from '../data'
import { useTitle } from '../hooks'

const LANGUAGES = {
  en: { tag: 'en', name: 'English', heading: 'Hey, I’m Danilo…', bio: BIO_EN },
  pt: { tag: 'pt-BR', name: 'Português', heading: 'Olá, meu nome é Danilo…', bio: BIO_PT },
}

type Language = keyof typeof LANGUAGES

/** the folders of the work, each shown by a few of its pieces */
const picturesOf = (folder: Folder): Picture[] => {
  const all = folder.subs.length ? folder.subs.map((item) => item.items[0].image) : folder.items.map((item) => item.image)
  return folder.id === 'redesign' ? all.slice(0, 4) : all.slice(0, 1)
}

export function About() {
  useTitle('About', 'About Danilo Ferreira, graphic designer based in São Paulo, Brazil, working since 2023 with a strong focus on music, publishing and independent businesses.')
  const [language, setLanguage] = useState<Language>('en')
  const text = LANGUAGES[language]
  const [lead, ...rest] = text.bio

  return (
    <div className="about grain">
      <Stage />

      <section className="about__intro wrap" aria-labelledby="hello">
        <figure className="about__figure">
          <img {...PORTRAIT} sizes="(max-width: 899px) min(86vw, 420px), min(38vw, 540px)" alt="Danilo Ferreira sitting on a white step, wearing a cap and a black t-shirt" loading="lazy" />
          <figcaption>Danilo Ferreira</figcaption>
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
            {FOLDERS.map((folder) => {
              const images = picturesOf(folder)
              const grid = images.length > 1
              return (
                <li key={folder.id}>
                  <Link to={`/pastas/${folder.id}`}>
                    <span className={grid ? 'areas__art areas__art--grid' : 'areas__art'}>
                      {images.map((image) => (
                        <img key={image.src} {...image} sizes={grid ? '(max-width: 899px) 22vw, 100px' : '(max-width: 899px) 45vw, 200px'} alt="" loading="lazy" />
                      ))}
                    </span>
                    <span className="areas__label">
                      <span className="areas__name">{folder.en}</span>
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
