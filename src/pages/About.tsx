import { Link } from 'react-router'
import { Arrow, Torn } from '../components/pieces'
import { Stage } from '../components/Stage'
import { BIO_EN, BIO_PT } from '../data'
import { useTitle } from '../hooks'

export function About() {
  useTitle('About')
  return (
    <div className="about">
      <Stage />

      <section className="about__opening wrap">
        <h1>
          Hey, I’m
          <br />
          Danilo…
        </h1>
        <div className="about__copy">
          {BIO_EN.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <Link to="/work" className="pill pill--cream">
            See the work
          </Link>
        </div>
      </section>

      <section className="paper about__areas">
        <Torn side="top" seed={63} />
        <div className="wrap">
          <h2>Where the work goes</h2>
          <ul>
            {['Music', 'Publishing', 'Independent businesses', 'Visual communication'].map((area) => (
              <li key={area}>
                <span className="about__area">{area}</span>
                {area === 'Music' && (
                  <Link to="/work" className="back-link">
                    See the work <Arrow />
                  </Link>
                )}
              </li>
            ))}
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

      <section className="paper about__pt" lang="pt-BR">
        <Torn side="top" seed={71} />
        <div className="wrap split">
          <h2>Olá, meu nome&nbsp;é Danilo…</h2>
          <div>
            {BIO_PT.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        </div>
        <Torn side="bottom" seed={73} />
      </section>
    </div>
  )
}
