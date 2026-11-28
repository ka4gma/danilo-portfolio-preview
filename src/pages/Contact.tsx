import { Instagram } from '../components/pieces'
import { useTitle } from '../hooks'

export function Contact() {
  useTitle('Contact')
  return (
    <section className="contact">
      <div className="wrap">
        <h1>
          Let’s <br />
          talk
        </h1>
        <Instagram className="pill pill--cream pill--large" />
        <p className="contact__signature">
          Danilo Ferreira — graphic designer
          <br />
          São Paulo, Brazil — since 2023
        </p>
      </div>
    </section>
  )
}
