'use client'

import { useState, useEffect } from 'react'
import { useActiveSection } from '../../hooks/useActiveSection'
import { useSite } from '../SiteContentProvider'
import Logo from '../ui/Logo'
import MobileMenu from './MobileMenu'

export default function Header({ onBook }) {
    const site = useSite()
    const nav = site.nav || []
    const phones = site.phones || []
    const [menu, setMenu] = useState(false)

    const navIds = nav.map((item) => String(item.href || '').replace(/^#/, '')).filter(Boolean)
    const sectionIds = navIds.length ? navIds : ['top']
    const [active, select] = useActiveSection(sectionIds)

    useEffect(() => {
        document.body.style.overflow = menu ? 'hidden' : ''
        const onKey = (e) => e.key === 'Escape' && setMenu(false)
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

    const primaryPhone = phones[0]?.number

    return (
        <>
            <header className="header">
                <div className="wrap row">
                    <Logo />
                    <nav>
                        {nav.map(({ label, href }) => {
                            const id = String(href || '').replace(/^#/, '')
                            return (
                                <a
                                    key={`${label}-${href}`}
                                    href={href}
                                    className={id === active ? 'active' : ''}
                                    aria-current={id === active ? 'location' : undefined}
                                    onClick={() => select(id)}
                                >
                                    {label}
                                </a>
                            )
                        })}
                    </nav>
                    <div className="head-right">
                        <div className="tel">
                            {phones.map((p) => (
                                <a key={p.number} href={`tel:${p.number}`}>
                                    {p.label}
                                </a>
                            ))}
                        </div>
                        <button className="btn gold-bg sm book" onClick={() => onBook()}>
                            Записаться
                        </button>
                        {primaryPhone && (
                            <a className="tel-ico" href={`tel:${primaryPhone}`} aria-label="Позвонить">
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
                        )}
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
