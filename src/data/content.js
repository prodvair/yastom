// Значения по умолчанию. В продакшене контент хранится в data/site.json и
// редактируется через админку (/admin). Недостающие поля подставляются отсюда.

import { DEFAULT_PRICE_CATEGORIES } from './fullPrice.js'

export const DEFAULT_CONTENT = {
    meta: {
        title: 'ЯР Стоматология',
        description:
            'ЯР Стоматология — лечение, имплантация, протезирование и гигиена зубов в Набережных Челнах.',
    },

    nav: [
        { label: 'Главная', href: '#top' },
        { label: 'Услуги', href: '#services' },
        { label: 'Врачи', href: '#doctors' },
        { label: 'Цены', href: '#prices' },
        { label: 'Адрес', href: '#address' },
        { label: 'О клинике', href: '#company' },
    ],

    hero: {
        image: '/img/hero.png',
        formTitle: 'Записаться на приём',
        formSubtitle: 'Оставьте заявку — мы перезвоним и подберём удобное время.',
        slides: [
            {
                tag: 'Акция',
                title: 'Имплантат с установкой',
                text: '',
                old: '',
                price: '17 990 ₽',
            },
        ],
    },

    services: {
        eyebrow: 'Услуги',
        title: 'Наши услуги',
        lead: 'Современные методы лечения, точная диагностика и индивидуальный подход к каждому пациенту.',
        bookingLabel: 'Оставить заявку →',
        items: [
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
        ],
    },

    doctors: {
        eyebrow: 'Наши врачи',
        title: 'Профессионалы, которым доверяют',
        lead: 'Опытные специалисты, которые заботятся о вашей улыбке.',
        bookingLabel: 'Оставить заявку →',
        items: [
            {
                name: 'Насртдинов Ильшат Зуферович',
                role: 'Врач-стоматолог-хирург • имплантолог',
                exp: 'Стаж 12 лет',
                photo: '/img/doc1.JPG',
            },
            {
                name: 'Насртдинова Диана Марселевна',
                role: 'Врач-стоматолог-терапевт',
                exp: 'Стаж 10 лет',
                photo: '/img/doc2.PNG',
            },
        ],
    },

    gallery: {
        eyebrow: 'Галерея',
        title: 'Клиника изнутри',
        lead: 'Кабинеты, оборудование и зона ожидания: так выглядит приём у нас.',
        preview: 6,
        items: [
            { src: '/img/gallery/g-1.jpeg', thumb: '', caption: 'Ресепшн', alt: '' },
            { src: '/img/gallery/g-2.jpeg', thumb: '', caption: 'Ресепшн', alt: '' },
            { src: '/img/gallery/g-3.jpeg', thumb: '', caption: 'Зона ожидания', alt: '' },
            { src: '/img/gallery/g-4.jpeg', thumb: '', caption: 'Хирургический кабинет', alt: '' },
            { src: '/img/gallery/g-5.jpeg', thumb: '', caption: 'Хирургический кабинет', alt: '' },
            { src: '/img/gallery/g-13.jpeg', thumb: '', caption: 'Хирургический кабинет', alt: '' },
            { src: '/img/gallery/g-6.jpeg', thumb: '', caption: 'Терапевтический кабинет', alt: '' },
            { src: '/img/gallery/g-10.jpeg', thumb: '', caption: 'Стерилизационная', alt: '' },
            { src: '/img/gallery/g-11.jpeg', thumb: '', caption: 'Стерилизационная', alt: '' },
            { src: '/img/gallery/g-7.jpeg', thumb: '', caption: 'Рентген-кабинет', alt: '' },
            {
                src: '/img/gallery/g-9.jpeg',
                thumb: '',
                caption: 'Объяснение диагноза на челюстной модели',
                alt: '',
            },
            { src: '/img/gallery/g-12.jpeg', thumb: '', caption: 'Хирургический прием', alt: '' },
            { src: '/img/gallery/g-8.jpeg', thumb: '', caption: 'Вход в клинику', alt: '' },
        ],
    },

    prices: {
        eyebrow: 'Прайс-лист',
        title: 'Цены на услуги',
        lead: 'Актуальный прайс-лист на все виды стоматологических услуг. Подробную информацию уточняйте у администратора.',
        downloadUrl: '/docs/price.xlsx',
        downloadLabel: 'Скачать прайс-лист ↓',
        full: {
            title: 'Полный прайс-лист',
            buttonLabel: 'Смотреть весь прайс-лист',
            searchPlaceholder: 'Поиск по названию или коду услуги',
            note: 'Цены указаны в рублях. Информация на сайте не является публичной офертой.',
            categories: DEFAULT_PRICE_CATEGORIES,
        },
        items: [
            { name: '3D снимок для пациентов', price: 'бесплатно', sale: false },
            { name: 'Профессиональная чистка', price: '3 990 ₽', sale: true },
            { name: 'Лечение кариеса', price: 'от 4 990 ₽', sale: false },
            { name: 'Установка коронки', price: 'от 14 990 ₽', sale: false },
            { name: 'Имплантат с установкой', price: 'от 17 990 ₽', sale: false },
            { name: 'Виниры', price: 'от 24 990 ₽', sale: false },
        ],
    },

    clinic: {
        eyebrow: 'Клиника',
        title: 'Как нас найти',
        address: 'ЗЯБ, Набережночелнинский проспект, 5а (17а/24а)',
        coords: [52.32972, 55.7034],
        zoom: 16,
        routeUrl:
            'https://yandex.ru/maps/?rtt=auto&rtext=~' +
            encodeURIComponent('Набережные Челны, Набережночелнинский проспект, 5а'),
        routeLabel: 'Построить маршрут →',
        hours: 'Пн–сб: 8:00–20:00\nВскр: выходной',
        image: '/img/clinic.png',
        imageAlt: 'Фасад клиники',
    },

    phones: [{ number: '+79662556401', label: '+7 (966) 255-64-01' }],

    social: [
        { name: 'Макс', url: 'https://max.ru/id165055250539_bot', icon: '/img/social/max.svg' },
        { name: 'VK', url: 'https://vk.ru/yarstomnch', icon: '/img/social/vk.svg' },
        { name: 'Telegram', url: '', icon: '/img/social/telegram.svg' },
        {
            name: 'Instagram',
            url: 'https://www.instagram.com/yarstom.nch?stkn=MTk3eGJlYXh1czU3Mg%3D%3D&utm_source=qr',
            icon: '/img/social/instagram.svg',
        },
    ],

    company: {
        eyebrow: 'О клинике',
        title: 'Реквизиты клиники',
        items: [
            { title: 'Название компании', value: 'НАСРТДИНОВ ИЛЬШАТ ЗУФЕРОВИЧ (ИП)' },
            {
                title: 'Адрес',
                value: 'Республика Татарстан, г. Набережные Челны, ул. Раскольникова, д. 49б, кв./оф. 6',
            },
            { title: 'Банк', value: 'ФИЛИАЛ "НИЖЕГОРОДСКИЙ" АО "АЛЬФА-БАНК"' },
            { title: 'Номер счёта', value: '40802810529140016731' },
            { title: 'ИНН', value: '165055250539' },
            { title: 'БИК', value: '042202824' },
            { title: 'Валюта', value: 'RUR' },
            { title: 'Корреспондентский счёт', value: '30101810200000000824' },
            { title: 'Номер лицензии', value: '6.11.08.000.M.002057.07.26 от 22.07.2026' },
        ],
    },

    docs: [
        { name: 'Политика конфиденциальности', url: '/docs/privacy.pdf' },
        { name: 'Согласие на обработку персональных данных', url: '/docs/consent.pdf' },
    ],

    footer: {
        disclaimer:
            'Информация на сайте не является публичной офертой.\nИмеются противопоказания. Необходима консультация специалиста',
        copyright: '© 2026 ЯР Стоматология. Все права защищены.',
    },
}
