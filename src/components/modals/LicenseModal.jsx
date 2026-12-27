'use client'

import SliderModal from '../ui/SliderModal'
import { useSite } from '../SiteContentProvider'

export default function LicenseModal({ start, onClose }) {
    const site = useSite()
    const licenses = site.licenses || []

    if (!licenses.length) return null

    return (
        <SliderModal
            title="Лицензия"
            items={licenses}
            start={Math.min(start || 0, licenses.length - 1)}
            onClose={onClose}
            render={(l) => (
                <div className="m-lic">
                    <img src={l.img} alt={l.title} />
                    <p>{l.title}</p>
                    <a className="btn outline sm" href={l.pdf} download>
                        ⬇ Скачать PDF
                    </a>
                </div>
            )}
        />
    )
}
