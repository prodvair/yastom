# ЯР Стоматология — лендинг

React 18 + Vite.

## Запуск

```bash
npm install
cp .env.example .env     # и заполните (см. ниже)
npm run dev:all          # сайт (5173) + сервер заявок (3001) вместе
npm run build            # продакшен-сборка в dist/
npm start                # сервер: отдаёт dist/ и принимает заявки на /api/lead
```

Только фронт без почты: `npm run dev`.

Нужен Node.js 18+.

## Отправка заявок на почту

Формы шлют `POST /api/lead` на небольшой Node-сервер (`server/`), он отправляет письмо через SMTP. Пароль ящика остаётся на сервере и в браузер не попадает.

В `.env` заполните `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`, `MAIL_TO`. Обычно нужен **пароль приложения**, а не основной пароль:

| Почта | SMTP_HOST | Порт |
|---|---|---|
| Яндекс | smtp.yandex.ru | 465 |
| Mail.ru | smtp.mail.ru | 465 |
| Gmail | smtp.gmail.com | 465 |

При запуске сервер пишет в консоль `[mail] SMTP подключён` или причину, почему не вышло.

Защита: проверка данных на сервере, скрытое поле-ловушка для ботов, лимит 5 заявок за 10 минут с одного IP.

**Деплой.** Проще всего один сервер: `npm run build && npm start` (за nginx проксируйте весь сайт на `PORT`). Если сайт лежит на статическом хостинге, а сервер отдельно, задайте `VITE_API_URL` (до сборки) и `CORS_ORIGIN`.

## Яндекс.Карты

1. Получите ключ «JavaScript API и HTTP Геокодер» в [кабинете разработчика](https://developer.tech.yandex.ru/services). В настройках ключа разрешите домен сайта (и `localhost` для разработки).
2. Скопируйте `.env.example` в `.env` и впишите ключ: `VITE_YANDEX_MAPS_KEY=...`
3. Перезапустите `npm run dev`. Ключ вшивается при сборке, поэтому после смены нужен новый `npm run build`.
4. Укажите точные координаты клиники в `src/data/content.js` → `POINT` (`lat` — широта, `lon` — долгота). Вставляйте в том порядке, в каком их показывает Яндекс: «широта, долгота».

Карта тёмная и интерактивная (зум кнопками, перетаскивание; на телефоне двигается двумя пальцами, чтобы не мешать скроллу страницы). Без ключа или при ошибке вместо карты показывается кнопка «Открыть в Яндекс Картах».

## Политика конфиденциальности

Положите файл в `public/docs/privacy.pdf`. Ссылки в форме и в подвале открывают его в новой вкладке. Если файл другого формата или с другим именем, поменяйте `PRIVACY_URL` в `src/data/content.js`.

## Структура

```
src/
  data/content.js        все тексты, цены, врачи, лицензии, пути к картинкам
  utils/maskPhone.js     маска телефона
  assets/                логотип (logo-mark.svg, logo-text.svg)
  styles/index.css       стили (с адаптивом и мобильным меню)
  components/
    layout/              Header, MobileMenu, Footer
    sections/            Hero, Services, Doctors, Prices, Address, Licenses
    modals/              CallModal, DoctorModal, LicenseModal
    ui/                  Logo, Carousel, LeadForm, Modal, SliderModal
  App.jsx                сборка страницы и управление модалками
public/
  img/                   картинки (сейчас SVG-заглушки)
  docs/                  PDF: privacy.pdf, price.pdf, license.pdf, iso.pdf, cert.pdf
```

## Что заменить перед выкладкой

1. Картинки в `public/img/` (hero, clinic, doc1–3, lic1–3). Если меняете расширение, поправьте пути в `src/data/content.js`.
2. PDF-файлы в `public/docs/`: прайс и сканы документов.
3. Отправку формы: в `src/components/ui/LeadForm.jsx` найдите `TODO` и подключите свой API.
4. Ссылку на политику конфиденциальности (`/privacy`).
