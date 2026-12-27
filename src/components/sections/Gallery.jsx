'use client'

import { useState } from 'react'
import { useSite } from '../SiteContentProvider'

export default function Gallery({ onOpen }) {
    const site = useSite()
    const gallery = site.gallery || {}
    const items = gallery.items || []
    const preview = Math.max(1, Number(gallery.preview) || 6)
    const [all, setAll] = useState(false)

    if (!items.length) return null // нет фото: раздел не показываем

    const hidden = Math.max(0, items.length - preview)
    const shown = all ? items : items.slice(0, preview)
    // Первое фото делаем крупным, только если остальные ровно заполняют ряды по три: 6, 9, 12...
    const featured = shown.length >= 6 && (shown.length - 3) % 3 === 0

    const toggle = () => {
        if (all) document.getElementById('gallery')?.scrollIntoView({ block: 'start' })
        setAll(!all)
    }

    return (
        <section id="gallery" className="dark sec">
            <div className="wrap">
                <span className="eyebrow">{gallery.eyebrow || 'Галерея'}</span>
                <h2>{gallery.title || 'Клиника изнутри'}</h2>
                <p className="">{gallery.lead}</p>

                <ul className="gallery">
                    {shown.map((p, i) => (
                        <li key={`${p.src}-${i}`} className={featured && i === 0 ? 'g-big' : undefined}>
                            <button
                                type="button"
                                className="g-item"
                                onClick={() => onOpen(i)}
                                aria-label={`Открыть фото: ${p.caption || p.alt || ''}`}
                            >
                                <img
                                    src={p.thumb || p.src}
                                    alt={p.alt || p.caption || ''}
                                    loading={i < 3 ? 'eager' : 'lazy'}
                                    decoding="async"
                                />
                            </button>
                        </li>
                    ))}
                </ul>

                {hidden > 0 && (
                    <button type="button" className="btn outline g-more" onClick={toggle} aria-expanded={all}>
                        {all ? 'Свернуть' : `Показать все фото (${items.length})`}
                    </button>
                )}
            </div>
        </section>
    )
}
