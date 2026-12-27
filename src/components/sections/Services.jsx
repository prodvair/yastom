import { SERVICES } from "../../data/content";

export default function Services({ onBook }) {
  return (
    <section id="services" className="light sec">
      <div className="wrap split">
        <div>
          <span className="eyebrow">Услуги</span>
          <h2>Наши услуги</h2>
          <p className="lead">Современные методы лечения, точная диагностика и индивидуальный подход к каждому пациенту.</p>
          <button className="btn outline" onClick={() => onBook()}>Оставить заявку →</button>
        </div>
        <div className="cards">
          {SERVICES.map(({ img, title, desc }) => (
            <article key={title} className="card">
              <div className="ico"><img src={img} alt={title} /></div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
