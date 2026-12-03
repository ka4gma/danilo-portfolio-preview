import { ContactLinks } from '../components/pieces'
import { useTitle } from '../hooks'

export function Contact() {
  useTitle('Contact', 'Contact Danilo Ferreira for album art, posters, merch and visual identity: Instagram, WhatsApp or e-mail.')
  return (
    <section className="contact">
      <div className="wrap">
        <h1>
          Let’s <br />
          talk
        </h1>
        <ContactLinks />
        <p className="contact__signature">
          Danilo Ferreira — graphic designer
          <br />
          São Paulo, Brazil — since 2023
        </p>
      </div>
    </section>
  )
}
