import { useCallback, useEffect, useRef, useState } from "react";

// Подсвечивает пункт меню той секции, которая сейчас на экране.
// ids — id секций по порядку сверху вниз. Первый id считается «началом страницы».
export function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0]);
  const lockUntil = useRef(0);
  const key = ids.join();

  useEffect(() => {
    let raf = 0;

    const update = () => {
      raf = 0;
      if (Date.now() < lockUntil.current) return; // идёт прокрутка по клику — не мигаем промежуточными пунктами

      const bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--bar")) || 0;
      const line = bar + window.innerHeight * 0.3; // «текущая» секция — та, что дошла до этой линии

      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      // у самого низа страницы последняя секция может не дотянуться до линии
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        current = ids[ids.length - 1];
      }
      setActive(current);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  // Вызывать при клике по пункту: подсветка сразу прыгает на него.
  const select = useCallback((id) => {
    lockUntil.current = Date.now() + 900;
    setActive(id);
  }, []);

  return [active, select];
}
