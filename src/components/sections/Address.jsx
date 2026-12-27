import { IMG, CLINIC, SOCIAL } from '../../data/content'
import YandexMap from '../ui/YandexMap'

export default function Address() {
    return (
        <section id="address" className="dark sec">
            <div className="wrap split addr">
                <div>
                    <span className="eyebrow">Клиника</span>
                    <h2 className="h-sm">Как нас найти</h2>
                    <p className="info">
                        <i className="pin" />
                        {CLINIC.address}
                    </p>
                    <p className="info">
                        <i className="clock" />
                        Пн–сб: 8:00–20:00
                        <br />
                        Вскр: выходной
                    </p>
                    <p className="social">
                        {SOCIAL.map((social) => social.url && (
                          <a href={social.url} target="_blank" rel="noreferrer" key={social.name}>
                              <img src={social.icon} alt={social.name} />
                          </a>
                        ))}
                    </p>
                    <a className="btn outline-w" href={CLINIC.routeUrl} target="_blank" rel="noreferrer">
                        Построить маршрут →
                    </a>
                </div>
                <div className="maps">
                    <img src={IMG.clinic} alt="Фасад клиники" />
                    <YandexMap />
                </div>
            </div>
        </section>
    )
}
