import { Link } from 'react-router'
import { Collage, Torn, Wordmark, type PieceSpec } from '../components/pieces'
import { art, BIO_EN, HANDLE, PROJECTS } from '../data'
import { useIsMobile, useTitle } from '../hooks'

const DESKTOP: PieceSpec[] = [
  { kind: 'vinyl', x: 612, y: 358, w: 288, shadow: [10, 17, 30, 0.4] },
  { kind: 'sleeve', x: 516, y: 222, w: 286, r: 5, shadow: [11, 23, 40, 0.4] },
  { kind: 'words', x: 186, y: 232, w: 300, r: -7, shadow: [15, 27, 48, 0.45] },
  { kind: 'strip', x: 360, y: 500, w: 428, r: -3, shadow: [0, 10, 20, 0.35] },
  { kind: 'tape', tape: 'red', x: 76, y: 46, w: 116, r: -34 },
]

const MOBILE: PieceSpec[] = [
  { kind: 'words', x: 118, y: 144, w: 198, r: -7, shadow: [10, 18, 34, 0.4] },
  { kind: 'vinyl', x: 304, y: 200, w: 156, shadow: [8, 15, 28, 0.4] },
  { kind: 'strip', x: 200, y: 316, w: 320, r: -3, shadow: [8, 14, 30, 0.35] },
  { kind: 'tape', tape: 'red', x: 42, y: 34, w: 72, r: -36 },
]

const SIZES = {
  desktop: [[1344, 720], [528, 690], [720, 560], [912, 560]],
  mobile: [[390, 500], [296, 390], [330, 320], [312, 312]],
}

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
          <Collage className="home-about__collage" pieces={mobile ? MOBILE : DESKTOP} stage={mobile ? [390, 380] : [780, 560]} />
        </div>
        <Torn side="bottom" seed={47} />
      </section>

      <section className="selected wrap" aria-labelledby="selected">
        <h2 id="selected">Selected work</h2>
        <p className="selected__note">Conceptual demos — real projects to be added</p>
        <ul className="selected__list">
          {PROJECTS.slice(0, 4).map((project, index) => {
            const [width, height] = SIZES[mobile ? 'mobile' : 'desktop'][index]
            return (
              <li key={project.id} className={`feature feature--${project.id}`}>
                <Link to={`/work/${project.id}`}>
                  <img src={art(`home-${project.number}-${mobile ? 'm' : 'd'}`)} width={width} height={height} alt="" loading="lazy" />
                  <span className="feature__title">{project.title}</span>
                  <span className="feature__area">{project.areaLabel} · conceptual demo</span>
                </Link>
              </li>
            )
          })}
        </ul>
        <Link to="/work" className="pill pill--cream">
          See all work
        </Link>
      </section>
    </div>
  )
}
