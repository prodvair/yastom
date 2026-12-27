'use client'

import { useSite } from '../SiteContentProvider'

export default function Prices() {
    const site = useSite()
    const prices = site.prices || {}
    const items = prices.items || []

    return (
        <section id="prices" className="light sec">
            <div className="wrap split">
                <div>
                    <span className="eyebrow">{prices.eyebrow || 'Прайс-лист'}</span>
                    <h2>{prices.title || 'Цены на услуги'}</h2>
                    <p className="lead">{prices.lead}</p>
                    {prices.downloadUrl && (
                        <a className="btn outline" href={prices.downloadUrl} download>
                            {prices.downloadLabel || 'Скачать прайс-лист ↓'}
                        </a>
                    )}
                </div>
                <ul className="prices">
                    {items.map(({ name, price, sale }, i) => (
                        <li key={`${name}-${i}`}>
                            <span>
                                {name}
                                {sale && <span className="sell">Акция</span>}
                            </span>
                            <b>{price}</b>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    )
}
