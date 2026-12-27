import { DOCS_URL, NAV, PHONE_NUMBERS } from '../../data/content'
import Logo from '../ui/Logo'

export default function Footer() {
    return (
        <footer className="dark foot">
            <div className="wrap">
                <div className="row">
                    <Logo />
                    <nav>
                        {NAV.slice(0, 5).map(([t, h]) => (
                            <a key={t} href={h}>
                                {t}
                            </a>
                        ))}
                    </nav>
                    <div className="tel">
                        {PHONE_NUMBERS.map(p => (
                            <a key={p.number} href={`tel:${p.number}`}>
                                {p.label}
                            </a>
                        ))}
                    </div>
                </div>
                <div className="copy">
                    <span>
                        Информация на сайте не является публичной офертой.
                        <br />
                        Имеются противопоказания. Необходима консультация специалиста
                        <br />
                        <br />© 2026 ЯР Стоматология. Все права защищены.
                    </span>
                    <div className="docs">
                        {DOCS_URL.map((doc, i) => (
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
