import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { Instagram, Logo } from '../components/pieces'
import { FOLDERS, type Item } from '../data'
import { LAST_GALLERY, useTitle, writeSession } from '../hooks'

/** A piece without a page of its own opens in a window over the folder. */
function Viewer({ item, close }: { item: Item; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => dialog.current!.showModal(), [])
  return (
    <dialog ref={dialog} className="viewer window98" onClose={close} onClick={(event) => event.target === dialog.current && dialog.current!.close()} aria-label={item.alt}>
      <div className="window98__bar">
        <button type="button" className="btn98 window98__close" aria-label="Fechar imagem" onClick={() => dialog.current!.close()}>
          ×
        </button>
      </div>
      <img {...item.image} sizes="min(92vw, 620px)" alt={item.alt} />
    </dialog>
  )
}

/** The work as folders, the way the designer keeps it: one folder per area, one card per project. Same column as the Home: name, index, then the pieces. */
export function FolderPage() {
  const { id } = useParams()
  const [viewing, setViewing] = useState<Item | null>(null)
  const folder = FOLDERS.find((item) => item.id === id)

  useTitle(folder?.name ?? 'Pastas', folder && `${folder.name} (${folder.en}) by Danilo Ferreira, graphic designer in São Paulo, Brazil.`)
  useEffect(() => {
    if (folder) writeSession(LAST_GALLERY, `/pastas/${folder.id}`)
  }, [folder])

  if (!folder) return <Navigate to="/pastas/albuns" replace />

  const count = folder.items.length + folder.subs.length

  return (
    <div className="explorer grain">
      <section className="hero folder wrap">
        <div className="hero__name">
          <Link to="/" className="folder__home" aria-label="Danilo Ferreira, início">
            <Logo />
          </Link>
          <div className="hero__info">
            <span className="hero__role">graphic designer</span>
            <span className="hero__place">São Paulo, Brazil — since 2023</span>
            <Instagram className="hero__handle handle-link" />
          </div>
          <nav className="hero__index folder__index" aria-label="Pastas">
            {FOLDERS.map((item) => (
              <Link key={item.id} to={`/pastas/${item.id}`} aria-current={item === folder ? 'page' : undefined}>
                {item.name}
              </Link>
            ))}
            <Link to="/about">sobre</Link>
          </nav>
        </div>
        <div className="folder__content">
          <div className="window98__bar">
            <Link to="/" state={{ section: folder.id }} className="btn98 window98__close" aria-label="Fechar pasta">
              ×
            </Link>
          </div>
          <header className="window98__head">
            <h1>{folder.name}</h1>
            <p>{folder.en}</p>
          </header>
          <ul className="files" key={folder.id}>
            {folder.subs.map((child) => (
              <li key={child.slug}>
                <Link to={`/work/${child.slug}`}>
                  <img {...child.items[0].image} sizes="(max-width: 899px) 44vw, 260px" alt="" />
                  <span>{child.name}</span>
                </Link>
              </li>
            ))}
            {folder.items.map((item, index) => {
              const picture = <img {...item.image} sizes="(max-width: 899px) 44vw, 260px" alt={item.to ? '' : item.alt} loading={index < 6 ? 'eager' : 'lazy'} />
              return (
                <li key={item.image.src}>
                  {item.to ? (
                    <Link to={item.to}>
                      {picture}
                      <span>{item.name}</span>
                    </Link>
                  ) : (
                    <button type="button" onClick={() => setViewing(item)}>
                      {picture}
                      {item.name && <span>{item.name}</span>}
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
          <p className="window98__status">{count === 1 ? '1 item' : `${count} itens`}</p>
        </div>
      </section>
      {viewing && <Viewer item={viewing} close={() => setViewing(null)} />}
    </div>
  )
}
