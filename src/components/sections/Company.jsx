import { COMPANY } from "../../data/content";

export default function Company() {
  return (
    <section id="company" className="light sec">
      <div className="wrap ">
        <div>
          <span className="eyebrow">О клинике</span>
          <h2>Реквизиты клиники</h2>
          <div className="company-info">
            {COMPANY.map((item, index) => (
              <div key={index} className="company-info-item">
                <span>{item.title}:</span> <span>{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
