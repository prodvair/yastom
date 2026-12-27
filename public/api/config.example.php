<?php
/**
 * Скопируйте этот файл в config.php рядом с lead.php и заполните.
 * config.php закрыт от доступа по HTTP (см. .htaccess) и не попадает в сборку.
 * Достаточно настроить один канал: почту или Telegram. Можно оба.
 */
return [
    'timezone' => 'Europe/Moscow',
    'rate_limit' => ['max' => 5, 'window' => 600], // не больше 5 заявок за 10 минут с одного IP
    'save_leads' => false,                          // true — дополнительно писать заявки в api/storage/leads.jsonl

    // Почта. Уберите весь блок 'mail', если письма не нужны.
    'mail' => [
        'to' => 'admin@example.ru',                 // несколько адресов — через запятую
        'from' => 'zayavki@example.ru',             // на Beget — ящик на домене сайта
        'from_name' => 'ЯР Стоматология',
        // Через SMTP (надёжнее). Удалите блок 'smtp', чтобы слать штатной функцией mail().
        'smtp' => [
            'host' => 'smtp.beget.com',
            'port' => 465,
            'secure' => 'ssl',                      // ssl для 465, tls для 587
            'user' => 'zayavki@example.ru',
            'pass' => '',
        ],
    ],

    // Telegram-канал. Уберите блок, если не нужен.
    'telegram' => [
        'token' => '1234567890:AAEyour_bot_token_here',                              // от @BotFather
        'chat_id' => '-1004434375654',                            // @username_канала или -100…
        'api_url' => 'https://api.telegram.org',    // свой прокси, если хостинг не достаёт до Telegram
    ],

    // 'cors_origin' => 'https://example.ru',       // только если PHP и сайт на разных доменах
];
