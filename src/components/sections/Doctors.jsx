'use client'

import { useSite } from '../SiteContentProvider'
import Carousel from '../ui/Carousel'

export default function Doctors({ onBook, onOpenDoctor }) {
    const site = useSite()
    const doctors = site.doctors || {}
    const items = doctors.items || []

    return (
        <section id="doctors" className="dark sec">
            <div className="wrap split">
                <div>
                    <span className="eyebrow">{doctors.eyebrow || 'Наши врачи'}</span>
                    <h2>{doctors.title || 'Профессионалы, которым доверяют'}</h2>
                    <p className="lead">{doctors.lead}</p>
                    <button className="btn gold-bg" onClick={() => onBook()}>
                        {doctors.bookingLabel || 'Оставить заявку →'}
                    </button>
                </div>
                <Carousel className="doc-car" label="Врачи">
                    {items.map((d, i) => (
                        <article key={`${d.name}-${i}`} className="doc">
                            <div className="photo" style={{ backgroundImage: `url(${d.photo})` }} />
                            <h3>{d.name}</h3>
                            <p className="role">{d.role}</p>
                            <div className="doc-foot">
                                <span>{d.exp}</span>
                                <button
                                    className="round"
                                    onClick={() => onOpenDoctor(i)}
                                    aria-label={`Подробнее: ${d.name}`}
                                >
                                    →
                                </button>
                            </div>
                        </article>
                    ))}
                </Carousel>
            </div>
        </section>
    )
}
