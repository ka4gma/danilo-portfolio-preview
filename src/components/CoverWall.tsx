import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import type { GalleryPiece } from '../data'

/** The wall of covers; a click opens one big, with the way into its project. */
export function CoverWall({ pieces, label, columns = 4 }: { pieces: GalleryPiece[]; label: string; columns?: number }) {
  const [open, setOpen] = useState<number | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const piece = open === null ? null : pieces[open]

  useEffect(() => {
    const box = dialog.current
    if (!box) return
    if (piece && !box.open) box.showModal()
    if (!piece && box.open) box.close()
  }, [piece])

  return (
    <>
      <ul className="covers-wall" aria-label={label} style={{ ['--cols' as string]: columns } as CSSProperties}>
        {pieces.map((item, index) => (
          <li key={item.image.src} style={{ ['--i' as string]: index } as CSSProperties}>
            <button
              type="button"
              aria-label={`Ampliar ${item.title}, ${item.detail}`}
              onClick={(event) => {
                opener.current = event.currentTarget
                setOpen(index)
              }}
            >
              <img {...item.image} sizes={columns < 4 ? '(max-width: 899px) 44vw, 300px' : '(max-width: 899px) 23vw, 180px'} alt="" loading="lazy" />
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        className="lightbox"
        aria-label={piece ? `${piece.title}, ${piece.detail}` : undefined}
        onClose={() => {
          setOpen(null)
          opener.current?.focus()
        }}
        onClick={(event) => event.target === dialog.current && dialog.current?.close()}
      >
        {piece && (
          <>
            <img {...piece.image} sizes="(max-width: 899px) 92vw, 760px" alt={piece.alt} />
            <div className="lightbox__bar">
              <span>
                <strong>{piece.title}</strong>
                <small>{piece.detail}</small>
              </span>
              <span className="lightbox__actions">
                <Link to={piece.to} className="btn98">
                  veja mais
                </Link>
                <button type="button" className="btn98" onClick={() => dialog.current?.close()} autoFocus>
                  fechar
                </button>
              </span>
            </div>
          </>
        )}
      </dialog>
    </>
  )
}
