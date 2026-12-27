'use client'

import { useSite } from '../SiteContentProvider'
import Carousel from '../ui/Carousel'

export default function Licenses({ onOpen }) {
    const site = useSite()
    const licenses = site.licenses || []

    return (
        <section id="licenses" className="light sec">
            <div className="wrap split">
                <div>
                    <span className="eyebrow">Лицензии и сертификаты</span>
                    <h2>Документы и лицензии</h2>
                    <p className="lead">
                        Наша клиника имеет все необходимые лицензии и сертификаты, подтверждающие качество и
                        безопасность предоставляемых услуг.
                    </p>
                </div>
                <Carousel className="lic-car" label="Лицензии и сертификаты">
                    {[...licenses, ...licenses].map((l, i) => (
                        <button key={i} className="lic" onClick={() => onOpen(i % licenses.length)}>
                            <img src={l.img} alt={l.title} />
                            <span>{l.title}</span>
                        </button>
                    ))}
                </Carousel>
            </div>
        </section>
    )
}
