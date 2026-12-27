import { useState, useEffect } from 'react'
import { useActiveSection } from '../../hooks/useActiveSection'
import { NAV, PHONE_NUMBERS } from '../../data/content'
import Logo from '../ui/Logo'
import MobileMenu from './MobileMenu'

const NAV_IDS = NAV.map(([, href]) => href.slice(1))

export default function Header({ onBook }) {
    const [menu, setMenu] = useState(false)
    const [active, select] = useActiveSection(NAV_IDS)

    useEffect(() => {
        document.body.style.overflow = menu ? 'hidden' : ''
        const onKey = e => e.key === 'Escape' && setMenu(false)
        const mq = window.matchMedia('(min-width: 961px)')
        const onMq = () => mq.matches && setMenu(false)
        document.addEventListener('keydown', onKey)
        mq.addEventListener('change', onMq)
        return () => {
            document.removeEventListener('keydown', onKey)
            mq.removeEventListener('change', onMq)
            document.body.style.overflow = ''
        }
    }, [menu])

    return (
        <>
            <header className="header">
                <div className="wrap row">
                    <Logo />
                    <nav>
                        {NAV.map(([t, h]) => {
                            const id = h.slice(1)
                            return (
                                <a
                                    key={t}
                                    href={h}
                                    className={id === active ? 'active' : ''}
                                    aria-current={id === active ? 'location' : undefined}
                                    onClick={() => select(id)}
                                >
                                    {t}
                                </a>
                            )
                        })}
                    </nav>
                    <div className="head-right">
                        <div className="tel">
                            {PHONE_NUMBERS.map(p => (
                                <a key={p.number} href={`tel:${p.number}`}>
                                    {p.label}
                                </a>
                            ))}
                        </div>
                        <button className="btn gold-bg sm book" onClick={() => onBook()}>
                            Записаться
                        </button>
                        <a className="tel-ico" href="tel:+79662556401" aria-label="Позвонить">
                            <svg
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                            >
                                <path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
                            </svg>
                        </a>
                        <button
                            className={'burger' + (menu ? ' on' : '')}
                            onClick={() => setMenu(!menu)}
                            aria-label={menu ? 'Закрыть меню' : 'Открыть меню'}
                            aria-expanded={menu}
                            aria-controls="menu"
                        >
                            <i />
                            <i />
                            <i />
                        </button>
                    </div>
                </div>
            </header>
            <MobileMenu isOpen={menu} onClose={() => setMenu(false)} onBook={onBook} />
        </>
    )
}
