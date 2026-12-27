// Точка входа для Passenger (Beget): он грузит CommonJS-файл, а сервер у нас на ES-модулях.
import("./server/index.js").catch((err) => {
  console.error(err);
  process.exit(1);
});
