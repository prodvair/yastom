'use client'

import { useSite } from '../SiteContentProvider'
import Logo from '../ui/Logo'

export default function Footer() {
    const site = useSite()
    const nav = site.nav || []
    const phones = site.phones || []
    const docs = site.docs || []
    const footer = site.footer || {}

    return (
        <footer className="dark foot">
            <div className="wrap">
                <div className="row">
                    <Logo />
                    <nav>
                        {nav.slice(0, 5).map(({ label, href }) => (
                            <a key={`${label}-${href}`} href={href}>
                                {label}
                            </a>
                        ))}
                    </nav>
                    <div className="tel">
                        {phones.map((p) => (
                            <a key={p.number} href={`tel:${p.number}`}>
                                {p.label}
                            </a>
                        ))}
                    </div>
                </div>
                <div className="copy">
                    <span>
                        {(footer.disclaimer || '').split('\n').map((line, i) => (
                            <span key={i}>
                                {line}
                                <br />
                            </span>
                        ))}
                        <br />
                        {footer.copyright}
                    </span>
                    <div className="docs">
                        {docs.map((doc) => (
                            <span key={doc.name}>
                                <br />
                                <a href={doc.url} target="_blank" rel="noreferrer">
                                    {doc.name}
                                </a>
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </footer>
    )
}
