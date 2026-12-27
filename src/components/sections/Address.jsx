'use client'

import { useSite } from '../SiteContentProvider'
import YandexMap from '../ui/YandexMap'

export default function Address() {
    const site = useSite()
    const clinic = site.clinic || {}
    const social = site.social || []
    const hours = String(clinic.hours || '').split('\n')

    return (
        <section id="address" className="dark sec">
            <div className="wrap split addr">
                <div>
                    <span className="eyebrow">{clinic.eyebrow || 'Клиника'}</span>
                    <h2 className="h-sm">{clinic.title || 'Как нас найти'}</h2>
                    <p className="info">
                        <i className="pin" />
                        {clinic.address}
                    </p>
                    <p className="info">
                        <i className="clock" />
                        {hours.map((line, i) => (
                            <span key={i}>
                                {i > 0 && <br />}
                                {line}
                            </span>
                        ))}
                    </p>
                    <p className="social">
                        {social.map(
                            (s) =>
                                s.url && (
                                    <a href={s.url} target="_blank" rel="noreferrer" key={s.name}>
                                        <img src={s.icon} alt={s.name} />
                                    </a>
                                )
                        )}
                    </p>
                    {clinic.routeUrl && (
                        <a className="btn outline-w" href={clinic.routeUrl} target="_blank" rel="noreferrer">
                            {clinic.routeLabel || 'Построить маршрут →'}
                        </a>
                    )}
                </div>
                <div className="maps">
                    <img src={clinic.image || '/img/clinic.png'} alt={clinic.imageAlt || 'Фасад клиники'} />
                    <YandexMap />
                </div>
            </div>
        </section>
    )
}
