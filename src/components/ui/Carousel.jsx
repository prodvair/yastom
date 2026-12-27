import { Children, useCallback, useEffect, useRef, useState } from "react";

// Карусель со scroll-snap. «Страница» — это набор карточек, помещающихся в видимую область.
// Позиции страниц берутся из реальных позиций карточек, поэтому клик по точке попадает точно в snap-позицию.
// Если все карточки помещаются, точки не показываются. Число точек зависит только от содержимого.
export default function Carousel({ children, className = "", label }) {
  const ref = useRef(null);
  const starts = useRef([0]);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(0);
  const count = Children.count(children);

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const step = el.clientWidth;
    const max = el.scrollWidth - step;
    const list = [0];

    if (step > 0 && max > 2) {
      const box = el.getBoundingClientRect().left;
      const kids = Array.from(el.children).map((c) => {
        const r = c.getBoundingClientRect();
        return { left: r.left - box + el.scrollLeft, right: r.right - box + el.scrollLeft };
      });
      for (let guard = 0; guard <= kids.length; guard++) {
        const last = list[list.length - 1];
        if (last >= max - 2) break;
        // следующая страница начинается с первой карточки, которая сейчас видна не целиком
        const next = kids.find((k) => k.right > last + step + 2);
        let pos = next ? Math.min(next.left, max) : max;
        if (pos <= last + 2) pos = Math.min(last + step, max); // карточка шире экрана
        list.push(pos >= max - 2 ? max : pos);
        if (pos >= max - 2) break;
      }
    }

    starts.current = list;
    setPages(list.length);
    let nearest = 0;
    list.forEach((p, i) => {
      if (Math.abs(p - el.scrollLeft) < Math.abs(list[nearest] - el.scrollLeft)) nearest = i;
    });
    setPage(nearest);
  }, []);

  useEffect(() => {
    const el = ref.current;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    Array.from(el.children).forEach((c) => ro.observe(c));
    return () => ro.disconnect();
  }, [count, measure]);

  const go = (i) => ref.current.scrollTo({ left: starts.current[i] ?? 0, behavior: "smooth" });

  return (
    <div className={className}>
      <div className="track" ref={ref} onScroll={measure} role="group" aria-label={label}>{children}</div>
      {pages > 1 && (
        <div className="dots">
          {Array.from({ length: pages }, (_, i) => (
            <button key={i} type="button" aria-label={`Страница ${i + 1} из ${pages}`} aria-current={page === i} className={page === i ? "on" : ""} onClick={() => go(i)} />
          ))}
        </div>
      )}
    </div>
  );
}
