'use client'

import { useCallback, useState } from 'react'
import { useSite } from '../SiteContentProvider'
import PriceListModal from '../modals/PriceListModal'

export default function Prices() {
    const site = useSite()
    const prices = site.prices || {}
    const items = prices.items || []
    const full = prices.full || {}
    const fullCategories = Array.isArray(full.categories) ? full.categories : []
    const hasFullPrice = fullCategories.length > 0
    const [fullOpen, setFullOpen] = useState(false)
    const closeFull = useCallback(() => setFullOpen(false), [])

    return (
        <section id="prices" className="light sec">
            <div className="wrap split">
                <div>
                    <span className="eyebrow">{prices.eyebrow || 'Прайс-лист'}</span>
                    <h2>{prices.title || 'Цены на услуги'}</h2>
                    <p className="lead">{prices.lead}</p>
                    <div className="price-actions">
                        {hasFullPrice && (
                            <button
                                type="button"
                                className="btn dark-bg"
                                onClick={() => setFullOpen(true)}
                            >
                                {full.buttonLabel || 'Смотреть весь прайс-лист'}
                            </button>
                        )}
                        {prices.downloadUrl && (
                            <a className="btn outline" href={prices.downloadUrl} download>
                                {prices.downloadLabel || 'Скачать прайс-лист ↓'}
                            </a>
                        )}
                    </div>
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
            {fullOpen && <PriceListModal full={full} onClose={closeFull} />}
        </section>
    )
}
