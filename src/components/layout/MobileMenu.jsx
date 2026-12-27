import { NAV, PHONE_NUMBERS } from '../../data/content'

export default function MobileMenu({ isOpen, onClose, onBook }) {
    return (
        <div className={'drawer' + (isOpen ? ' open' : '')} id="menu" aria-hidden={!isOpen}>
            <nav>
                {NAV.map(([t, h], i) => (
                    <a
                        key={t}
                        href={h}
                        className={i === 0 ? 'gold' : ''}
                        tabIndex={isOpen ? 0 : -1}
                        onClick={() => onClose()}
                    >
                        {t}
                    </a>
                ))}
            </nav>
            <div className="drawer-foot">
                {PHONE_NUMBERS.map(p => (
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
