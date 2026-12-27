import { useRef, useState } from "react";
import Modal from "./Modal";

export default function SliderModal({ items, start, onClose, render, title }) {
  const [i, setI] = useState(start);
  const n = items.length;
  const x0 = useRef(null);
  const onEnd = (e) => {
    if (x0.current === null) return;
    const dx = e.changedTouches[0].clientX - x0.current;
    x0.current = null;
    if (Math.abs(dx) > 50) setI((v) => (dx < 0 ? (v + 1) % n : (v - 1 + n) % n));
  };
  return (
    <Modal title={title} onClose={onClose}>
      <h3 className="m-title">{title}</h3>
      <div className="m-slider">
        <button className="arr" onClick={() => setI((i - 1 + n) % n)} aria-label="Назад">‹</button>
        <div className="m-body" onTouchStart={(e) => (x0.current = e.touches[0].clientX)} onTouchEnd={onEnd}>{render(items[i])}</div>
        <button className="arr" onClick={() => setI((i + 1) % n)} aria-label="Вперёд">›</button>
      </div>
      <div className="dots light">
        {items.map((_, k) => <button key={k} className={k === i ? "on" : ""} onClick={() => setI(k)} aria-label={`Слайд ${k + 1}`} />)}
      </div>
    </Modal>
  );
}
