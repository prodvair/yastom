<?php
/**
 * Вспомогательные функции приёма заявок (валидация, лимит, почта, Telegram).
 * Совместимо с PHP 7.4+.
 */

function respond(int $code, ?string $error = null): void
{
    http_response_code($code);
    echo json_encode($error === null ? ['ok' => true] : ['ok' => false, 'error' => $error], JSON_UNESCAPED_UNICODE);
    exit;
}

function storage_dir(): string
{
    $dir = __DIR__ . '/storage';
    if (!is_dir($dir)) {
        @mkdir($dir, 0750, true);
    }
    return $dir;
}

function log_error(string $msg): void
{
    @file_put_contents(storage_dir() . '/errors.log', '[' . date('Y-m-d H:i:s') . '] ' . $msg . "\n", FILE_APPEND | LOCK_EX);
}

/* ---------- валидация ---------- */

function clean_text($value, int $max): string
{
    $value = is_scalar($value) ? (string)$value : '';
    $value = (string)preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $value);
    return mb_substr(trim($value), 0, $max, 'UTF-8');
}

/** @return array [lead|null, error|null] */
function validate_lead(array $b): array
{
    $name = clean_text($b['name'] ?? '', 100);
    $phone = clean_text($b['phone'] ?? '', 30);
    $digits = preg_replace('/\D/', '', $phone);

    if (mb_strlen($name, 'UTF-8') < 2) {
        return [null, 'Укажите имя'];
    }
    if (strlen($digits) !== 11 || !preg_match('/^[+\d\s()\-]{11,25}$/', $phone)) {
        return [null, 'Введите телефон полностью'];
    }
    if (($b['agree'] ?? false) !== true) {
        return [null, 'Подтвердите согласие с политикой'];
    }

    return [[
        'name' => $name,
        'phone' => $phone,
        'service' => clean_text($b['service'] ?? '', 100),
        'source' => clean_text($b['source'] ?? '', 100),
        'ads' => ($b['ads'] ?? false) === true,
    ], null];
}

/** Общий вид заявки для почты и Telegram. */
function lead_rows(array $l, string $tz): array
{
    try {
        $dt = new DateTime('now', new DateTimeZone($tz));
    } catch (Exception $e) {
        $dt = new DateTime('now');
    }
    return [
        ['Имя', $l['name']],
        ['Телефон', $l['phone']],
        ['Услуга', $l['service'] !== '' ? $l['service'] : 'не выбрана'],
        ['Форма', $l['source'] !== '' ? $l['source'] : '—'],
        ['Рекламные рассылки', $l['ads'] ? 'согласен' : 'нет'],
        ['Время', $dt->format('d.m.Y H:i:s')],
    ];
}

/* ---------- лимит заявок ---------- */

function client_ip(): string
{
    $ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    // Если перед PHP стоит прокси, REMOTE_ADDR может быть внутренним адресом.
    if (!filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE)) {
        $forwarded = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? ($_SERVER['HTTP_X_REAL_IP'] ?? '');
        $candidate = trim(explode(',', $forwarded)[0]);
        if (filter_var($candidate, FILTER_VALIDATE_IP)) {
            $ip = $candidate;
        }
    }
    return $ip;
}

function rate_limit_ok(string $ip, array $cfg): bool
{
    $max = (int)($cfg['rate_limit']['max'] ?? 5);
    $window = (int)($cfg['rate_limit']['window'] ?? 600);
    $file = storage_dir() . '/rl_' . sha1($ip) . '.json';

    $fh = @fopen($file, 'c+');
    if (!$fh) {
        return true; // нет доступа к диску — не блокируем настоящих клиентов
    }
    flock($fh, LOCK_EX);
    $times = json_decode((string)stream_get_contents($fh), true);
    if (!is_array($times)) {
        $times = [];
    }
    $now = time();
    $times = array_values(array_filter($times, function ($t) use ($now, $window) {
        return $t > $now - $window;
    }));
    $allowed = count($times) < $max;
    if ($allowed) {
        $times[] = $now;
    }
    ftruncate($fh, 0);
    rewind($fh);
    fwrite($fh, json_encode($times));
    fflush($fh);
    flock($fh, LOCK_UN);
    fclose($fh);

    // Изредка чистим старые файлы лимитов.
    if (mt_rand(1, 50) === 1) {
        foreach ((array)glob(storage_dir() . '/rl_*.json') as $old) {
            if (@filemtime($old) < $now - $window) {
                @unlink($old);
            }
        }
    }
    return $allowed;
}

/* ---------- почта ---------- */

function mime_header(string $s): string
{
    return '=?UTF-8?B?' . base64_encode($s) . '?=';
}

function mail_recipients($to): array
{
    $list = is_array($to) ? $to : explode(',', (string)$to);
    return array_values(array_filter(array_map('trim', $list), function ($a) {
        return filter_var($a, FILTER_VALIDATE_EMAIL);
    }));
}

function mail_from(array $m): string
{
    return (string)($m['from'] ?? ($m['smtp']['user'] ?? ''));
}

/** @return array [headers[], body] */
function build_mail(array $cfg, array $lead): array
{
    $m = $cfg['mail'];
    $rows = lead_rows($lead, $cfg['timezone'] ?? 'Europe/Moscow');

    $text = implode("\n", array_map(function ($r) {
        return $r[0] . ': ' . $r[1];
    }, $rows));

    $html = '<table style="border-collapse:collapse;font:14px Arial,sans-serif">';
    foreach ($rows as $r) {
        $html .= '<tr><td style="padding:6px 14px 6px 0;color:#777">' . htmlspecialchars($r[0], ENT_QUOTES, 'UTF-8')
            . '</td><td style="padding:6px 0"><b>' . htmlspecialchars($r[1], ENT_QUOTES, 'UTF-8') . '</b></td></tr>';
    }
    $html .= '</table>';

    $from = mail_from($m);
    $fromName = (string)($m['from_name'] ?? 'Заявки с сайта');
    $domain = (string)substr((string)strrchr($from, '@'), 1);
    if ($domain === '') {
        $domain = 'localhost';
    }
    $boundary = 'b_' . bin2hex(random_bytes(8));

    $headers = [
        'From: ' . mime_header($fromName) . ' <' . $from . '>',
        'MIME-Version: 1.0',
        'Message-ID: <' . bin2hex(random_bytes(8)) . '@' . $domain . '>',
        'Date: ' . date('r'),
        'Content-Type: multipart/alternative; boundary="' . $boundary . '"',
    ];
    $body = '--' . $boundary . "\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
        . chunk_split(base64_encode($text))
        . '--' . $boundary . "\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
        . chunk_split(base64_encode($html))
        . '--' . $boundary . "--\r\n";

    return [$headers, $body];
}

function send_mail(array $cfg, array $lead): void
{
    $m = $cfg['mail'];
    $to = mail_recipients($m['to'] ?? '');
    if (!$to) {
        throw new RuntimeException('Почта: в config.php не задан корректный mail.to');
    }
    $subject = 'Новая заявка с сайта: ' . $lead['name'];
    list($headers, $body) = build_mail($cfg, $lead);

    if (!empty($m['smtp']['host'])) {
        $smtp = $m['smtp'];
        $envFrom = strpos((string)($smtp['user'] ?? ''), '@') !== false ? $smtp['user'] : mail_from($m);
        $data = implode("\r\n", array_merge($headers, [
            'To: ' . implode(', ', $to),
            'Subject: ' . mime_header($subject),
        ])) . "\r\n\r\n" . $body;
        smtp_send($smtp, $envFrom, $to, $data);
        return;
    }

    // Без SMTP: штатная отправка PHP (на Beget работает, адрес "from" должен быть на домене сайта).
    if (!mail(implode(', ', $to), mime_header($subject), $body, implode("\r\n", $headers))) {
        throw new RuntimeException('Почта: функция mail() вернула ошибку');
    }
}

/** Минимальный SMTP-клиент: SSL (465) или STARTTLS (587), авторизация AUTH LOGIN. */
function smtp_send(array $c, string $envFrom, array $to, string $data): void
{
    $host = (string)$c['host'];
    $port = (int)($c['port'] ?? 465);
    $secure = $c['secure'] ?? ($port === 465 ? 'ssl' : 'tls'); // ssl | tls | none

    $fp = @stream_socket_client(($secure === 'ssl' ? 'ssl://' : 'tcp://') . $host . ':' . $port, $errno, $errstr, 10);
    if (!$fp) {
        throw new RuntimeException("SMTP: не удалось подключиться к $host:$port ($errstr)");
    }
    stream_set_timeout($fp, 10);

    $cmd = function ($line, array $expect) use ($fp) {
        if ($line !== null) {
            fwrite($fp, $line . "\r\n");
        }
        $resp = '';
        while (($row = fgets($fp, 515)) !== false) {
            $resp .= $row;
            if (strlen($row) < 4 || $row[3] === ' ') {
                break;
            }
        }
        if (!in_array(substr($resp, 0, 3), $expect, true)) {
            throw new RuntimeException('SMTP: ' . trim($resp));
        }
        return $resp;
    };

    try {
        $cmd(null, ['220']);
        $me = $_SERVER['SERVER_NAME'] ?? 'localhost';
        $cmd('EHLO ' . $me, ['250']);
        if ($secure === 'tls') {
            $cmd('STARTTLS', ['220']);
            if (!stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) {
                throw new RuntimeException('SMTP: не удалось включить TLS');
            }
            $cmd('EHLO ' . $me, ['250']);
        }
        if (!empty($c['user'])) {
            $cmd('AUTH LOGIN', ['334']);
            $cmd(base64_encode((string)$c['user']), ['334']);
            $cmd(base64_encode((string)($c['pass'] ?? '')), ['235']);
        }
        $cmd('MAIL FROM:<' . $envFrom . '>', ['250']);
        foreach ($to as $rcpt) {
            $cmd('RCPT TO:<' . $rcpt . '>', ['250', '251']);
        }
        $cmd('DATA', ['354']);
        $data = (string)preg_replace('/\r\n|\r|\n/', "\r\n", $data);
        $data = (string)preg_replace('/^\./m', '..', $data); // dot-stuffing
        $cmd($data . "\r\n.", ['250']);
        try {
            $cmd('QUIT', ['221']);
        } catch (Exception $e) {
            // ответ на QUIT не важен
        }
    } finally {
        fclose($fp);
    }
}

/* ---------- Telegram ---------- */

function send_telegram(array $cfg, array $lead): void
{
    $tg = $cfg['telegram'];
    $api = rtrim((string)($tg['api_url'] ?? 'https://api.telegram.org'), '/');

    $lines = [];
    foreach (lead_rows($lead, $cfg['timezone'] ?? 'Europe/Moscow') as $r) {
        $lines[] = htmlspecialchars($r[0], ENT_NOQUOTES, 'UTF-8') . ': <b>' . htmlspecialchars($r[1], ENT_NOQUOTES, 'UTF-8') . '</b>';
    }
    $payload = json_encode([
        'chat_id' => $tg['chat_id'],
        'text' => "<b>🦷 Новая заявка с сайта</b>\n\n" . implode("\n", $lines),
        'parse_mode' => 'HTML',
        'disable_web_page_preview' => true,
    ], JSON_UNESCAPED_UNICODE);

    $ch = curl_init($api . '/bot' . $tg['token'] . '/sendMessage');
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => $payload,
        CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 5,
        CURLOPT_TIMEOUT => 10,
    ]);
    $res = curl_exec($ch);
    $err = curl_error($ch);
    $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($res === false) {
        throw new RuntimeException('Telegram: ' . $err);
    }
    $data = json_decode((string)$res, true);
    if ($code !== 200 || empty($data['ok'])) {
        throw new RuntimeException('Telegram: ' . ($data['description'] ?? "HTTP $code"));
    }
}
