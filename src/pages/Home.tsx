import { Link } from 'react-router'
import { Collage, Torn, Wordmark, type PieceSpec } from '../components/pieces'
import { BIO_EN, findCover, HANDLE, POSTER, PROJECTS, type Picture } from '../data'
import { useIsMobile, useTitle } from '../hooks'

const DESKTOP: PieceSpec[] = [
  { kind: 'vinyl', x: 612, y: 358, w: 288, shadow: [10, 17, 30, 0.4] },
  { kind: 'work', work: 'manger-cadavre', x: 516, y: 222, w: 286, r: 5, shadow: [11, 23, 40, 0.4] },
  { kind: 'work', work: 'zander', x: 196, y: 232, w: 324, r: -7, shadow: [15, 27, 48, 0.45] },
  { kind: 'strip', x: 360, y: 470, w: 428, r: -3, shadow: [0, 10, 20, 0.35] },
  { kind: 'tape', tape: 'red', x: 62, y: 76, w: 116, r: -34 },
]

const MOBILE: PieceSpec[] = [
  { kind: 'work', work: 'zander', x: 120, y: 148, w: 208, r: -7, shadow: [10, 18, 34, 0.4] },
  { kind: 'vinyl', x: 304, y: 200, w: 156, shadow: [8, 15, 28, 0.4] },
  { kind: 'strip', x: 200, y: 296, w: 320, r: -3, shadow: [8, 14, 30, 0.35] },
  { kind: 'tape', tape: 'red', x: 36, y: 52, w: 72, r: -36 },
]

/** [phone, desktop] widths of the four highlight slots, for picking image files */
const SLOTS = [
  ['calc(100vw - 32px)', 'min(45vw, 648px)'],
  ['76vw', 'min(40vw, 576px)'],
  ['84vw', 'min(34vw, 480px)'],
  ['80vw', 'min(47vw, 672px)'],
]

const highlight = (slug: string) => {
  const cover = findCover(slug)
  return { to: `/work/album-covers?piece=${slug}`, title: cover.band, release: cover.title, detail: `Album cover redesign · ${cover.genre}`, image: cover.image }
}

const HIGHLIGHTS: { to: string; title: string; release?: string; detail: string; image: Picture }[] = [
  { to: '/work/metal-punk-madness-4', title: PROJECTS[1].title, detail: 'Event poster', image: POSTER.image },
  highlight('facada'),
  highlight('garage-fuzz'),
  highlight('surra'),
]

export function Home() {
  useTitle('Home')
  const mobile = useIsMobile()
  return (
    <div className="home grain">
      <section className="hero wrap">
        <h1 data-home-wordmark>
          <Wordmark stacked={mobile} />
        </h1>
        <div className="hero__info">
          <span className="hero__role">graphic designer</span>
          <span className="hero__place">São Paulo, Brazil — since 2023</span>
          <span className="hero__handle">{HANDLE}</span>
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
          <Collage className="home-about__collage" pieces={mobile ? MOBILE : DESKTOP} stage={mobile ? [390, 340] : [780, 520]} box={mobile ? 'min(92vw, 460px)' : 'min(52vw, 760px)'} />
        </div>
        <Torn side="bottom" seed={47} />
      </section>

      <section className="selected wrap" aria-labelledby="selected">
        <h2 id="selected">Selected work</h2>
        <ul className="selected__list">
          {HIGHLIGHTS.map((item, index) => (
            <li key={item.to} className={`feature feature--${index + 1}`}>
              <Link to={item.to}>
                <img {...item.image} sizes={`(max-width: 899px) ${SLOTS[index][0]}, ${SLOTS[index][1]}`} alt="" loading="lazy" />
                <span className="feature__title">{item.title}</span>
                {item.release && <span className="feature__release">{item.release}</span>}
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
