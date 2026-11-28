import { HANDLE } from '../data'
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
        <span className="pill pill--cream pill--static">{HANDLE}</span>
        <p className="footer__note">Preview — handle to be confirmed with the client.</p>
        <p className="contact__signature">
          Danilo Ferreira — graphic designer
          <br />
          São Paulo, Brazil — since 2023
        </p>
      </div>
    </section>
  )
}
