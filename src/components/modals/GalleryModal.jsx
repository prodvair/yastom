'use client'

import { useEffect, useRef, useState } from 'react'
import { useSite } from '../SiteContentProvider'

export default function GalleryModal({ start, onClose }) {
    const site = useSite()
    const items = site.gallery?.items || []
    const n = items.length
    const [i, setI] = useState(Math.min(Math.max(start || 0, 0), Math.max(n - 1, 0)))
    const x0 = useRef(null)
    const closeBtn = useRef(null)

    const prev = () => n > 1 && setI((v) => (v - 1 + n) % n)
    const next = () => n > 1 && setI((v) => (v + 1) % n)

    useEffect(() => {
        const opener = document.activeElement
        closeBtn.current?.focus()
        document.body.style.overflow = 'hidden'
        const onKey = (e) => {
            if (e.key === 'Escape') onClose()
            else if (e.key === 'ArrowLeft') prev()
            else if (e.key === 'ArrowRight') next()
        }
        document.addEventListener('keydown', onKey)
        return () => {
            document.removeEventListener('keydown', onKey)
            document.body.style.overflow = ''
            opener?.focus?.() // возвращаем фокус на плитку, с которой открыли
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [n, onClose])

    // подгружаем соседние фото, чтобы листание не мигало
    useEffect(() => {
        if (n < 2) return
        ;[(i + 1) % n, (i - 1 + n) % n].forEach((k) => {
            new Image().src = items[k].src
        })
    }, [i, n, items])

    if (!n) return null

    const p = items[i] || items[0]

    const onTouchEnd = (e) => {
        if (x0.current === null || n < 2) return
        const dx = e.changedTouches[0].clientX - x0.current
        x0.current = null
        if (Math.abs(dx) > 50) (dx < 0 ? next : prev)()
    }

    return (
        <div className="lb" role="dialog" aria-modal="true" aria-label="Галерея">
            <div className="lb-top">
                <span aria-live="polite">{n > 1 ? `${i + 1} / ${n}` : ''}</span>
                <button ref={closeBtn} type="button" className="lb-close" onClick={onClose} aria-label="Закрыть">
                    ×
                </button>
            </div>

            <div
                className="lb-stage"
                onMouseDown={(e) => e.target === e.currentTarget && onClose()}
                onTouchStart={(e) => (x0.current = e.touches[0].clientX)}
                onTouchEnd={onTouchEnd}
            >
                {n > 1 && (
                    <button type="button" className="lb-arrow lb-prev" onClick={prev} aria-label="Предыдущее фото">
                        ‹
                    </button>
                )}
                <img key={p.src} src={p.src} alt={p.alt || p.caption || ''} draggable="false" />
                {n > 1 && (
                    <button type="button" className="lb-arrow lb-next" onClick={next} aria-label="Следующее фото">
                        ›
                    </button>
                )}
            </div>

            <p className="lb-cap">{p.caption || ''}</p>
        </div>
    )
}
