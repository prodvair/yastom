let promise = null;

// Подключает JS API Яндекс.Карт v3 один раз на всю страницу.
export function loadYandexMaps(apiKey) {
  if (promise) return promise;
  promise = new Promise((resolve, reject) => {
    const done = () => window.ymaps3.ready.then(() => resolve(window.ymaps3), reject);
    if (window.ymaps3) return done();
    const script = document.createElement("script");
    script.src = `https://api-maps.yandex.ru/v3/?apikey=${encodeURIComponent(apiKey)}&lang=ru_RU`;
    script.async = true;
    script.onload = done;
    script.onerror = () => {
      promise = null; // позволит повторить попытку
      reject(new Error("Не удалось загрузить Яндекс.Карты"));
    };
    document.head.appendChild(script);
  });
  return promise;
}
