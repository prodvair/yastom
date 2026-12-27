'use client'

import { useSite } from '../SiteContentProvider'

export default function Services({ onBook }) {
    const site = useSite()
    const services = site.services || {}
    const items = services.items || []

    return (
        <section id="services" className="light sec">
            <div className="wrap split">
                <div>
                    <span className="eyebrow">{services.eyebrow || 'Услуги'}</span>
                    <h2>{services.title || 'Наши услуги'}</h2>
                    <p className="lead">{services.lead}</p>
                    <button className="btn outline" onClick={() => onBook()}>
                        {services.bookingLabel || 'Оставить заявку →'}
                    </button>
                </div>
                <div className="cards">
                    {items.map(({ img, title, desc }, i) => (
                        <article key={`${title}-${i}`} className="card">
                            <div className="ico">
                                <img src={img} alt={title} />
                            </div>
                            <h3>{title}</h3>
                            <p>{desc}</p>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    )
}
