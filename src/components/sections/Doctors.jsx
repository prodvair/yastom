import { DOCTORS } from "../../data/content";
import Carousel from "../ui/Carousel";

export default function Doctors({ onBook, onOpenDoctor }) {
  return (
    <section id="doctors" className="dark sec">
      <div className="wrap split">
        <div>
          <span className="eyebrow">Наши врачи</span>
          <h2>Профессионалы, которым доверяют</h2>
          <p className="lead">Опытные специалисты, которые заботятся о вашей улыбке.</p>
          <button className="btn gold-bg" onClick={() => onBook()}>Оставить заявку →</button>
        </div>
        <Carousel className="doc-car" label="Врачи">
          {DOCTORS.map((d, i) => (
            <article key={d.name} className="doc">
              <div className="photo" style={{ backgroundImage: `url(${d.photo})` }} />
              <h3>{d.name}</h3>
              <p className="role">{d.role}</p>
              <div className="doc-foot">
                <span>{d.exp}</span>
                <button className="round" onClick={() => onOpenDoctor(i)} aria-label={`Подробнее: ${d.name}`}>→</button>
              </div>
            </article>
          ))}
        </Carousel>
      </div>
    </section>
  );
}
