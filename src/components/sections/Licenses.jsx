import { LICENSES } from "../../data/content";
import Carousel from "../ui/Carousel";

export default function Licenses({ onOpen }) {
  return (
    <section id="licenses" className="light sec">
      <div className="wrap split">
        <div>
          <span className="eyebrow">Лицензии и сертификаты</span>
          <h2>Документы и лицензии</h2>
          <p className="lead">Наша клиника имеет все необходимые лицензии и сертификаты, подтверждающие качество и безопасность предоставляемых услуг.</p>
        </div>
        <Carousel className="lic-car"  label="Лицензии и сертификаты">
          {[...LICENSES, ...LICENSES].map((l, i) => (
            <button key={i} className="lic" onClick={() => onOpen(i % LICENSES.length)}>
              <img src={l.img} alt={l.title} />
              <span>{l.title}</span>
            </button>
          ))}
        </Carousel>
      </div>
    </section>
  );
}
