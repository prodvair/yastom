'use client'

import { useSite } from '../SiteContentProvider'

export default function Company() {
    const site = useSite()
    const company = site.company || {}
    const items = company.items || []

    return (
        <section id="company" className="light sec">
            <div className="wrap ">
                <div>
                    <span className="eyebrow">{company.eyebrow || 'О клинике'}</span>
                    <h2>{company.title || 'Реквизиты клиники'}</h2>
                    <div className="company-info">
                        {items.map((item, index) => (
                            <div key={`${item.title}-${index}`} className="company-info-item">
                                <span>{item.title}:</span> <span>{item.value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    )
}
