<?php
/**
 * POST /api/lead — приём заявки с сайта и отправка на почту и/или в Telegram.
 * Настройки: api/config.php (шаблон — config.example.php).
 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

require __DIR__ . '/lib.php';

$configFile = __DIR__ . '/config.php';
$cfg = is_file($configFile) ? require $configFile : [];
if (!is_array($cfg)) {
    $cfg = [];
}

// CORS нужен, только если сайт и PHP лежат на разных доменах.
if (!empty($cfg['cors_origin'])) {
    header('Access-Control-Allow-Origin: ' . $cfg['cors_origin']);
    header('Access-Control-Allow-Methods: POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, 'Метод не поддерживается');
}

$raw = file_get_contents('php://input', false, null, 0, 10241);
if ($raw === false || strlen($raw) > 10240) {
    respond(413, 'Слишком большой запрос');
}
$body = json_decode($raw, true);
if (!is_array($body)) {
    respond(400, 'Некорректный запрос');
}

// Скрытое поле-ловушка: человек его не видит, бот заполняет. Боту молча отвечаем «успех».
if (!empty($body['website'])) {
    respond(200);
}

list($lead, $error) = validate_lead($body);
if ($error !== null) {
    respond(400, $error);
}

$mailOn = !empty($cfg['mail']['to']);
$tgOn = !empty($cfg['telegram']['token']) && !empty($cfg['telegram']['chat_id']);
if (!$mailOn && !$tgOn) {
    log_error('Не настроен ни один канал: заполните api/config.php');
    respond(503, 'Приём заявок временно недоступен. Позвоните нам.');
}

if (!rate_limit_ok(client_ip(), $cfg)) {
    respond(429, 'Слишком много заявок. Попробуйте позже или позвоните нам.');
}

$sent = false;
if ($mailOn) {
    try {
        send_mail($cfg, $lead);
        $sent = true;
    } catch (Throwable $e) {
        log_error('[email] ' . $e->getMessage());
    }
}
if ($tgOn) {
    try {
        send_telegram($cfg, $lead);
        $sent = true;
    } catch (Throwable $e) {
        log_error('[telegram] ' . $e->getMessage());
    }
}

// Резервная копия заявок на диске (включается в config.php: 'save_leads' => true).
if (!empty($cfg['save_leads'])) {
    $row = $lead + ['time' => date('c'), 'delivered' => $sent];
    @file_put_contents(storage_dir() . '/leads.jsonl', json_encode($row, JSON_UNESCAPED_UNICODE) . "\n", FILE_APPEND | LOCK_EX);
}

if ($sent) {
    respond(200);
}
respond(502, 'Не удалось отправить заявку. Позвоните нам.');
