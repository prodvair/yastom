import { useState } from "react";
import { GALLERY, GALLERY_PREVIEW } from "../../data/content";

export default function Gallery({ onOpen }) {
  const [all, setAll] = useState(false);
  if (!GALLERY.length) return null; // нет фото: раздел не показываем

  const hidden = Math.max(0, GALLERY.length - GALLERY_PREVIEW);
  const shown = all ? GALLERY : GALLERY.slice(0, GALLERY_PREVIEW);
  // Первое фото делаем крупным, только если остальные ровно заполняют ряды по три: 6, 9, 12...
  const featured = shown.length >= 6 && (shown.length - 3) % 3 === 0;

  const toggle = () => {
    if (all) document.getElementById("gallery")?.scrollIntoView({ block: "start" });
    setAll(!all);
  };

  return (
    <section id="gallery" className="dark sec">
      <div className="wrap">
        <span className="eyebrow">Галерея</span>
        <h2>Клиника изнутри</h2>
        <p className="">Кабинеты, оборудование и зона ожидания: так выглядит приём у нас.</p>

        <ul className="gallery">
          {shown.map((p, i) => (
            <li key={p.src} className={featured && i === 0 ? "g-big" : undefined}>
              <button type="button" className="g-item" onClick={() => onOpen(i)} aria-label={`Открыть фото: ${p.caption || p.alt}`}>
                <img src={p.thumb || p.src} alt={p.alt} loading={i < 3 ? "eager" : "lazy"} decoding="async" />
              </button>
            </li>
          ))}
        </ul>

        {hidden > 0 && (
          <button type="button" className="btn outline g-more" onClick={toggle} aria-expanded={all}>
            {all ? "Свернуть" : `Показать все фото (${GALLERY.length})`}
          </button>
        )}
      </div>
    </section>
  );
}
