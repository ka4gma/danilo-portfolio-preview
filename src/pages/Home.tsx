import { Link } from 'react-router'
import { Collage, Instagram, Torn, Wordmark, type PieceSpec } from '../components/pieces'
import { Records } from '../components/Records'
import { BIO_EN, MERCH, POSTER, PROJECTS } from '../data'
import { useIsMobile, useTitle } from '../hooks'

const DESKTOP: PieceSpec[] = [
  { kind: 'work', work: 'rot', x: 636, y: 354, w: 264, r: -4, shadow: [10, 17, 30, 0.4] },
  { kind: 'work', work: 'manger-cadavre', x: 478, y: 192, w: 286, r: 5, shadow: [11, 23, 40, 0.4] },
  { kind: 'work', work: 'zander', x: 200, y: 246, w: 332, r: -7, shadow: [15, 27, 48, 0.45] },
  { kind: 'tape', tape: 'red', x: 62, y: 90, w: 116, r: -34 },
]

const MOBILE: PieceSpec[] = [
  { kind: 'work', work: 'rot', x: 290, y: 176, w: 168, r: 7, shadow: [8, 15, 28, 0.4] },
  { kind: 'work', work: 'zander', x: 128, y: 150, w: 216, r: -7, shadow: [10, 18, 34, 0.4] },
  { kind: 'tape', tape: 'red', x: 42, y: 52, w: 72, r: -36 },
]

/** [phone, desktop] widths of the highlight slots, for picking image files */
const SLOTS = [
  ['calc(100vw - 32px)', 'min(45vw, 648px)'],
  ['76vw', 'min(40vw, 576px)'],
  ['84vw', 'min(40vw, 576px)'],
]

/* album covers have their own showcase above */
const HIGHLIGHTS = [
  { to: '/work/metal-punk-madness-4', title: PROJECTS[1].title, detail: 'Event poster', image: POSTER.image },
  ...MERCH.map((item) => ({ to: `/work/${item.slug}`, title: item.title, detail: item.piece, image: item.shots[0].image })),
]

export function Home() {
  useTitle('Home')
  const mobile = useIsMobile()
  return (
    <div className="home grain">
      <section className="hero wrap">
        <h1>
          <Wordmark stacked={mobile} />
        </h1>
        <div className="hero__info">
          <span className="hero__role">graphic designer</span>
          <span className="hero__place">São Paulo, Brazil — since 2023</span>
          <Instagram className="hero__handle handle-link" />
        </div>
      </section>

      <section className="paper home-about" aria-labelledby="hello">
        <Torn side="top" seed={31} />
        <div className="wrap home-about__grid">
          <div className="home-about__text">
            <h2 id="hello">Hey, I’m Danilo…</h2>
            {BIO_EN.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
          <Collage className="home-about__collage" pieces={mobile ? MOBILE : DESKTOP} stage={mobile ? [390, 300] : [780, 500]} box={mobile ? 'min(92vw, 460px)' : 'min(52vw, 760px)'} />
        </div>
        <Torn side="bottom" seed={47} />
      </section>

      <Records />

      <section className="selected wrap" aria-labelledby="selected">
        <h2 id="selected">Selected work</h2>
        <ul className="selected__list">
          {HIGHLIGHTS.map((item, index) => (
            <li key={item.to} className={`feature feature--${index + 1}`}>
              <Link to={item.to}>
                <img {...item.image} sizes={`(max-width: 899px) ${SLOTS[index][0]}, ${SLOTS[index][1]}`} alt="" loading="lazy" />
                <span className="feature__title">{item.title}</span>
                <span className="feature__area">{item.detail}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link to="/work" className="pill pill--cream">
          See all work
        </Link>
      </section>
    </div>
  )
}
