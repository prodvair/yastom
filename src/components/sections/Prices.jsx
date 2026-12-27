import { PRICES } from "../../data/content";

export default function Prices() {
  return (
    <section id="prices" className="light sec">
      <div className="wrap split">
        <div>
          <span className="eyebrow">Прайс-лист</span>
          <h2>Цены на услуги</h2>
          <p className="lead">Актуальный прайс-лист на все виды стоматологических услуг. Подробную информацию уточняйте у администратора.</p>
          <a className="btn outline" href="/docs/price.xlsx" download>Скачать прайс-лист ↓</a>
        </div>
        <ul className="prices">
          {PRICES.map(([n, p, sell]) => <li key={n}><span>{n}{sell && <span className="sell">Акция</span>}</span><b>{p}</b></li>)}
        </ul>
      </div>
    </section>
  );
}
