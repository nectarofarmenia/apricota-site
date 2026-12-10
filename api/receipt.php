<?php
/* Apricota: emails a receipt to the signed-in customer's own account email.
   The address is never taken from the request: it comes from the Supabase session. */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
function out($ok, $code = 200, $why = '') { http_response_code($code); echo json_encode(['ok' => $ok, 'why' => $why]); exit; }

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') out(false, 405);
$j = json_decode(file_get_contents('php://input', false, null, 0, 16384) ?: '', true);
if (!is_array($j) || !is_array($j['o'] ?? null)) out(false, 400, 'bad');

$auth = $_SERVER['HTTP_AUTHORIZATION'] ?? ($_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '');
if (!preg_match('/^Bearer\s+([A-Za-z0-9._-]{20,4096})$/', $auth, $m)) out(false, 401, 'signin');
$SB = 'https://oddqwjvqqvoeqdrnasqc.supabase.co';
$KEY = 'sb_publishable_ZVvJKCJXM5ylUlICX-57vw__ZZqQul0';   // public key, already in index.html
$ch = curl_init($SB . '/auth/v1/user');
curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 10,
  CURLOPT_HTTPHEADER => ['apikey: ' . $KEY, 'Authorization: Bearer ' . $m[1]]]);
$u = json_decode(curl_exec($ch) ?: '', true); $code = curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
$to = filter_var($u['email'] ?? '', FILTER_VALIDATE_EMAIL);
if ($code !== 200 || !$to) out(false, 401, 'signin');

/* rate limit: 10 receipts per hour per account */
$dir = dirname(__DIR__, 2) . '/apricota-data';
if (!is_dir($dir)) @mkdir($dir, 0700, true);
$rl = $dir . '/rr_' . md5($to . date('YmdH')) . '.txt';
$n = is_file($rl) ? (int)file_get_contents($rl) : 0;
if ($n >= 10) out(false, 429, 'limit');
@file_put_contents($rl, (string)($n + 1), LOCK_EX);
foreach (glob($dir . '/rr_*.txt') ?: [] as $f) { if (filemtime($f) < time() - 7200) @unlink($f); }

$cfg = ['from' => 'hello@apricota.am'];
if (is_file($dir . '/config.php')) { $c = include $dir . '/config.php'; if (is_array($c) && !empty($c['from'])) $cfg['from'] = $c['from']; }

$o = $j['o'];
$t = function ($k) use ($o) { return htmlspecialchars(mb_substr(trim((string)($o[$k] ?? '')), 0, 120), ENT_QUOTES, 'UTF-8'); };
$lang = in_array($j['lang'] ?? '', ['hy', 'ru', 'es'], true) ? $j['lang'] : 'en';
$L = [
  'en' => ['Receipt', 'Thank you for choosing Apricota.', 'Receipt no.', 'Order date', 'Program', 'Dates', 'People', 'Paid with', 'Total', 'PAID', 'Questions? Call (515) 522-5555 or reply to this email.', 'Your receipt'],
  'hy' => ['Անդորրագիր', 'Շնորհակալություն, որ ընտրել եք Apricota-ն։', 'Անդորրագիր №', 'Պատվերի օր', 'Ծրագիր', 'Ամսաթվեր', 'Անձ', 'Վճարման ձև', 'Ընդամենը', 'ՎՃԱՐՎԱԾ', 'Հարցերի դեպքում զանգեք (515) 522-5555 կամ պատասխանեք այս նամակին։', 'Ձեր անդորրագիրը'],
  'ru' => ['Квитанция', 'Спасибо, что выбрали Apricota.', 'Квитанция №', 'Дата заказа', 'Программа', 'Даты', 'Человек', 'Оплата', 'Итого', 'ОПЛАЧЕНО', 'Вопросы? Звоните (515) 522-5555 или ответьте на это письмо.', 'Ваша квитанция'],
  'es' => ['Recibo', 'Gracias por elegir Apricota.', 'Recibo n.º', 'Fecha del pedido', 'Programa', 'Fechas', 'Personas', 'Pagado con', 'Total', 'PAGADO', '¿Preguntas? Llama al (515) 522-5555 o responde a este correo.', 'Tu recibo'],
][$lang];

$amt = '$' . number_format((float)($o['amt'] ?? 0), 2);
$row = function ($k, $v) { return '<tr><td style="padding:9px 0;color:#5B6E6A;font-size:14px">' . $k . '</td><td style="padding:9px 0;text-align:right;color:#1D3B37;font-size:14px;font-weight:700">' . $v . '</td></tr>'; };
$html = '<!doctype html><html lang="' . $lang . '"><body style="margin:0;background:#FBF7F2;font-family:Helvetica,Arial,sans-serif">'
 . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FBF7F2;padding:28px 12px"><tr><td align="center">'
 . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:460px;background:#ffffff;border-radius:20px;overflow:hidden">'
 . '<tr><td bgcolor="#FDF3EC" style="background:#FDF3EC;background-image:linear-gradient(120deg,#E3F4F0 0%,#FDF3EC 55%,#FFE3D3 100%);padding:26px 28px 22px;text-align:center;border-bottom:3px solid #FFC4A8">'
 . '<img src="https://apricota.am/icon-192.png" width="88" height="88" alt="Apricota" style="display:block;margin:0 auto;border:0;border-radius:22px">'
 . '<div style="margin-top:14px;font-size:12px;letter-spacing:3px;color:#1F8075;font-weight:700;text-transform:uppercase">' . $L[0] . '</div></td></tr>'
 . '<tr><td style="padding:26px 28px 6px">'
 . '<p style="margin:0 0 18px;color:#1D3B37;font-size:16px">' . $L[1] . '</p>'
 . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px dashed #F2C9B3;border-bottom:1px dashed #F2C9B3">'
 . $row($L[2], '#' . $t('no')) . $row($L[3], $t('od')) . $row($L[4], $t('prog') . ' · ' . $t('len'))
 . $row($L[5], $t('from') . ' – ' . $t('to')) . $row($L[6], $t('ppl')) . $row($L[7], $t('pay'))
 . '</table>'
 . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:16px 0 6px"><tr>'
 . '<td style="font-size:16px;color:#1D3B37;font-weight:700">' . $L[8] . '</td>'
 . '<td style="text-align:right;font:800 28px Georgia,serif;color:#1F8075">' . $amt . '</td></tr></table>'
 . '<div style="text-align:center;margin:18px 0 8px"><span style="display:inline-block;border:2px solid #1F8075;color:#1F8075;background:#E3F4F0;border-radius:8px;padding:6px 16px;font-weight:800;letter-spacing:3px;font-size:13px">' . $L[9] . ' ✓</span></div>'
 . '</td></tr>'
 . '<tr><td style="padding:16px 28px 24px;color:#5B6E6A;font-size:13px;line-height:1.5;text-align:center;border-top:1px solid #F0EAE1">' . $L[10]
 . '<br>Apricota · Glendale, California · <a href="https://apricota.am" style="color:#1F8075">apricota.am</a></td></tr>'
 . '</table></td></tr></table></body></html>';

$subj = $L[11] . ' · #' . preg_replace('/[^A-Za-z0-9-]/', '', (string)($o['no'] ?? '')) . ' · Apricota';
$from = preg_replace('/[\r\n]+/', '', $cfg['from']);
$headers = "From: Apricota <$from>\r\nReply-To: $from\r\nMIME-Version: 1.0\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit";
$ok = @mail($to, '=?UTF-8?B?' . base64_encode($subj) . '?=', $html, $headers, '-f' . $from);
@file_put_contents($dir . '/receipts.jsonl', json_encode(['at' => date('c'), 'to' => $to, 'no' => $o['no'] ?? '', 'ok' => $ok]) . "\n", FILE_APPEND | LOCK_EX);
if (!$ok) out(false, 500, 'mail');
echo json_encode(['ok' => true, 'to' => $to]);
