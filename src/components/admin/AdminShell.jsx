'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'

export default function AdminShell({ children }) {
    const pathname = usePathname()
    const router = useRouter()
    const [leaving, setLeaving] = useState(false)

    async function logout() {
        setLeaving(true)
        try {
            await fetch('/api/admin/logout', { method: 'POST' })
        } finally {
            router.replace('/admin/login')
            router.refresh()
        }
    }

    const links = [
        { href: '/admin', label: 'Контент сайта' },
        { href: '/admin/leads', label: 'Заявки' },
        { href: '/admin/settings', label: 'Почта и боты' },
    ]

    return (
        <div className="adm-app">
            <header className="adm-top">
                <div className="adm-top-inner">
                    <Link href="/admin" className="adm-brand">
                        <span className="adm-mark">ЯР</span>
                        <span>
                            <strong>ЯР Стоматология</strong>
                            <small>Админка</small>
                        </span>
                    </Link>

                    <nav className="adm-nav" aria-label="Разделы админки">
                        {links.map((link) => {
                            const active =
                                link.href === '/admin'
                                    ? pathname === '/admin'
                                    : pathname.startsWith(link.href)
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={active ? 'active' : undefined}
                                >
                                    {link.label}
                                </Link>
                            )
                        })}
                    </nav>

                    <div className="adm-top-actions">
                        <a href="/" target="_blank" rel="noreferrer" className="adm-btn adm-btn-ghost adm-btn-sm">
                            Открыть сайт ↗
                        </a>
                        <button
                            type="button"
                            className="adm-btn adm-btn-ghost adm-btn-sm"
                            onClick={logout}
                            disabled={leaving}
                        >
                            {leaving ? 'Выход…' : 'Выйти'}
                        </button>
                    </div>
                </div>
            </header>
            <main className="adm-page">{children}</main>
        </div>
    )
}
