import { Link } from 'react-router'
import { Arrow, Collage, Torn, type PieceSpec } from '../components/pieces'
import { BIO_EN, BIO_PT } from '../data'
import { useIsMobile, useTitle } from '../hooks'

const DESKTOP: PieceSpec[] = [
  { kind: 'vinyl', x: 402, y: 172, w: 300, shadow: [10, 22, 40, 0.5] },
  { kind: 'words', x: 170, y: 244, w: 340, r: -8, shadow: [10, 22, 40, 0.5] },
  { kind: 'street', x: 380, y: 590, w: 300, r: 8, shadow: [10, 22, 40, 0.5] },
  { kind: 'strip', x: 250, y: 752, w: 430, r: -3, shadow: [10, 22, 40, 0.5] },
  { kind: 'tape', tape: 'red', x: 66, y: 74, w: 130, r: -38 },
]

const MOBILE: PieceSpec[] = [
  { kind: 'vinyl', x: 262, y: 120, w: 200, shadow: [6, 14, 26, 0.45] },
  { kind: 'words', x: 118, y: 164, w: 220, r: -8, shadow: [6, 14, 26, 0.45] },
  { kind: 'street', x: 248, y: 390, w: 200, r: 8, shadow: [6, 14, 26, 0.45] },
  { kind: 'strip', x: 170, y: 520, w: 300, r: -3, shadow: [6, 14, 26, 0.45] },
]

export function About() {
  useTitle('About')
  const mobile = useIsMobile()
  return (
    <div className="about">
      <section className="about__opening wrap">
        <div className="about__copy">
          <h1>
            Hey, I’m
            <br />
            Danilo…
          </h1>
          {BIO_EN.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <Link to="/work" className="pill pill--cream">
            See the work
          </Link>
        </div>
        <Collage className="about__collage" pieces={mobile ? MOBILE : DESKTOP} stage={mobile ? [358, 560] : [552, 820]} />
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
