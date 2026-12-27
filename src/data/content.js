// Весь контент сайта живёт здесь. Картинки лежат в public/img, документы — в public/docs.
export const IMG = {
    hero: '/img/hero.png',
    clinic: '/img/clinic.png',
}

export const NAV = [
    ['Главная', '#top'],
    ['Услуги', '#services'],
    ['Врачи', '#doctors'],
    ['Цены', '#prices'],
    ['Адрес', '#address'],
    ['О клинике', '#company'],
    // ['Лицензии', '#licenses'],
]

export const SLIDES = [{ tag: 'Акция', title: 'Имплантат с установкой', text: '', old: '', price: '17 990 ₽' }]

export const SERVICES = [
    {
        img: '/img/therapy.svg',
        title: 'Терапия',
        desc: 'Лечение кариеса, пульпита, периодонтита',
    },
    {
        img: '/img/surgery.svg',
        title: 'Хирургия',
        desc: 'Удаление зубов, сложные операции',
    },
    {
        img: '/img/implantation.svg',
        title: 'Имплантация',
        desc: 'Восстановление утраченных зубов',
    },
    {
        img: '/img/prosthetics.svg',
        title: 'Протезирование',
        desc: 'Коронки, виниры, мосты',
    },
    {
        img: '/img/hygiene.svg',
        title: 'Гигиена',
        desc: 'Профессиональная чистка, отбеливание',
    },
    {
        img: '/img/diagnosis.svg',
        title: 'Диагностика',
        desc: '3D-снимки, прицельные снимки, консультация',
    },
]

export const DOCTORS = [
    {
        name: 'Насртдинов Ильшат Зуферович',
        role: 'Врач-стоматолог-хирург • имплантолог',
        exp: 'Стаж 12 лет',
        photo: '/img/doc1.JPG',
    },
    { name: 'Насртдинова Диана Марселевна', role: 'Врач-стоматолог-терапевт', exp: 'Стаж 10 лет', photo: '/img/doc2.PNG' },
    // { name: 'Шарифуллин Рим Николаевич', role: 'Врач-стоматолог-терапевт', exp: 'Стаж 4 года', photo: '/img/doc3.png' },
]

export const PRICES = [
    ['3D снимок для пациентов', 'бесплатно'],
    ['Профессиональная чистка', '3 990 ₽', true],
    ['Лечение кариеса', 'от 4 990 ₽'],
    ['Установка коронки', 'от 14 990 ₽'],
    ['Имплантат с установкой', 'от 17 990 ₽'],
    ['Виниры', 'от 24 990 ₽'],
]

export const LICENSES = [
    { title: 'Лицензия на медицинскую деятельность', img: '/img/lic1.svg', pdf: '/docs/license.pdf' },
    { title: 'Сертификат ISO о качестве услуг', img: '/img/lic2.svg', pdf: '/docs/iso.pdf' },
    { title: 'Сертификат специалиста (Насртдинов И.З.)', img: '/img/lic3.svg', pdf: '/docs/cert.pdf' },
]

// Клиника: адрес, координаты для карты, ссылка «Построить маршрут».
export const CLINIC = {
    address: 'ЗЯБ, Набережночелнинский проспект, 5а (17а/24а)',
    coords: [52.32972, 55.7034],
    zoom: 16,
    routeUrl:
        'https://yandex.ru/maps/?rtt=auto&rtext=~' +
        encodeURIComponent('Набережные Челны, Набережночелнинский проспект, 5а'),
}

export const PHONE_NUMBERS = [
    { number: '+79662556401', label: '+7 (966) 255-64-01' },
    // { number: '+78552251312', label: '+7 (8552) 25-13-12' },
]

export const SOCIAL = [
    { name: 'Макс', url: 'https://max.ru/id165055250539_bot', icon: '/img/social/max.svg' },
    { name: 'VK', url: 'https://vk.ru/yarstomnch', icon: '/img/social/vk.svg' },
    { name: 'Telegram', url: '', icon: '/img/social/telegram.svg' },
    {
        name: 'Instagram',
        url: 'https://www.instagram.com/yarstom.nch?stkn=MTk3eGJlYXh1czU3Mg%3D%3D&utm_source=qr',
        icon: '/img/social/instagram.svg',
    },
]

export const COMPANY = [
    { title: 'Название компании', value: 'НАСРТДИНОВ ИЛЬШАТ ЗУФЕРОВИЧ (ИП)' },
    { title: 'Адрес', value: 'Республика Татарстан, г. Набережные Челны, ул. Раскольникова, д. 49б, кв./оф. 6' },
    { title: 'Банк', value: 'ФИЛИАЛ "НИЖЕГОРОДСКИЙ" АО "АЛЬФА-БАНК"' },
    { title: 'Номер счёта', value: '40802810529140016731' },
    { title: 'ИНН', value: '165055250539' },
    { title: 'БИК', value: '042202824' },
    { title: 'Валюта', value: 'RUR' },
    { title: 'Корреспондентский счёт', value: '30101810200000000824' },
    { title: 'Номер лицензии', value: '6.11.08.000.M.002057.07.26 от 22.07.2026' }
]

// Файл политики конфиденциальности: положите его в public/docs/privacy.pdf
export const DOCS_URL = [
    {
        name: 'Политика конфиденциальности',
        url: '/docs/privacy.pdf',
    },
    { name: 'Согласие на обработку персональных данных', url: '/docs/consent.pdf' },
]

// Галерея. Сколько фото — столько и показывается: раздел сам подстраивается под их число.
// src — полноразмерное фото для просмотра (лучше JPG/WebP шириной ~1600px),
// thumb — необязательная уменьшенная копия для плитки (~800px), если не задана, берётся src.
export const GALLERY = [
    { src: '/img/gallery/g-1.jpeg', caption: 'Ресепшн' },
    { src: '/img/gallery/g-2.jpeg', caption: 'Ресепшн' },
    { src: '/img/gallery/g-3.jpeg', caption: 'Зона ожидания' },
    { src: '/img/gallery/g-4.jpeg', caption: 'Хирургический кабинет' },
    { src: '/img/gallery/g-5.jpeg', caption: 'Хирургический кабинет' },
    { src: '/img/gallery/g-13.jpeg', caption: 'Хирургический кабинет' },
    { src: '/img/gallery/g-6.jpeg', caption: 'Терапевтический кабинет' },
    { src: '/img/gallery/g-10.jpeg', caption: 'Стерилизационная' },
    { src: '/img/gallery/g-11.jpeg', caption: 'Стерилизационная' },
    { src: '/img/gallery/g-7.jpeg', caption: 'Рентген-кабинет' },
    { src: '/img/gallery/g-9.jpeg', caption: 'Объяснение диагноза на челюстной модели' },
    { src: '/img/gallery/g-12.jpeg', caption: 'Хирургический прием' },
    { src: '/img/gallery/g-8.jpeg', caption: 'Вход в клинику' },
]

// Сколько фото показывать сразу; остальные открываются кнопкой «Показать все».
export const GALLERY_PREVIEW = 6
