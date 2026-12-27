'use client'

import { useSite } from '../SiteContentProvider'

export default function MobileMenu({ isOpen, onClose, onBook }) {
    const site = useSite()
    const nav = site.nav || []
    const phones = site.phones || []

    return (
        <div className={'drawer' + (isOpen ? ' open' : '')} id="menu" aria-hidden={!isOpen}>
            <nav>
                {nav.map(({ label, href }, i) => (
                    <a
                        key={`${label}-${href}`}
                        href={href}
                        className={i === 0 ? 'gold' : ''}
                        tabIndex={isOpen ? 0 : -1}
                        onClick={() => onClose()}
                    >
                        {label}
                    </a>
                ))}
            </nav>
            <div className="drawer-foot">
                {phones.map((p) => (
                    <a key={p.number} href={`tel:${p.number}`} tabIndex={isOpen ? 0 : -1}>
                        {p.label}
                    </a>
                ))}
                <button
                    className="btn gold-bg"
                    tabIndex={isOpen ? 0 : -1}
                    onClick={() => {
                        onClose()
                        onBook()
                    }}
                >
                    Записаться на приём
                </button>
            </div>
        </div>
    )
}
